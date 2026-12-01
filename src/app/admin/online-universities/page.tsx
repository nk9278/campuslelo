import Link from 'next/link'
import { createAdminClient } from '@/lib/db/client'
import { deleteOnlineUniversityAction } from './actions'
import DeleteButton from '@/components/admin/DeleteButton'

export const revalidate = 0

type Row = { id: string; slug: string; name: string; city: string | null; state: string | null; approvals: string[] | null; status: string; online_programs: { id: string }[] }

export default async function AdminOnlineUniversitiesPage() {
  let rows: Row[] = []
  let tableMissing = false
  try {
    const { data, error } = await createAdminClient().from('online_universities')
      .select('id,slug,name,city,state,approvals,status,online_programs(id)')
      .order('sort_order').order('name').limit(1000)
    if (error) tableMissing = true
    else rows = (data ?? []) as Row[]
  } catch { tableMissing = true }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">Online Universities</h1>
          <p className="text-gray-500 text-sm mt-1 max-w-2xl">Universities that run online degrees, with their programs and fees. Published rows appear on /online-universities, the program pages (/online-degrees/&lt;program&gt;), the compare page and the Online menu. Check fees and UGC-DEB approval on the official site and add a source.</p>
        </div>
        <Link href="/admin/online-universities/new" className="shrink-0 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700">+ New university</Link>
      </div>

      {tableMissing && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 text-sm text-amber-800">
          The online university tables don&apos;t exist yet. Import <code>database/mysql/campuslelo.sql</code> into the MySQL database, then reload. Until then the development site shows demo universities and the live site shows none.
        </div>
      )}

      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>{['University', 'Location', 'Approvals', 'Programs', 'Status', ''].map(h => <th key={h} className="px-4 py-2.5 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">{h}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {rows.length === 0 && <tr><td colSpan={6} className="px-4 py-10 text-center text-gray-400">No online universities yet.</td></tr>}
            {rows.map(r => (
              <tr key={r.id} className="hover:bg-gray-50">
                <td className="px-4 py-3"><p className="font-semibold text-gray-900">{r.name}</p><p className="text-xs text-gray-400 font-mono">{r.slug}</p></td>
                <td className="px-4 py-3 text-gray-600">{[r.city, r.state].filter(Boolean).join(', ') || '—'}</td>
                <td className="px-4 py-3 text-xs text-gray-600">{(r.approvals ?? []).join(', ') || <span className="text-amber-600">None</span>}</td>
                <td className="px-4 py-3 font-semibold">{r.online_programs?.length ?? 0}</td>
                <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${r.status === 'published' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>{r.status}</span></td>
                <td className="px-4 py-3">
                  <div className="flex gap-2 justify-end">
                    {r.status === 'published' && <Link href={`/online-universities/${r.slug}`} target="_blank" className="px-2.5 py-1 text-xs bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200">View</Link>}
                    <Link href={`/admin/online-universities/${r.id}`} className="px-2.5 py-1 text-xs bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200">Edit</Link>
                    <DeleteButton action={deleteOnlineUniversityAction.bind(null, r.id)} />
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
