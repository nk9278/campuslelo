import type { Course } from "@/types"
import { getAllCourses } from "@/lib/coursePages"
import { examLabel } from "@/lib/collegeFacets"
import { coursePart, coursePageSlug, courseCandidateKeys, filterCourses, type CoursePart } from "@/lib/courseFilters"
import type { FilterContentRecord } from "@/lib/filterContent"

// Static course filter pages, enumerated from the course data:
//   /courses/engineering-courses, /courses/ug-courses, /courses/ug-engineering-courses, /courses/courses-accepting-mht-cet ...

export interface CourseFilterPageDef { slug: string; parts: CoursePart[]; count: number }

let cache: { at: number; map: Map<string, CourseFilterPageDef> } | null = null

function build(list: Course[]): Map<string, CourseFilterPageDef> {
  const out = new Map<string, CourseFilterPageDef>()
  const streams = [...new Set(list.map((c) => c.stream).filter(Boolean))]
  const levels = [...new Set(list.map((c) => c.level).filter(Boolean))]
  const exams = [...new Set(list.flatMap((c) => c.entranceExams.map(examLabel)).filter(Boolean))]
  const add = (parts: CoursePart[]) => {
    const slug = coursePageSlug(parts)
    const count = filterCourses(parts, list).length
    if (slug && count > 0 && !out.has(slug)) out.set(slug, { slug, parts, count })
  }
  for (const s of streams) add([coursePart("stream", s)])
  for (const l of levels) add([coursePart("level", l)])
  for (const s of streams) for (const l of levels) add([coursePart("stream", s), coursePart("level", l)])
  for (const e of exams) {
    add([coursePart("exam", e)])
    for (const s of streams) add([coursePart("stream", s), coursePart("exam", e)])
  }
  return out
}

export async function courseFilterPageMap(): Promise<Map<string, CourseFilterPageDef>> {
  if (cache && Date.now() - cache.at < 5 * 60 * 1000) return cache.map
  const map = build(await getAllCourses())
  cache = { at: Date.now(), map }
  return map
}
export const getCourseFilterPage = async (slug: string) => (await courseFilterPageMap()).get(slug) ?? null
export const allCourseFilterSlugs = async () => [...(await courseFilterPageMap()).keys()]

/** Admin record for a page (most specific key first) */
export async function getCourseFilterRecord(parts: CoursePart[]): Promise<FilterContentRecord | null> {
  const keys = courseCandidateKeys(parts)
  try {
    const { createAdminClient } = await import("@/lib/db/client")
    const { data } = await createAdminClient()
      .from("filter_content")
      .select("filter_key,h1,meta_title,meta_description,intro,body,faqs,updated_by,updated_at")
      .in("filter_key", keys)
      .eq("status", "published")
    const byKey = new Map((data ?? []).map((r: { filter_key: string }) => [r.filter_key, r]))
    for (const k of keys) {
      const r = byKey.get(k) as (FilterContentRecord & { updated_at?: string }) | undefined
      if (r) return { ...r, updated_on: r.updated_at ?? null, ...(k === keys[0] ? {} : { h1: null, meta_title: null, meta_description: null }) }
    }
  } catch { /* generated text is used */ }
  return null
}
