/**
 * MySQL data layer with the same chainable API the app used with Supabase:
 *
 *   const db = createAdminClient()
 *   const { data, error, count } = await db.from('colleges').select('*', { count: 'exact' })
 *     .eq('status', 'published').order('name').range(0, 49)
 *
 * Supported: select (columns, embedded relations "rel(cols)", count/head), eq, neq, gt, gte, lt, lte,
 * like, ilike, in, is, not, or (PostgREST syntax "a.ilike.%x%,b.eq.y"), match, filter, contains,
 * order, limit, range, single, maybeSingle, insert, update, upsert (onConflict), delete, and
 * .select() after a write to get the written rows back. Never throws: errors come back in `error`
 * with Postgres-style codes where the app checks them (23505 duplicate, 42P01 missing table).
 *
 * Columns are read from the database (SHOW COLUMNS), so unknown keys in a write are dropped instead
 * of failing, JSON columns are serialised and parsed, booleans map to TINYINT(1), and ISO dates are
 * converted to MySQL DATETIME. Connection settings come from DB_HOST, DB_PORT, DB_NAME, DB_USER and
 * DB_PASSWORD (see .env.example).
 */
import mysql from "mysql2/promise"
import type { Pool, PoolConnection, RowDataPacket, ResultSetHeader, FieldPacket } from "mysql2/promise"
import { randomUUID } from "crypto"

// ── Connection pool (one per server process, survives hot reload in dev) ─────

const g = globalThis as unknown as { __clPool?: Pool; __clColumns?: Map<string, Promise<TableInfo>> }

function castField(field: { type: string; length: number; string(): string | null }, next: () => unknown) {
  if (field.type === "TINY" && field.length === 1) { const v = field.string(); return v === null ? null : v === "1" }
  if (field.type === "DATETIME" || field.type === "TIMESTAMP") { const v = field.string(); return v ? `${v.replace(" ", "T")}Z` : null }
  if (field.type === "DATE") return field.string()
  if (field.type === "NEWDECIMAL" || field.type === "DECIMAL") { const v = field.string(); return v === null ? null : Number(v) }
  if (field.type === "JSON") { const v = field.string(); if (v == null) return null; try { return JSON.parse(v) } catch { return v } }
  return next()
}

export function getPool(): Pool {
  if (g.__clPool) return g.__clPool
  const { DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD } = process.env
  if (!DB_HOST || !DB_NAME || !DB_USER) throw new Error("Database is not configured: set DB_HOST, DB_NAME, DB_USER and DB_PASSWORD")
  const socketPath = process.env.DB_SOCKET || undefined
  const pool = mysql.createPool({
    // Node resolves "localhost" to IPv6 (::1) first, and many MySQL servers listen on IPv4 only, which
    // fails with ECONNREFUSED. Use the IPv4 loopback address unless a socket file is configured.
    ...(socketPath ? { socketPath } : { host: DB_HOST.toLowerCase() === "localhost" ? "127.0.0.1" : DB_HOST }),
    port: Number(DB_PORT || 3306),
    database: DB_NAME,
    user: DB_USER,
    password: DB_PASSWORD ?? "",
    connectionLimit: Number(process.env.DB_POOL_SIZE || 10),
    connectTimeout: 10_000,
    enableKeepAlive: true,
    waitForConnections: true,
    charset: "utf8mb4",
    timezone: "Z",
    supportBigNumbers: true,
    bigNumberStrings: false,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    typeCast: castField as any,
  })
  // Store and compare every time in UTC
  pool.on("connection", (conn) => { (conn as unknown as { query: (s: string) => void }).query("SET time_zone = '+00:00'") })
  g.__clPool = pool
  return pool
}

// ── Table metadata ──────────────────────────────────────────────────────────

interface TableInfo { names: Set<string>; json: Set<string>; bool: Set<string>; datetime: Set<string>; date: Set<string>; uuidId: boolean }

// Columns that hold JSON even on MariaDB (where JSON is an alias of LONGTEXT and is not typed as JSON)
const JSON_COLUMNS: Record<string, string[]> = {
  colleges: ["courses", "specializations", "top_recruiters", "entrance_exams", "highlights", "tags", "details"],
  blogs: ["tags"],
  exams: ["exam_pattern"],
  course_pages: ["entrance_exams", "top_colleges", "career_options", "skills", "subjects", "details"],
  filter_content: ["faqs"],
  cutoffs: ["sectional"],
  online_universities: ["approvals", "highlights", "placement_partners", "faqs"],
  online_programs: ["specializations"],
}

const ident = (s: string) => {
  if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(s)) throw new DbErrorImpl(`Invalid identifier: ${s}`, "42601")
  return `\`${s}\``
}

async function tableInfo(table: string): Promise<TableInfo> {
  g.__clColumns ??= new Map()
  let p = g.__clColumns.get(table)
  if (!p) {
    p = (async () => {
      const [rows] = await getPool().query<RowDataPacket[]>(`SHOW COLUMNS FROM ${ident(table)}`)
      const info: TableInfo = { names: new Set(), json: new Set(JSON_COLUMNS[table] ?? []), bool: new Set(), datetime: new Set(), date: new Set(), uuidId: false }
      for (const r of rows) {
        const name = String(r.Field), type = String(r.Type).toLowerCase()
        info.names.add(name)
        if (type === "json") info.json.add(name)
        if (type === "tinyint(1)") info.bool.add(name)
        if (type.startsWith("datetime") || type.startsWith("timestamp")) info.datetime.add(name)
        if (type === "date") info.date.add(name)
        if (name === "id" && type.startsWith("char(36)")) info.uuidId = true
      }
      return info
    })()
    g.__clColumns.set(table, p)
    p.catch(() => g.__clColumns?.delete(table))
  }
  return p
}

const ISO_DT = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:?\d{2})?$/

function toDbValue(info: TableInfo, col: string, v: unknown): unknown {
  if (v === undefined) return undefined
  if (v === null) return null
  if (info.json.has(col)) return typeof v === "string" && /^\s*[[{]/.test(v) ? v : JSON.stringify(v)
  if (info.bool.has(col)) return v === true || v === 1 || v === "1" || v === "true" || v === "on" ? 1 : 0
  if (v instanceof Date) return info.date.has(col) ? v.toISOString().slice(0, 10) : v.toISOString().slice(0, 23).replace("T", " ")
  if (typeof v === "string" && (info.datetime.has(col) || info.date.has(col))) {
    if (!v.trim()) return null
    if (ISO_DT.test(v)) {
      const d = new Date(v)
      if (!Number.isNaN(d.getTime())) return info.date.has(col) ? d.toISOString().slice(0, 10) : d.toISOString().slice(0, 23).replace("T", " ")
    }
    return info.date.has(col) ? v.slice(0, 10) : v
  }
  if (typeof v === "object") return JSON.stringify(v)
  return v
}

function fromDbRow(info: TableInfo | undefined, row: Record<string, unknown>) {
  if (!info) return row
  for (const c of info.json) {
    const v = row[c]
    if (typeof v === "string") { try { row[c] = JSON.parse(v) } catch { /* keep text */ } }
  }
  return row
}

// ── Errors ──────────────────────────────────────────────────────────────────

export interface DbError { message: string; code: string; details?: string; hint?: string }

class DbErrorImpl extends Error implements DbError {
  code: string
  details?: string
  constructor(message: string, code: string, details?: string) { super(message); this.code = code; this.details = details }
}

function toDbError(e: unknown): DbError {
  if (e instanceof DbErrorImpl) return { message: e.message, code: e.code, details: e.details }
  const err = e as { code?: string; errno?: number; sqlMessage?: string; message?: string }
  const map: Record<string, string> = { ER_DUP_ENTRY: "23505", ER_NO_SUCH_TABLE: "42P01", ER_BAD_FIELD_ERROR: "42703", ER_NO_REFERENCED_ROW_2: "23503", ER_ROW_IS_REFERENCED_2: "23503", ER_BAD_NULL_ERROR: "23502", ER_PARSE_ERROR: "42601" }
  return { message: err.sqlMessage || err.message || "Database error", code: (err.code && map[err.code]) || err.code || "DB_ERROR" }
}

// ── Embedded relations: select('*, online_programs(*)') ─────────────────────

interface Relation { table: string; local: string; foreign: string; many: boolean }
const toCollege: Relation = { table: "colleges", local: "college_id", foreign: "id", many: false }
const RELATIONS: Record<string, Record<string, Relation>> = {
  online_universities: { online_programs: { table: "online_programs", local: "id", foreign: "university_id", many: true } },
  online_programs: { online_universities: { table: "online_universities", local: "university_id", foreign: "id", many: false } },
  colleges: {
    college_courses: { table: "college_courses", local: "id", foreign: "college_id", many: true },
    reviews: { table: "reviews", local: "id", foreign: "college_id", many: true },
    qa_questions: { table: "qa_questions", local: "id", foreign: "college_id", many: true },
  },
  college_courses: { colleges: toCollege },
  reviews: { colleges: toCollege },
  qa_questions: { colleges: toCollege, qa_answers: { table: "qa_answers", local: "id", foreign: "question_id", many: true } },
  qa_answers: { qa_questions: { table: "qa_questions", local: "question_id", foreign: "id", many: false } },
  alumni: { colleges: toCollege },
  blogs: { profiles: { table: "profiles", local: "author_id", foreign: "id", many: false } },
}

function splitTop(s: string): string[] {
  const out: string[] = []
  let depth = 0, cur = ""
  for (const ch of s) {
    if (ch === "(") depth++
    if (ch === ")") depth--
    if (ch === "," && depth === 0) { out.push(cur); cur = "" } else cur += ch
  }
  if (cur.trim()) out.push(cur)
  return out.map((x) => x.trim()).filter(Boolean)
}

interface ParsedSelect { cols: string[] | "*"; embeds: { name: string; alias: string; cols: string }[] }
function parseSelect(sel: string): ParsedSelect {
  const parts = splitTop(sel.replace(/\s+/g, " "))
  let star = false
  const cols: string[] = []
  const embeds: ParsedSelect["embeds"] = []
  for (const p of parts) {
    const m = p.match(/^(?:([A-Za-z_][\w]*):)?([A-Za-z_][\w]*)(?:!\w+)?\s*\((.*)\)$/)
    if (m) { embeds.push({ alias: m[1] || m[2], name: m[2], cols: m[3] || "*" }); continue }
    if (p === "*") { star = true; continue }
    cols.push(p)
  }
  return { cols: star || !cols.length ? "*" : cols, embeds }
}

// ── Query builder ───────────────────────────────────────────────────────────

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export interface DbResult<T = any> { data: T; error: DbError | null; count: number | null; status: number; statusText: string }

type Op = "select" | "insert" | "update" | "upsert" | "delete"
interface Cond { sql: string; params: unknown[] }

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export class QueryBuilder<T = any[]> implements PromiseLike<DbResult<T>> {
  private op: Op = "select"
  private selectStr = "*"
  private countMode: "exact" | null = null
  private head = false
  private conds: Cond[] = []
  private orders: { col: string; asc: boolean; nullsFirst?: boolean }[] = []
  private lim: number | null = null
  private off = 0
  private payload: Record<string, unknown>[] = []
  private conflict: string | null = null
  private ignoreDup = false
  private returning = false
  private singleMode: "single" | "maybe" | null = null

  constructor(private table: string, private conn?: Pool | PoolConnection) { ident(table) }

  // ---- read
  select(columns = "*", opts?: { count?: "exact" | "planned" | "estimated"; head?: boolean }) {
    if (this.op === "select") {
      this.selectStr = columns
      if (opts?.count) this.countMode = "exact"
      if (opts?.head) this.head = true
    } else {
      this.returning = true
      this.selectStr = columns
    }
    return this
  }

  // ---- filters
  private add(sql: string, ...params: unknown[]) { this.conds.push({ sql, params }); return this }
  private val(v: unknown) { return typeof v === "boolean" ? (v ? 1 : 0) : v instanceof Date ? v.toISOString().slice(0, 23).replace("T", " ") : v }
  eq(col: string, v: unknown) { return v === null ? this.add(`${ident(col)} IS NULL`) : this.add(`${ident(col)} = ?`, this.val(v)) }
  neq(col: string, v: unknown) { return v === null ? this.add(`${ident(col)} IS NOT NULL`) : this.add(`(${ident(col)} <> ? OR ${ident(col)} IS NULL)`, this.val(v)) }
  gt(col: string, v: unknown) { return this.add(`${ident(col)} > ?`, this.cmpVal(col, v)) }
  gte(col: string, v: unknown) { return this.add(`${ident(col)} >= ?`, this.cmpVal(col, v)) }
  lt(col: string, v: unknown) { return this.add(`${ident(col)} < ?`, this.cmpVal(col, v)) }
  lte(col: string, v: unknown) { return this.add(`${ident(col)} <= ?`, this.cmpVal(col, v)) }
  like(col: string, pattern: string) { return this.add(`${ident(col)} LIKE ?`, pattern) }
  ilike(col: string, pattern: string) { return this.add(`LOWER(${ident(col)}) LIKE LOWER(?)`, pattern) }
  in(col: string, values: readonly unknown[]) {
    if (!values.length) return this.add("1 = 0")
    return this.add(`${ident(col)} IN (${values.map(() => "?").join(", ")})`, ...values.map((v) => this.val(v)))
  }
  is(col: string, v: null | boolean) { return v === null ? this.add(`${ident(col)} IS NULL`) : this.add(`${ident(col)} = ?`, v ? 1 : 0) }
  not(col: string, op: string, v: unknown) {
    if (op === "is") return v === null || v === "null" ? this.add(`${ident(col)} IS NOT NULL`) : this.add(`${ident(col)} <> ?`, this.val(v === "true" ? true : v === "false" ? false : v))
    if (op === "in") {
      const list = Array.isArray(v) ? v : String(v).replace(/^\(|\)$/g, "").split(",").map((x) => x.trim().replace(/^"|"$/g, ""))
      return list.length ? this.add(`${ident(col)} NOT IN (${list.map(() => "?").join(", ")})`, ...list) : this
    }
    const c = this.condFor(col, op, v)
    return this.add(`NOT (${c.sql})`, ...c.params)
  }
  filter(col: string, op: string, v: unknown) { const c = this.condFor(col, op, v); return this.add(c.sql, ...c.params) }
  match(obj: Record<string, unknown>) { for (const [k, v] of Object.entries(obj)) this.eq(k, v); return this }
  contains(col: string, v: unknown) { return this.add(`JSON_CONTAINS(${ident(col)}, ?)`, JSON.stringify(v)) }
  /** PostgREST-style OR: "name.ilike.%x%,email.ilike.%x%,status.eq.new" */
  or(expr: string) {
    const parts = splitTop(expr)
    const cs = parts.map((p) => {
      const m = p.match(/^([A-Za-z_][\w]*)\.(not\.)?(eq|neq|gt|gte|lt|lte|like|ilike|is|in)\.(.*)$/)
      if (!m) throw new DbErrorImpl(`Unsupported or() filter: ${p}`, "42601")
      const value = m[3] === "in" ? m[4].replace(/^\(|\)$/g, "").split(",") : m[4] === "null" ? null : m[4].replace(/\*/g, "%")
      const c = this.condFor(m[1], m[3], value)
      return m[2] ? { sql: `NOT (${c.sql})`, params: c.params } : c
    })
    return cs.length ? this.add(`(${cs.map((c) => c.sql).join(" OR ")})`, ...cs.flatMap((c) => c.params)) : this
  }
  private cmpVal(_col: string, v: unknown) {
    if (typeof v === "string" && ISO_DT.test(v)) { const d = new Date(v); if (!Number.isNaN(d.getTime())) return d.toISOString().slice(0, 23).replace("T", " ") }
    return this.val(v)
  }
  private condFor(col: string, op: string, v: unknown): Cond {
    const c = ident(col)
    switch (op) {
      case "eq": return v === null ? { sql: `${c} IS NULL`, params: [] } : { sql: `${c} = ?`, params: [this.val(v)] }
      case "neq": return { sql: `${c} <> ?`, params: [this.val(v)] }
      case "gt": return { sql: `${c} > ?`, params: [this.cmpVal(col, v)] }
      case "gte": return { sql: `${c} >= ?`, params: [this.cmpVal(col, v)] }
      case "lt": return { sql: `${c} < ?`, params: [this.cmpVal(col, v)] }
      case "lte": return { sql: `${c} <= ?`, params: [this.cmpVal(col, v)] }
      case "like": return { sql: `${c} LIKE ?`, params: [v] }
      case "ilike": return { sql: `LOWER(${c}) LIKE LOWER(?)`, params: [v] }
      case "is": return v === null || v === "null" ? { sql: `${c} IS NULL`, params: [] } : { sql: `${c} = ?`, params: [v === true || v === "true" ? 1 : 0] }
      case "in": { const list = Array.isArray(v) ? v : [v]; return list.length ? { sql: `${c} IN (${list.map(() => "?").join(", ")})`, params: list } : { sql: "1 = 0", params: [] } }
      default: throw new DbErrorImpl(`Unsupported filter operator: ${op}`, "42601")
    }
  }

  // ---- modifiers
  order(col: string, opts?: { ascending?: boolean; nullsFirst?: boolean; foreignTable?: string }) { ident(col); this.orders.push({ col, asc: opts?.ascending !== false, nullsFirst: opts?.nullsFirst }); return this }
  limit(n: number) { this.lim = Math.max(0, Math.floor(n)); return this }
  range(from: number, to: number) { this.off = Math.max(0, from); this.lim = Math.max(0, to - from + 1); return this }
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  single<U = any>() { this.singleMode = "single"; return this as unknown as QueryBuilder<U> }
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  maybeSingle<U = any>() { this.singleMode = "maybe"; return this as unknown as QueryBuilder<U | null> }
  returns<U>() { return this as unknown as QueryBuilder<U> }
  abortSignal() { return this }
  throwOnError() { return this }

  // ---- writes
  insert(values: Record<string, unknown> | Record<string, unknown>[]) { this.op = "insert"; this.payload = Array.isArray(values) ? values : [values]; return this }
  update(values: Record<string, unknown>) { this.op = "update"; this.payload = [values]; return this }
  upsert(values: Record<string, unknown> | Record<string, unknown>[], opts?: { onConflict?: string; ignoreDuplicates?: boolean }) {
    this.op = "upsert"; this.payload = Array.isArray(values) ? values : [values]
    this.conflict = opts?.onConflict ?? null; this.ignoreDup = Boolean(opts?.ignoreDuplicates)
    return this
  }
  delete() { this.op = "delete"; return this }

  // ---- execution
  then<R1 = DbResult<T>, R2 = never>(ok?: ((v: DbResult<T>) => R1 | PromiseLike<R1>) | null, fail?: ((e: unknown) => R2 | PromiseLike<R2>) | null): PromiseLike<R1 | R2> {
    return this.run().then(ok, fail)
  }

  private where() {
    if (!this.conds.length) return { sql: "", params: [] as unknown[] }
    return { sql: ` WHERE ${this.conds.map((c) => c.sql).join(" AND ")}`, params: this.conds.flatMap((c) => c.params) }
  }
  private orderSql() {
    if (!this.orders.length) return ""
    // Postgres order: NULLs last for ASC, first for DESC (unless nullsFirst says otherwise)
    return ` ORDER BY ${this.orders.map((o) => {
      const nf = o.nullsFirst ?? !o.asc
      return `${ident(o.col)} IS NULL ${nf ? "DESC" : "ASC"}, ${ident(o.col)} ${o.asc ? "ASC" : "DESC"}`
    }).join(", ")}`
  }
  private limitSql() {
    if (this.singleMode && this.lim === null) return " LIMIT 2"
    if (this.lim === null) return this.off ? ` LIMIT 18446744073709551615 OFFSET ${this.off}` : ""
    return ` LIMIT ${this.lim}${this.off ? ` OFFSET ${this.off}` : ""}`
  }
  private db() { return this.conn ?? getPool() }

  private async query<R extends RowDataPacket[] | ResultSetHeader>(sql: string, params: unknown[]): Promise<[R, FieldPacket[]]> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return (this.db() as any).query(sql, params)
  }

  private async fetchRows(selectStr: string, whereSql: string, params: unknown[], tail = ""): Promise<Record<string, unknown>[]> {
    const info = await tableInfo(this.table)
    const { cols, embeds } = parseSelect(selectStr)
    const rels = embeds.map((e) => ({ ...e, rel: RELATIONS[this.table]?.[e.name] }))
    for (const r of rels) if (!r.rel) throw new DbErrorImpl(`No relation ${this.table} → ${r.name}`, "PGRST200")
    let colSql = "*"
    if (cols !== "*") {
      const wanted = new Set(cols.filter((c) => info.names.has(c)))
      for (const r of rels) wanted.add(r.rel!.local)
      colSql = [...wanted].map(ident).join(", ") || "*"
    }
    const [rows] = await this.query<RowDataPacket[]>(`SELECT ${colSql} FROM ${ident(this.table)}${whereSql}${tail}`, params)
    const out = (rows as Record<string, unknown>[]).map((r) => fromDbRow(info, { ...r }))
    for (const r of rels) {
      const rel = r.rel!
      const keys = [...new Set(out.map((row) => row[rel.local]).filter((k) => k != null))]
      const childInfo = await tableInfo(rel.table)
      let children: Record<string, unknown>[] = []
      if (keys.length) {
        const sub = new QueryBuilder(rel.table, this.conn)
        const childCols = r.cols.trim() === "*" ? "*" : `${r.cols},${rel.foreign}`
        children = await sub.fetchRows(childCols, ` WHERE ${ident(rel.foreign)} IN (${keys.map(() => "?").join(", ")})`, keys)
        children = children.map((c) => fromDbRow(childInfo, c))
      }
      for (const row of out) {
        const mine = children.filter((c) => c[rel.foreign] === row[rel.local])
        row[r.alias] = rel.many ? mine : mine[0] ?? null
      }
    }
    return out
  }

  private async prepareRow(row: Record<string, unknown>, forInsert: boolean) {
    const info = await tableInfo(this.table)
    const out: Record<string, unknown> = {}
    for (const [k, v] of Object.entries(row)) {
      if (!info.names.has(k)) continue // unknown column: skip (the Postgres schema had a few extras)
      const dv = toDbValue(info, k, v)
      if (dv !== undefined) out[k] = dv
    }
    if (forInsert && info.uuidId && (out.id === undefined || out.id === null || out.id === "")) out.id = randomUUID()
    return out
  }

  private async run(): Promise<DbResult<T>> {
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const data: any = await this.exec()
      return data
    } catch (e) {
      const error = toDbError(e)
      if (error.code !== "PGRST116") console.error(`[db] ${this.op} ${this.table}:`, error.message)
      return { data: null as T, error, count: null, status: error.code === "PGRST116" ? 406 : 400, statusText: "Error" }
    }
  }

  private result(data: unknown, count: number | null = null, status = 200): DbResult<T> {
    return { data: data as T, error: null, count, status, statusText: "OK" }
  }

  private finish(rows: Record<string, unknown>[], count: number | null) {
    if (this.singleMode) {
      if (rows.length === 0) {
        if (this.singleMode === "maybe") return this.result(null, count)
        throw new DbErrorImpl("JSON object requested, multiple (or no) rows returned", "PGRST116", "The result contains 0 rows")
      }
      return this.result(rows[0], count)
    }
    return this.result(rows, count)
  }

  private async idsMatching(): Promise<unknown[]> {
    const w = this.where()
    const [rows] = await this.query<RowDataPacket[]>(`SELECT ${ident("id")} FROM ${ident(this.table)}${w.sql}`, w.params)
    return (rows as { id: unknown }[]).map((r) => r.id)
  }

  private async exec(): Promise<DbResult<T>> {
    const w = this.where()

    if (this.op === "select") {
      let count: number | null = null
      if (this.countMode) {
        const [c] = await this.query<RowDataPacket[]>(`SELECT COUNT(*) AS c FROM ${ident(this.table)}${w.sql}`, w.params)
        count = Number((c as { c: number }[])[0]?.c ?? 0)
        if (this.head) return this.result(null, count)
      }
      const rows = await this.fetchRows(this.selectStr, w.sql, w.params, `${this.orderSql()}${this.limitSql()}`)
      return this.finish(rows, count)
    }

    if (this.op === "insert" || this.op === "upsert") {
      const info = await tableInfo(this.table)
      const ids: unknown[] = []
      const conflictKeys: unknown[][] = []
      const conflictCols = (this.conflict ?? "id").split(",").map((c) => c.trim()).filter(Boolean)
      for (const raw of this.payload) {
        const row = await this.prepareRow(raw, true)
        const cols = Object.keys(row)
        if (!cols.length) continue
        const base = `INTO ${ident(this.table)} (${cols.map(ident).join(", ")}) VALUES (${cols.map(() => "?").join(", ")})`
        let sql = `INSERT ${base}`
        if (this.op === "upsert") {
          if (this.ignoreDup) sql = `INSERT IGNORE ${base}`
          else {
            const upd = cols.filter((c) => c !== "id" && c !== "created_at" && !conflictCols.includes(c))
            sql += upd.length ? ` ON DUPLICATE KEY UPDATE ${upd.map((c) => `${ident(c)} = VALUES(${ident(c)})`).join(", ")}` : ` ON DUPLICATE KEY UPDATE ${ident(cols[0])} = ${ident(cols[0])}`
          }
        }
        await this.query<ResultSetHeader>(sql, cols.map((c) => row[c]))
        ids.push(row.id)
        conflictKeys.push(conflictCols.map((c) => row[c]))
      }
      if (!this.returning) return this.result(null, null, 201)
      let rows: Record<string, unknown>[]
      if (this.op === "upsert" && this.conflict && conflictCols.every((c) => info.names.has(c))) {
        // On an update the row keeps its original id, so read it back by the conflict key
        const conds = conflictKeys.map((vals) => `(${conflictCols.map((c) => `${ident(c)} ${vals[conflictCols.indexOf(c)] === null ? "IS NULL" : "= ?"}`).join(" AND ")})`)
        const params = conflictKeys.flatMap((vals) => vals.filter((v) => v !== null))
        rows = conds.length ? await this.fetchRows(this.selectStr, ` WHERE ${conds.join(" OR ")}`, params) : []
      } else {
        const valid = ids.filter((x) => x != null)
        rows = valid.length ? await this.fetchRows(this.selectStr, ` WHERE ${ident("id")} IN (${valid.map(() => "?").join(", ")})`, valid) : []
      }
      return this.finish(rows, null)
    }

    if (this.op === "update") {
      if (!this.conds.length) throw new DbErrorImpl("UPDATE requires a filter", "21000")
      const row = await this.prepareRow(this.payload[0] ?? {}, false)
      delete row.id
      const cols = Object.keys(row)
      const info = await tableInfo(this.table)
      const ids = this.returning && info.names.has("id") ? await this.idsMatching() : null
      if (cols.length) {
        if (ids) {
          if (ids.length) await this.query<ResultSetHeader>(`UPDATE ${ident(this.table)} SET ${cols.map((c) => `${ident(c)} = ?`).join(", ")} WHERE ${ident("id")} IN (${ids.map(() => "?").join(", ")})`, [...cols.map((c) => row[c]), ...ids])
        } else {
          await this.query<ResultSetHeader>(`UPDATE ${ident(this.table)} SET ${cols.map((c) => `${ident(c)} = ?`).join(", ")}${w.sql}`, [...cols.map((c) => row[c]), ...w.params])
        }
      }
      if (!this.returning) return this.result(null, null, 204)
      const rows = ids && ids.length ? await this.fetchRows(this.selectStr, ` WHERE ${ident("id")} IN (${ids.map(() => "?").join(", ")})`, ids) : []
      return this.finish(rows, null)
    }

    // delete
    if (!this.conds.length) throw new DbErrorImpl("DELETE requires a filter", "21000")
    let rows: Record<string, unknown>[] = []
    if (this.returning) rows = await this.fetchRows(this.selectStr, w.sql, w.params)
    await this.query<ResultSetHeader>(`DELETE FROM ${ident(this.table)}${w.sql}`, w.params)
    return this.returning ? this.finish(rows, null) : this.result(null, null, 204)
  }
}

// ── Client ──────────────────────────────────────────────────────────────────

export interface DbClient {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  from<T = any[]>(table: string): QueryBuilder<T>
  /** Raw SQL for the rare query the builder cannot express. Always use ? placeholders. */
  sql<R = Record<string, unknown>>(query: string, params?: unknown[]): Promise<R[]>
}

export function createDbClient(): DbClient {
  return {
    from: (table: string) => new QueryBuilder(table),
    async sql<R>(query: string, params: unknown[] = []) {
      const [rows] = await getPool().query(query, params)
      return rows as R[]
    },
  }
}

/** Server-side database client (name kept from the Supabase days so existing code reads the same). */
export function createAdminClient() {
  const db = createDbClient()
  return {
    ...db,
    auth: {
      admin: {
        /** Creates an admin login (profiles row with a bcrypt password). Role and name are set by the caller's upsert. */
        async createUser({ email, password, user_metadata }: { email: string; password: string; email_confirm?: boolean; user_metadata?: { full_name?: string } }) {
          const bcrypt = (await import("bcryptjs")).default
          const id = randomUUID()
          const { error } = await db.from("profiles").insert({
            id, email: email.trim().toLowerCase(), password_hash: await bcrypt.hash(password, 12),
            full_name: user_metadata?.full_name || null, role: "agent", is_active: true,
          })
          if (error) return { data: { user: null as unknown as { id: string; email: string } }, error: { message: error.code === "23505" ? "A user with this email already exists" : error.message } }
          return { data: { user: { id, email } }, error: null }
        },
      },
    },
  }
}

/** True when DB settings are present (used to skip DB work cleanly in local builds without a database). */
export const isDbConfigured = () => Boolean(process.env.DB_HOST && process.env.DB_NAME && process.env.DB_USER)
