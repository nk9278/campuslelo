import Link from 'next/link'
import { createAdminClient } from '@/lib/db/client'
import { approveDraftAction, rejectDraftAction, approveAllDraftsAction } from './actions'

const SHOW = 50

type Group = {
  table: 'colleges' | 'course_pages' | 'exams' | 'cutoffs'
  title: string
  count: number
  items: { id: string; label: string; sub: string; source?: string; ai?: boolean; edit?: string }[]
}

const sourceOf = (details: unknown) => {
  if (!details) return undefined
  const d = typeof details === 'string' ? (() => { try { return JSON.parse(details) } catch { return null } })() : details
  return (d as { source?: { url?: string } } | null)?.source?.url
}

/** Imported or link-drafted items that wait for review (blogs are listed in their own section). */
export async function getImportedDrafts(): Promise<Group[]> {
  const db = createAdminClient()
  const load = async (table: Group['table'], cols: string, order: string) => {
    try {
      const { data, count } = await db.from(table).select(cols, { count: 'exact' }).eq('status', 'pending').order(order, { ascending: false }).limit(SHOW)
      return { rows: (data ?? []) as Record<string, unknown>[], count: count ?? 0 }
    } catch { return { rows: [], count: 0 } }
  }
  const [colleges, courses, exams, cutoffs] = await Promise.all([
    load('colleges', 'id, name, slug, city, state, ai_generated, details, created_at', 'created_at'),
    load('course_pages', 'id, full_name, slug, level, details, created_at', 'created_at'),
    load('exams', 'id, name, slug, conducting_body, details, created_at', 'created_at'),
    load('cutoffs', 'id, exam, admission_year, college_name, program, category, round, value, value_text, measure, created_at', 'created_at'),
  ])
  return [
    { table: 'colleges', title: 'Colleges', count: colleges.count, items: colleges.rows.map((r) => ({
      id: String(r.id), label: String(r.name), sub: `/colleges/${r.slug}${r.city ? ` · ${r.city}` : ''}${r.state ? `, ${r.state}` : ''}`,
      source: sourceOf(r.details), ai: Boolean(r.ai_generated), edit: `/admin/colleges/${r.id}`,
    })) },
    { table: 'course_pages', title: 'Course pages', count: courses.count, items: courses.rows.map((r) => ({
      id: String(r.id), label: String(r.full_name), sub: `/courses/${r.slug}${r.level ? ` · ${r.level}` : ''}`,
      source: sourceOf(r.details), ai: Boolean(sourceOf(r.details)), edit: `/admin/course-pages/${r.id}`,
    })) },
    { table: 'exams', title: 'Exams', count: exams.count, items: exams.rows.map((r) => ({
      id: String(r.id), label: String(r.name), sub: `/exams/${r.slug}${r.conducting_body ? ` · ${r.conducting_body}` : ''}`,
      source: sourceOf(r.details), ai: Boolean(sourceOf(r.details)), edit: `/admin/exams/${r.id}`,
    })) },
    { table: 'cutoffs', title: 'Cutoffs', count: cutoffs.count, items: cutoffs.rows.map((r) => ({
      id: String(r.id), label: `${r.exam} ${r.admission_year} · ${r.college_name}`,
      sub: [r.program, r.category, r.round, r.value_text ?? (r.value != null ? `${r.value} ${r.measure ?? ''}` : null)].filter(Boolean).join(' · '),
      edit: `/admin/cutoffs/${r.id}`,
    })) },
  ].filter((g) => g.count > 0) as Group[]
}

export function DraftsSection({ groups, canApprove }: { groups: Group[]; canApprove: boolean }) {
  if (!groups.length) return null
  return (
    <>
      {groups.map((g) => (
        <section key={g.table} className="mb-8">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <h2 className="text-base font-bold text-gray-800">{g.title}</h2>
            <span className="rounded-full bg-orange-100 px-2 py-0.5 text-xs font-bold text-orange-700">{g.count} draft{g.count === 1 ? '' : 's'}</span>
            {canApprove && g.count > 1 && (
              <form action={approveAllDraftsAction.bind(null, g.table)} className="ml-auto">
                <button className="rounded-lg border border-green-600 px-3 py-1.5 text-xs font-semibold text-green-700 hover:bg-green-50">
                  Approve all {g.count}
                </button>
              </form>
            )}
          </div>
          <div className="space-y-2">
            {g.items.map((it) => (
              <div key={it.id} className="flex items-center justify-between gap-4 rounded-xl border border-gray-200 bg-white p-4 hover:border-gray-300">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="truncate font-semibold text-gray-900">{it.label}</span>
                    {it.ai && <span className="rounded bg-violet-100 px-1.5 py-0.5 text-[10px] font-bold uppercase text-violet-700">AI draft</span>}
                  </div>
                  <div className="mt-0.5 truncate font-mono text-xs text-gray-400">{it.sub}</div>
                  {it.source && (
                    <a href={it.source} target="_blank" rel="noopener noreferrer nofollow" className="mt-0.5 block truncate text-xs text-blue-600 hover:underline">Source: {it.source}</a>
                  )}
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {it.edit && <Link href={it.edit} className="text-xs text-blue-600 hover:underline">Check &amp; edit</Link>}
                  {canApprove && (
                    <>
                      <form action={approveDraftAction.bind(null, g.table, it.id)}>
                        <button className="rounded-lg bg-green-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-green-700">✓ Approve</button>
                      </form>
                      <form action={rejectDraftAction.bind(null, g.table, it.id)}>
                        <button className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-100">✗ Reject</button>
                      </form>
                    </>
                  )}
                </div>
              </div>
            ))}
            {g.count > g.items.length && <p className="text-xs text-gray-500">Showing the newest {g.items.length} of {g.count}.</p>}
          </div>
        </section>
      ))}
    </>
  )
}
