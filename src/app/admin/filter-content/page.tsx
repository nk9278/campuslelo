import Link from 'next/link'
import { createAdminClient } from '@/lib/db/client'
import { deleteFilterContentAction } from './actions'
import DeleteButton from '@/components/admin/DeleteButton'

export const revalidate = 0

type Row = { id: string; filter_key: string; h1: string | null; status: string; updated_by: string | null }

export default async function AdminFilterContentPage() {
  let rows: Row[] = []
  let tableMissing = false
  try {
    const { data, error } = await createAdminClient().from('filter_content').select('id,filter_key,h1,status,updated_by').order('filter_key')
    if (error) tableMissing = true
    else rows = (data ?? []) as Row[]
  } catch {
    tableMissing = true
  }

  return (
    <div>
      <div className="flex justify-between items-start mb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">Filter Content</h1>
          <p className="text-gray-500 text-sm mt-1 max-w-2xl">
            Text shown on /colleges when a visitor selects a filter combination (e.g. Engineering + Government + Pune).
            Combinations without a row use broader content, then auto-generated text, so every filter always has copy.
          </p>
        </div>
        <Link href="/admin/filter-content/new" className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700">+ New</Link>
      </div>

      {tableMissing && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 text-sm text-amber-800 mb-6">
          The <code>filter_content</code> table doesn&apos;t exist yet. Import <code>database/mysql/campuslelo.sql</code> into the MySQL database, then reload.
        </div>
      )}

      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>{['Filter combination', 'Heading', 'Status', 'By', ''].map(h => <th key={h} className="px-4 py-2.5 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">{h}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {rows.length === 0 && <tr><td colSpan={5} className="px-4 py-10 text-center text-gray-400">No custom content yet. Auto-generated text is used everywhere.</td></tr>}
            {rows.map(r => (
              <tr key={r.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-mono text-xs text-gray-700">{r.filter_key}</td>
                <td className="px-4 py-3 text-gray-900">{r.h1 ?? '—'}</td>
                <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded-full text-xs font-medium ${r.status === 'published' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>{r.status}</span></td>
                <td className="px-4 py-3 text-gray-500 text-xs">{r.updated_by ?? '—'}</td>
                <td className="px-4 py-3">
                  <div className="flex gap-2 justify-end">
                    <Link href={`/admin/filter-content/${r.id}`} className="px-2.5 py-1 text-xs bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200">Edit</Link>
                    <DeleteButton action={deleteFilterContentAction.bind(null, r.id)} />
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
