import { createAdminClient } from '@/lib/db/client'

/** Content types that can be bulk-imported from JSON or drafted from a link. */
export const IMPORT_TYPES = ['colleges', 'courses', 'exams', 'blogs', 'college_courses', 'cutoffs'] as const
export type ImportType = (typeof IMPORT_TYPES)[number]

export const IMPORT_TYPE_LABELS: Record<ImportType, string> = {
  colleges: 'Colleges',
  courses: 'Course pages',
  exams: 'Exams',
  blogs: 'Articles & blogs',
  college_courses: 'College courses & fees',
  cutoffs: 'Cutoffs',
}

/** Database table behind each import type. */
export const IMPORT_TABLE: Record<ImportType, string> = {
  colleges: 'colleges',
  courses: 'course_pages',
  exams: 'exams',
  blogs: 'blogs',
  college_courses: 'college_courses',
  cutoffs: 'cutoffs',
}

/** Status given to new imported rows until someone approves them. */
export const REVIEW_STATUS = 'pending'

type Row = Record<string, unknown>

const FIELDS: Record<ImportType, string[]> = {
  colleges: [
    'name', 'slug', 'short_name', 'type', 'established', 'affiliation', 'stream',
    'location', 'address', 'city', 'state', 'website', 'phone', 'email',
    'logo_url', 'cover_url', 'description',
    'naac_grade', 'nirf_rank', 'rating', 'review_count',
    'courses', 'specializations', 'entrance_exams',
    'fees_min', 'fees_max', 'avg_placement', 'highest_pkg', 'top_recruiters',
    'hostel', 'highlights', 'tags', 'featured', 'featured_order', 'details', 'ai_generated',
  ],
  courses: [
    'slug', 'name', 'full_name', 'level', 'stream', 'duration', 'description', 'eligibility',
    'entrance_exams', 'avg_fees_min', 'avg_fees_max', 'avg_salary',
    'top_colleges', 'career_options', 'skills', 'subjects', 'details',
  ],
  exams: [
    'slug', 'name', 'full_name', 'category', 'conducting_body', 'exam_date',
    'registration_start', 'registration_end', 'official_website',
    'description', 'eligibility', 'exam_pattern', 'details',
  ],
  blogs: ['title', 'slug', 'excerpt', 'content', 'category', 'tags', 'cover_url', 'image_url', 'read_time', 'published_at', 'ai_generated'],
  college_courses: ['course_name', 'specialization', 'course_type', 'duration', 'fees_per_year', 'total_fees', 'seats', 'eligibility', 'entrance_exam'],
  cutoffs: [
    'exam', 'exam_cycle', 'admission_year', 'college_name', 'college_slug', 'city', 'state', 'stream',
    'program', 'category', 'round', 'kind', 'measure', 'value', 'value_text', 'sectional',
    'source_label', 'source_url', 'source_type', 'accessed', 'note',
  ],
}

const NUMBERS = new Set([
  'established', 'nirf_rank', 'rating', 'review_count', 'fees_min', 'fees_max', 'avg_placement', 'highest_pkg', 'featured_order',
  'avg_fees_min', 'avg_fees_max', 'avg_salary', 'read_time',
  'fees_per_year', 'total_fees', 'seats', 'admission_year', 'value',
])
const BOOLEANS = new Set(['hostel', 'featured', 'ai_generated'])
const LISTS = new Set([
  'courses', 'specializations', 'entrance_exams', 'top_recruiters', 'highlights', 'tags',
  'top_colleges', 'career_options', 'skills', 'subjects',
])
const OBJECTS = new Set(['details', 'exam_pattern', 'sectional'])

export function slugify(s: string): string {
  return s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '')
    .replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 180)
}

function toNumber(v: unknown): number | null {
  if (v === null || v === undefined || v === '') return null
  const n = typeof v === 'number' ? v : Number(String(v).replace(/[₹,\s]/g, ''))
  return Number.isFinite(n) ? n : null
}

function toList(v: unknown): string[] {
  if (Array.isArray(v)) return v.map((x) => String(x).trim()).filter(Boolean)
  if (typeof v === 'string') return v.split(',').map((s) => s.trim()).filter(Boolean)
  return []
}

/** Keeps only known columns and gives every value the type its column expects. */
export function cleanRow(type: ImportType, raw: Row): Row {
  const out: Row = {}
  for (const key of FIELDS[type]) {
    if (!(key in raw)) continue
    const v = raw[key]
    if (NUMBERS.has(key)) out[key] = toNumber(v)
    else if (BOOLEANS.has(key)) out[key] = v === true || v === 1 || v === '1' || v === 'true' || v === 'yes'
    else if (LISTS.has(key)) out[key] = toList(v)
    else if (OBJECTS.has(key)) out[key] = v && typeof v === 'object' ? v : null
    else out[key] = v === null || v === undefined ? null : String(v).trim()
  }
  // Integer columns: round values like 4.5 lakh written as 450000.5
  for (const k of ['established', 'nirf_rank', 'review_count', 'fees_min', 'fees_max', 'avg_placement', 'highest_pkg', 'avg_fees_min', 'avg_fees_max', 'avg_salary', 'read_time', 'fees_per_year', 'total_fees', 'seats', 'admission_year']) {
    if (typeof out[k] === 'number') out[k] = Math.round(out[k] as number)
  }
  return out
}

/** Returns an error message when a row is missing what its type needs, else null. */
function missing(type: ImportType, raw: Row): string | null {
  const has = (k: string) => raw[k] !== undefined && raw[k] !== null && String(raw[k]).trim() !== ''
  switch (type) {
    case 'colleges': case 'courses': case 'exams': return has('name') ? null : 'needs "name"'
    case 'blogs': return has('title') ? (has('content') ? null : 'needs "content"') : 'needs "title"'
    case 'college_courses': return has('college_slug') ? (has('course_name') ? null : 'needs "course_name"') : 'needs "college_slug"'
    case 'cutoffs': return ['exam', 'admission_year', 'college_name'].every(has) ? null : 'needs "exam", "admission_year" and "college_name"'
  }
}

export interface ImportOptions {
  /** What to do when the slug (or the same cutoff / course row) already exists. */
  existing: 'skip' | 'update'
  /** Super admins can publish straight away; everyone else's rows wait for review. */
  publishNow: boolean
}

export interface ImportResult {
  created: number
  updated: number
  skipped: number
  failed: number
  errors: string[]
  created_ids: string[]
}

const label = (raw: Row, i: number) => String(raw.slug ?? raw.name ?? raw.title ?? raw.course_name ?? raw.college_name ?? `row ${i + 1}`)

/** Imports one batch of rows of one type. Never throws; every problem lands in `errors`. */
export async function importRows(type: ImportType, rows: unknown[], opts: ImportOptions, offset = 0): Promise<ImportResult> {
  const db = createAdminClient()
  const table = IMPORT_TABLE[type]
  const result: ImportResult = { created: 0, updated: 0, skipped: 0, failed: 0, errors: [], created_ids: [] }
  const status = opts.publishNow ? 'published' : REVIEW_STATUS
  const fail = (i: number, raw: Row, msg: string) => {
    result.failed++
    if (result.errors.length < 200) result.errors.push(`Row ${offset + i + 1} (${label(raw, i)}): ${msg}`)
  }

  // Look up colleges once for college course rows
  const collegeIds = new Map<string, string>()
  if (type === 'college_courses') {
    const slugs = [...new Set(rows.map((r) => String((r as Row)?.college_slug ?? '').trim()).filter(Boolean))]
    if (slugs.length) {
      const { data } = await db.from('colleges').select('id, slug').in('slug', slugs)
      for (const c of (data ?? []) as { id: string; slug: string }[]) collegeIds.set(c.slug, c.id)
    }
  }

  // Existing rows with the same slug, in one query
  const slugTypes: ImportType[] = ['colleges', 'courses', 'exams', 'blogs']
  const existingBySlug = new Map<string, { id: string; status: string }>()
  if (slugTypes.includes(type)) {
    const slugs = rows.map((r) => {
      const raw = (r ?? {}) as Row
      return String(raw.slug || slugify(String(raw.name ?? raw.title ?? '')))
    }).filter(Boolean)
    if (slugs.length) {
      const { data } = await db.from(table).select('id, slug, status').in('slug', [...new Set(slugs)])
      for (const e of (data ?? []) as { id: string; slug: string; status: string }[]) existingBySlug.set(e.slug, e)
    }
  }

  for (let i = 0; i < rows.length; i++) {
    const raw = rows[i]
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) { fail(i, {}, 'not an object { … }'); continue }
    const r = raw as Row
    const why = missing(type, r)
    if (why) { fail(i, r, why); continue }
    try {
      const row = cleanRow(type, r)

      if (slugTypes.includes(type)) {
        row.slug = slugify(String(r.slug || r.name || r.title))
        if (!row.slug) { fail(i, r, 'could not make a slug'); continue }
        if (type === 'courses' && !row.full_name) row.full_name = row.name
        if (type === 'blogs' && status === 'published' && !row.published_at) row.published_at = new Date().toISOString().slice(0, 19).replace('T', ' ')
        const found = existingBySlug.get(row.slug as string)
        if (found) {
          if (opts.existing === 'skip') { result.skipped++; continue }
          // Updating keeps the page's current status so live pages stay live
          const { error } = await db.from(table).update(row).eq('id', found.id)
          if (error) fail(i, r, error.message); else result.updated++
          continue
        }
        const { data, error } = await db.from(table).insert({ ...row, status }).select('id').single()
        if (error) { fail(i, r, error.message); continue }
        result.created++
        const id = (data as { id?: string } | null)?.id
        if (id) { result.created_ids.push(id); existingBySlug.set(row.slug as string, { id, status }) }
        continue
      }

      if (type === 'college_courses') {
        const collegeId = collegeIds.get(String(r.college_slug).trim())
        if (!collegeId) { fail(i, r, `no college with slug "${r.college_slug}" (import the college first)`); continue }
        let q = db.from(table).select('id').eq('college_id', collegeId).eq('course_name', row.course_name)
        q = row.specialization ? q.eq('specialization', row.specialization) : q.eq('specialization', null)
        const { data: same } = await q.limit(1)
        const sameId = (same as { id: string }[] | null)?.[0]?.id
        if (sameId) {
          if (opts.existing === 'skip') { result.skipped++; continue }
          const { error } = await db.from(table).update(row).eq('id', sameId)
          if (error) fail(i, r, error.message); else result.updated++
          continue
        }
        const { error } = await db.from(table).insert({ ...row, college_id: collegeId })
        if (error) fail(i, r, error.message); else result.created++
        continue
      }

      // cutoffs: the same exam, year, college, program, category and round counts as the same row
      if (!row.college_slug && row.college_name) row.college_slug = slugify(String(row.college_name))
      let q = db.from(table).select('id').eq('exam', row.exam).eq('admission_year', row.admission_year).eq('college_name', row.college_name)
      for (const k of ['program', 'category', 'round']) q = q.eq(k, row[k] ?? (k === 'category' ? 'General' : null))
      const { data: same } = await q.limit(1)
      const sameId = (same as { id: string }[] | null)?.[0]?.id
      if (sameId) {
        if (opts.existing === 'skip') { result.skipped++; continue }
        const { error } = await db.from(table).update(row).eq('id', sameId)
        if (error) fail(i, r, error.message); else result.updated++
        continue
      }
      const { error } = await db.from(table).insert({ ...row, status })
      if (error) fail(i, r, error.message); else result.created++
    } catch (e) {
      fail(i, r, e instanceof Error ? e.message : String(e))
    }
  }
  return result
}
