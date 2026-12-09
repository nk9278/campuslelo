import { cache } from 'react'
import { createAdminClient } from '@/lib/db/client'

export interface PageSeo {
  meta_title?: string
  meta_description?: string
  focus_keyword?: string
  keywords?: string[]
  question_keywords?: string[]
  answer_snippet?: string
  geo_summary?: string
  key_facts?: string[]
}

export interface DbExam {
  id: string
  slug: string
  name: string
  full_name: string | null
  category: string | null
  conducting_body: string | null
  exam_date: string | null
  registration_start: string | null
  registration_end: string | null
  official_website: string | null
  description: string | null
  eligibility: string | null
  updated_at: string | null
  pattern: { mode?: string | null; duration?: string | null; marking_scheme?: string | null; sections?: { name: string; questions?: number | null; marks?: number | null }[] }
  details: {
    important_dates?: { event: string; date: string }[]
    syllabus?: string | null
    how_to_apply?: string | null
    colleges_accepting?: string[]
    faqs?: { q: string; a: string }[]
    seo?: PageSeo
    source?: { url?: string }
  }
}

const obj = (v: unknown): Record<string, unknown> => {
  if (!v) return {}
  if (typeof v === 'string') { try { const p = JSON.parse(v); return p && typeof p === 'object' ? p : {} } catch { return {} } }
  return typeof v === 'object' ? (v as Record<string, unknown>) : {}
}

/** A published exam from the database, or null. Never throws. */
export const getDbExam = cache(async (slug: string): Promise<DbExam | null> => {
  try {
    const { data } = await createAdminClient().from('exams').select('*').eq('slug', slug).eq('status', 'published').maybeSingle()
    if (!data) return null
    const r = data as Record<string, unknown>
    const details = obj(r.details) as DbExam['details']
    if (!Array.isArray(details.faqs)) details.faqs = []
    return { ...(r as unknown as DbExam), pattern: obj(r.exam_pattern) as DbExam['pattern'], details }
  } catch {
    return null
  }
})

/** Published database exams for listings and the sitemap. */
export async function getDbExamList(): Promise<{ slug: string; name: string; full_name: string | null; category: string | null; exam_date: string | null; updated_at: string | null }[]> {
  try {
    const { data } = await createAdminClient().from('exams').select('slug, name, full_name, category, exam_date, updated_at').eq('status', 'published').order('name').range(0, 1999)
    return (data ?? []) as never
  } catch {
    return []
  }
}

/** SEO fields saved in a row's `details.seo` (bulk import or import-from-link). */
export const getSeoOverride = cache(async (table: 'colleges' | 'course_pages', slug: string): Promise<PageSeo | null> => {
  try {
    const { data } = await createAdminClient().from(table).select('details').eq('slug', slug).eq('status', 'published').maybeSingle()
    const seo = obj(obj((data as { details?: unknown } | null)?.details).seo) as PageSeo
    return seo.meta_title || seo.meta_description ? seo : null
  } catch {
    return null
  }
})
