import Link from 'next/link'
import { createAdminClient } from '@/lib/db/client'
import { deleteCoursePageAction, syncStaticCoursesAction } from './actions'
import DeleteButton from '@/components/admin/DeleteButton'
import SyncButton from '@/components/admin/SyncButton'

export const revalidate = 0

type Row = { id: string; slug: string; name: string; full_name: string; level: string | null; stream: string | null; status: string }

export default async function AdminCoursePagesPage() {
  let rows: Row[] = []
  let tableMissing = false
  try {
    const { data, error } = await createAdminClient().from('course_pages').select('id,slug,name,full_name,level,stream,status').order('full_name')
    if (error) tableMissing = true
    else rows = (data ?? []) as Row[]
  } catch {
    tableMissing = true
  }

  return (
    <div>
      <div className="flex justify-between items-start mb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">Course Pages</h1>
          <p className="text-gray-500 text-sm mt-1">
            Long-form pages at /courses/&lt;slug&gt;. Published rows override the built-in static course of the same slug.
            Per-college course rows are under <Link href="/admin/courses" className="text-blue-600 hover:underline">Courses</Link>.
          </p>
        </div>
        <div className="flex gap-2">
          {!tableMissing && (
            <SyncButton
              action={async () => {
                'use server'
                const r = await syncStaticCoursesAction()
                return { success: r.added, failed: r.errors.length, errors: r.errors }
              }}
              label="⬆ Import static courses"
              confirmMsg="Copy the built-in static courses into the database as drafts so you can edit them? Existing rows are not changed."
            />
          )}
          <Link href="/admin/course-pages/new" className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700">+ New Course Page</Link>
        </div>
      </div>

      {tableMissing && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 text-sm text-amber-800 mb-6">
          The <code>course_pages</code> table doesn&apos;t exist yet. Import <code>database/mysql/campuslelo.sql</code> into the MySQL database, then reload.
        </div>
      )}

      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>{['Course', 'Level', 'Stream', 'Status', ''].map(h => <th key={h} className="px-4 py-2.5 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">{h}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {rows.length === 0 && (
              <tr><td colSpan={5} className="px-4 py-10 text-center text-gray-400">No course pages yet.</td></tr>
            )}
            {rows.map(r => (
              <tr key={r.id} className="hover:bg-gray-50">
                <td className="px-4 py-3">
                  <div className="font-medium text-gray-900">{r.full_name}</div>
                  <div className="text-xs text-gray-400 font-mono">{r.slug}</div>
                </td>
                <td className="px-4 py-3 text-gray-600">{r.level ?? '—'}</td>
                <td className="px-4 py-3 text-gray-600">{r.stream ?? '—'}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${r.status === 'published' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>{r.status}</span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-2 justify-end">
                    <Link href={`/courses/${r.slug}`} target="_blank" className="px-2.5 py-1 text-xs text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50">View</Link>
                    <Link href={`/admin/course-pages/${r.id}`} className="px-2.5 py-1 text-xs bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200">Edit</Link>
                    <DeleteButton action={deleteCoursePageAction.bind(null, r.id)} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
