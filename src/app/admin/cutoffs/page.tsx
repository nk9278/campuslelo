import Link from 'next/link'
import { createAdminClient } from '@/lib/db/client'
import { deleteCutoffAction } from './actions'
import DeleteButton from '@/components/admin/DeleteButton'
import CutoffCsvImport from '@/components/admin/CutoffCsvImport'

export const revalidate = 0

type Row = { id: string; exam: string; admission_year: number; college_name: string; category: string; kind: string; value: number | null; value_text: string | null; source_url: string | null; status: string }

export default async function AdminCutoffsPage() {
  let rows: Row[] = []
  let tableMissing = false
  try {
    const { data, error } = await createAdminClient().from('cutoffs')
      .select('id,exam,admission_year,college_name,category,kind,value,value_text,source_url,status')
      .order('admission_year', { ascending: false }).order('exam').limit(1000)
    if (error) tableMissing = true
    else rows = (data ?? []) as Row[]
  } catch { tableMissing = true }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">Cutoffs</h1>
          <p className="text-gray-500 text-sm mt-1 max-w-2xl">Cutoffs for any exam and college in India. They appear on /cutoffs, the exam pages (/cutoffs/&lt;exam&gt;) and the cutoff finder. A database row replaces a built-in figure for the same exam, year, college, category and type. Add a source for every figure.</p>
        </div>
        <Link href="/admin/cutoffs/new" className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700">+ New cutoff</Link>
      </div>

      {tableMissing && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 text-sm text-amber-800">
          The <code>cutoffs</code> table doesn&apos;t exist yet. Import <code>database/mysql/campuslelo.sql</code> into the MySQL database, then reload. Until then the site shows only the built-in figures.
        </div>
      )}

      {!tableMissing && <CutoffCsvImport />}

      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>{['Exam', 'Year', 'College', 'Category', 'Type', 'Value', 'Source', ''].map(h => <th key={h} className="px-4 py-2.5 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">{h}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {rows.length === 0 && <tr><td colSpan={8} className="px-4 py-10 text-center text-gray-400">No cutoffs in the database yet. The site is using the built-in figures.</td></tr>}
            {rows.map(r => (
              <tr key={r.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-mono text-xs">{r.exam}</td>
                <td className="px-4 py-3">{r.admission_year}</td>
                <td className="px-4 py-3 text-gray-900">{r.college_name}{r.status !== 'published' && <span className="ml-2 text-xs text-gray-400">({r.status})</span>}</td>
                <td className="px-4 py-3">{r.category}</td>
                <td className="px-4 py-3 text-xs">{r.kind}</td>
                <td className="px-4 py-3 font-semibold">{r.value ?? r.value_text ?? '—'}</td>
                <td className="px-4 py-3 text-xs">{r.source_url ? <a href={r.source_url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Link</a> : <span className="text-amber-600">None</span>}</td>
                <td className="px-4 py-3">
                  <div className="flex gap-2 justify-end">
                    <Link href={`/admin/cutoffs/${r.id}`} className="px-2.5 py-1 text-xs bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200">Edit</Link>
                    <DeleteButton action={deleteCutoffAction.bind(null, r.id)} />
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
