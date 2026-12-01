// Helpers for the long-form college page content (details JSONB).
// The admin saves plain text; these turn it into structured data at read-time.

export interface KeyValue { label: string; value: string }
export interface LatestUpdate { date: string; text: string }
export interface CourseFeeRow {
  program: string
  duration: string
  eligibility: string
  selection: string
  fees_per_year: number
  total_fees: number
}

export function slugifyHeading(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "").slice(0, 60)
}

/** "Label | Value" per line */
export function parseKeyValueLines(raw: unknown): KeyValue[] {
  if (typeof raw !== "string" || !raw.trim()) return []
  return raw
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((line) => {
      const i = line.indexOf("|")
      if (i > 0) return { label: line.slice(0, i).trim(), value: line.slice(i + 1).trim() }
      const c = line.indexOf(":")
      if (c > 0 && c < 60) return { label: line.slice(0, c).trim(), value: line.slice(c + 1).trim() }
      return { label: line, value: "" }
    })
    .filter((r) => r.label && r.value)
}

/** "Nov 19, 2026 | text" per line */
export function parseLatestUpdates(raw: unknown): LatestUpdate[] {
  if (typeof raw !== "string" || !raw.trim()) return []
  return raw
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((line) => {
      const i = line.indexOf("|")
      return i > 0
        ? { date: line.slice(0, i).trim(), text: line.slice(i + 1).trim() }
        : { date: "", text: line }
    })
}

export function parseCsv(raw: unknown): string[] {
  if (Array.isArray(raw)) return raw.map(String).filter(Boolean)
  if (typeof raw !== "string") return []
  return raw.split(/[\n,]/).map((s) => s.trim()).filter(Boolean)
}

function toRupees(s: string): number {
  const t = s.replace(/[₹,\s]/g, "").toLowerCase()
  const n = parseFloat(t)
  if (Number.isNaN(n)) return 0
  if (t.includes("cr")) return Math.round(n * 10000000)
  if (/(lakh|lac|l$)/.test(t)) return Math.round(n * 100000)
  return Math.round(n)
}

/** "Program | Duration | Eligibility | Selection | Total fees | Fees per year" per line */
export function parseCoursesFeesTable(raw: unknown): CourseFeeRow[] {
  if (typeof raw !== "string" || !raw.trim()) return []
  return raw
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((line) => {
      const p = line.split("|").map((x) => x.trim())
      const total = toRupees(p[4] ?? "")
      const perYear = p[5] ? toRupees(p[5]) : 0
      return {
        program: p[0] ?? "",
        duration: p[1] ?? "",
        eligibility: p[2] ?? "",
        selection: p[3] ?? "",
        total_fees: total,
        fees_per_year: perYear,
      }
    })
    .filter((r) => r.program)
}

export interface OnlineProgramRow {
  program: string
  level: string
  duration: string
  eligibility: string
  fees: string
  specializations: string[]
  approvals: string[]
  /** page for this program, when it comes from an online university */
  href?: string
}

const LEVELS: Record<string, string> = { ug: "UG", pg: "PG", diploma: "Diploma", certificate: "Certificate", cert: "Certificate" }

/** "Program | Level | Duration | Eligibility | Total fees | Specialisations, ... | Approvals, ..." per line */
export function parseOnlinePrograms(raw: unknown): OnlineProgramRow[] {
  if (typeof raw !== "string" || !raw.trim()) return []
  return raw
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((line) => {
      const p = line.split("|").map((x) => x.trim())
      return {
        program: p[0] ?? "",
        level: LEVELS[(p[1] ?? "").toLowerCase()] ?? (p[1] ?? ""),
        duration: p[2] ?? "",
        eligibility: p[3] ?? "",
        fees: p[4] ?? "",
        specializations: parseCsv(p[5] ?? ""),
        approvals: parseCsv(p[6] ?? ""),
      }
    })
    .filter((r) => r.program)
}

/** Split markdown-lite text on "## " headings → sections (text before first heading = intro) */
export function splitSections(md: string): { intro: string; sections: { id: string; title: string; body: string }[] } {
  const lines = md.replace(/\r/g, "").split("\n")
  const sections: { id: string; title: string; body: string }[] = []
  const intro: string[] = []
  let cur: { title: string; body: string[] } | null = null
  const used = new Set<string>()
  const flush = () => {
    if (!cur) return
    let id = slugifyHeading(cur.title) || "section"
    while (used.has(id)) id += "-2"
    used.add(id)
    sections.push({ id, title: cur.title, body: cur.body.join("\n").trim() })
  }
  for (const line of lines) {
    const m = line.match(/^##\s+(.+?)\s*$/)
    if (m) {
      flush()
      cur = { title: m[1], body: [] }
    } else if (cur) cur.body.push(line)
    else intro.push(line)
  }
  flush()
  return { intro: intro.join("\n").trim(), sections }
}
