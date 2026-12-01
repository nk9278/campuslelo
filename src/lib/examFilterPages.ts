import { exams } from "@/data/exams"
import { examPart, examPageSlug, examCandidateKeys, filterExams, type ExamPart } from "@/lib/examFilters"
import type { FilterContentRecord } from "@/lib/filterContent"

// Static exam filter pages: /exams/national-exams, /exams/engineering-exams, /exams/national-engineering-exams ...

export interface ExamFilterPageDef { slug: string; parts: ExamPart[]; count: number }

let cache: Map<string, ExamFilterPageDef> | null = null

function build(): Map<string, ExamFilterPageDef> {
  const out = new Map<string, ExamFilterPageDef>()
  const levels = [...new Set(exams.map((e) => e.level))]
  const streams = [...new Set(exams.flatMap((e) => e.streams))]
  const add = (parts: ExamPart[]) => {
    const slug = examPageSlug(parts)
    const count = filterExams(parts, exams).length
    if (slug && count > 0 && !out.has(slug)) out.set(slug, { slug, parts, count })
  }
  for (const l of levels) add([examPart("level", l)])
  for (const s of streams) add([examPart("stream", s)])
  for (const l of levels) for (const s of streams) add([examPart("level", l), examPart("stream", s)])
  return out
}

export const examFilterPageMap = () => (cache ??= build())
export const getExamFilterPage = (slug: string) => examFilterPageMap().get(slug) ?? null
export const allExamFilterSlugs = () => [...examFilterPageMap().keys()]

export async function getExamFilterRecord(parts: ExamPart[]): Promise<FilterContentRecord | null> {
  const keys = examCandidateKeys(parts)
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
