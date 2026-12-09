import Link from 'next/link'
import { requireAdmin } from '@/lib/server-auth'
import { createAdminClient } from '@/lib/db/client'
import { deleteExamAction } from './actions'

export const metadata = { title: 'Exams — Admin' }
export const revalidate = 0

const BADGE: Record<string, string> = {
  published: 'bg-green-100 text-green-700',
  pending: 'bg-orange-100 text-orange-700',
  draft: 'bg-gray-100 text-gray-600',
  rejected: 'bg-red-100 text-red-700',
}

export default async function ExamsAdminPage({ searchParams }: { searchParams: Promise<{ q?: string; saved?: string }> }) {
  const profile = await requireAdmin()
  const { q = '', saved } = await searchParams
  let rows: Record<string, unknown>[] = []
  let missing = false
  try {
    let query = createAdminClient().from('exams').select('id, name, slug, conducting_body, exam_date, status, updated_at').order('updated_at', { ascending: false }).limit(500)
    if (q.trim()) query = query.ilike('name', `%${q.trim()}%`)
    const { data, error } = await query
    if (error) missing = true
    rows = (data ?? []) as Record<string, unknown>[]
  } catch { missing = true }

  return (
    <div className="max-w-5xl">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">Exams</h1>
          <p className="mt-1 text-sm text-gray-500">Exam pages added from the admin, bulk import or a link. Published ones appear at /exams/&lt;slug&gt;.</p>
        </div>
        <div className="flex gap-2">
          <Link href="/admin/import/link" className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50">Import from a link</Link>
          <Link href="/admin/exams/new" className="rounded-lg bg-[#011B40] px-3 py-2 text-sm font-semibold text-white hover:bg-[#0a2a5c]">+ Add exam</Link>
        </div>
      </div>
      {saved && <p className="mb-4 rounded-lg bg-green-50 p-3 text-sm text-green-800">Exam saved.</p>}
      {missing && <p className="mb-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">Could not read the exams table. Import database/mysql/upgrade-gallery-media-settings.sql in phpMyAdmin.</p>}
      <form className="mb-4"><input name="q" defaultValue={q} placeholder="Search exams" className="w-full max-w-sm rounded-lg border border-gray-300 px-3 py-2 text-sm" /></form>
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left text-xs uppercase text-gray-500">
            <tr><th className="p-3">Exam</th><th className="p-3">Conducted by</th><th className="p-3">Exam date</th><th className="p-3">Status</th><th className="p-3" /></tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {rows.map((r) => (
              <tr key={String(r.id)}>
                <td className="p-3"><div className="font-semibold text-gray-900">{String(r.name)}</div><div className="font-mono text-xs text-gray-400">/exams/{String(r.slug)}</div></td>
                <td className="p-3 text-gray-600">{String(r.conducting_body ?? '—')}</td>
                <td className="p-3 text-gray-600">{String(r.exam_date ?? '—')}</td>
                <td className="p-3"><span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${BADGE[String(r.status)] ?? BADGE.draft}`}>{String(r.status)}</span></td>
                <td className="p-3 text-right">
                  <div className="flex justify-end gap-3">
                    {r.status === 'published' && <a href={`/exams/${r.slug}`} target="_blank" className="text-xs text-gray-500 hover:underline">View</a>}
                    <Link href={`/admin/exams/${r.id}`} className="text-xs font-semibold text-blue-700 hover:underline">Edit</Link>
                    {profile.role === 'super_admin' && (
                      <form action={deleteExamAction.bind(null, String(r.id))}><button className="text-xs text-red-600 hover:underline">Delete</button></form>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {!rows.length && <tr><td colSpan={5} className="p-8 text-center text-gray-500">No exams yet. Add one, import a JSON file or draft one from a link.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  )
}
