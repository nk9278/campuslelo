import { courses as staticCourses } from "@/data/courses"
import type { Course } from "@/types"
import {
  parseCsv, parseKeyValueLines, parseLatestUpdates,
  type KeyValue, type LatestUpdate,
} from "@/lib/collegeContent"

/** Long-form content stored in course_pages.details (plain text from the admin, parsed here). */
export interface CourseDetails {
  info_content?: string
  fees_content?: string
  syllabus_content?: string
  admission_content?: string
  scope_content?: string
  colleges_content?: string
  specializations?: string[]
  highlights_table?: KeyValue[]
  latest_updates?: LatestUpdate[]
  faqs?: { q: string; a: string }[]
  updated_on?: string
  updated_by?: string
  reviewed_by?: string
}

export interface CoursePage extends Course {
  details: CourseDetails
  source: "db" | "static"
}

function parseFaqs(raw: unknown): { q: string; a: string }[] {
  if (typeof raw !== "string" || !raw.trim()) return []
  return raw
    .split(/\n?---+\n?/)
    .map((block) => {
      const q = block.match(/^Q:\s*(.+)/m)?.[1]?.trim()
      const a = block.match(/^A:\s*([\s\S]+)/m)?.[1]?.trim()
      return q && a ? { q, a } : null
    })
    .filter((x): x is { q: string; a: string } => x !== null)
}

const TEXT_KEYS = ["info_content", "fees_content", "syllabus_content", "admission_content", "scope_content", "colleges_content", "updated_on", "updated_by", "reviewed_by"] as const

export function normalizeCourseDetails(raw: unknown): CourseDetails {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>
  const out: Record<string, unknown> = {}
  for (const k of TEXT_KEYS) if (typeof r[k] === "string" && (r[k] as string).trim()) out[k] = r[k]
  const spec = parseCsv(r.specializations)
  if (spec.length) out.specializations = spec
  const hl = parseKeyValueLines(r.highlights_table)
  if (hl.length) out.highlights_table = hl
  const lu = parseLatestUpdates(r.latest_updates)
  if (lu.length) out.latest_updates = lu
  const faqs = Array.isArray(r.faqs) ? (r.faqs as { q: string; a: string }[]) : parseFaqs(r.faqs)
  if (faqs.length) out.faqs = faqs
  return out as CourseDetails
}

type Row = Record<string, unknown>

function rowToCourse(row: Row, idx: number): CoursePage {
  const arr = (v: unknown) => (Array.isArray(v) ? (v as string[]) : [])
  return {
    id: 100000 + idx,
    slug: row.slug as string,
    name: row.name as string,
    fullName: (row.full_name as string) || (row.name as string),
    duration: (row.duration as string) ?? "",
    level: ((row.level as Course["level"]) ?? "UG"),
    stream: (row.stream as string) ?? "",
    description: (row.description as string) ?? "",
    eligibility: (row.eligibility as string) ?? "",
    entranceExams: arr(row.entrance_exams),
    avgFees: { min: Number(row.avg_fees_min ?? 0), max: Number(row.avg_fees_max ?? 0) },
    avgSalary: Number(row.avg_salary ?? 0),
    topColleges: arr(row.top_colleges),
    careerOptions: arr(row.career_options),
    skills: arr(row.skills),
    subjects: arr(row.subjects),
    details: normalizeCourseDetails(row.details),
    source: "db",
  }
}

/** Published DB course first, then the static file. */
export async function getCoursePage(slug: string): Promise<CoursePage | null> {
  try {
    const { createAdminClient } = await import("@/lib/db/client")
    const { data } = await createAdminClient().from("course_pages").select("*").eq("slug", slug).eq("status", "published").single()
    if (data) return rowToCourse(data as Row, 0)
  } catch { /* table missing or DB down: fall back to static */ }
  const s = staticCourses.find((c) => c.slug === slug)
  return s ? { ...s, details: {}, source: "static" } : null
}

export async function getPublishedCourseSlugs(): Promise<string[]> {
  try {
    const { createAdminClient } = await import("@/lib/db/client")
    const { data } = await createAdminClient().from("course_pages").select("slug").eq("status", "published")
    return (data ?? []).map((r: { slug: string }) => r.slug)
  } catch {
    return []
  }
}

let allCache: { at: number; list: CoursePage[] } | null = null

/** Every course: published database courses plus built-in ones not overridden by a database row. Cached 5 minutes. */
export async function getAllCourses(): Promise<CoursePage[]> {
  if (allCache && Date.now() - allCache.at < 5 * 60 * 1000) return allCache.list
  let db: CoursePage[] = []
  try {
    const { createAdminClient } = await import("@/lib/db/client")
    const { data } = await createAdminClient().from("course_pages").select("*").eq("status", "published").order("full_name").range(0, 999)
    db = ((data ?? []) as Row[]).map((r, i) => rowToCourse(r, i))
  } catch { /* table missing or DB down */ }
  const dbSlugs = new Set(db.map((c) => c.slug))
  const list = [...db, ...staticCourses.filter((c) => !dbSlugs.has(c.slug)).map((c): CoursePage => ({ ...c, details: {}, source: "static" }))]
  allCache = { at: Date.now(), list }
  return list
}
