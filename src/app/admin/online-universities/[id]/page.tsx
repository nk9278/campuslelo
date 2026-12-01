import Link from 'next/link'
import { notFound } from 'next/navigation'
import { createAdminClient } from '@/lib/db/client'
import OnlineUniversityForm from '@/components/admin/OnlineUniversityForm'
import DeleteButton from '@/components/admin/DeleteButton'
import { updateOnlineUniversityAction, deleteOnlineProgramAction } from '../actions'

export const revalidate = 0

type Program = { id: string; name: string; slug: string; level: string | null; duration: string | null; total_fees: number | null; status: string }

export default async function EditOnlineUniversityPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }> }) {
  const { id } = await params
  const { saved } = await searchParams
  const admin = createAdminClient()
  const { data: row } = await admin.from('online_universities').select('*').eq('id', id).single()
  if (!row) notFound()
  const { data: progs } = await admin.from('online_programs').select('id,name,slug,level,duration,total_fees,status').eq('university_id', id).order('sort_order').order('name')
  const programs = (progs ?? []) as Program[]
  const u = row as { name: string; slug: string }

  return (
    <div className="max-w-4xl space-y-8">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link href="/admin/online-universities" className="text-gray-400 hover:text-gray-600 text-lg">←</Link>
          <h1 className="text-2xl font-extrabold text-gray-900">{u.name}</h1>
        </div>
        <Link href={`/online-universities/${u.slug}`} target="_blank" className="text-sm font-semibold text-blue-600 hover:underline">View page ↗</Link>
      </div>
      {saved && <div className="bg-green-50 border border-green-200 rounded-xl px-4 py-3 text-sm text-green-800">Saved.</div>}

      <section id="programs" className="bg-white border border-gray-200 rounded-xl overflow-hidden scroll-mt-20">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <div>
            <h2 className="font-bold text-gray-900">Programs & fees ({programs.length})</h2>
            <p className="text-xs text-gray-500 mt-0.5">Each program gets its own page and appears on the matching /online-degrees page.</p>
          </div>
          <Link href={`/admin/online-universities/${id}/programs/new`} className="px-3 py-1.5 bg-blue-600 text-white rounded-lg text-xs font-semibold hover:bg-blue-700">+ Add program</Link>
        </div>
        <table className="w-full text-sm">
          <thead className="bg-gray-50"><tr>{['Program', 'Level', 'Duration', 'Total fees', 'Status', ''].map(h => <th key={h} className="px-4 py-2 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">{h}</th>)}</tr></thead>
          <tbody className="divide-y divide-gray-100">
            {programs.length === 0 && <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-400">No programs yet. Add the first one.</td></tr>}
            {programs.map(p => (
              <tr key={p.id} className="hover:bg-gray-50">
                <td className="px-4 py-2.5"><p className="font-semibold text-gray-900">{p.name}</p><p className="text-xs text-gray-400 font-mono">{p.slug}</p></td>
                <td className="px-4 py-2.5">{p.level ?? '—'}</td>
                <td className="px-4 py-2.5">{p.duration ?? '—'}</td>
                <td className="px-4 py-2.5 font-semibold">{p.total_fees ? `₹${p.total_fees.toLocaleString('en-IN')}` : '—'}</td>
                <td className="px-4 py-2.5 text-xs">{p.status}</td>
                <td className="px-4 py-2.5">
                  <div className="flex gap-2 justify-end">
                    <Link href={`/admin/online-universities/${id}/programs/${p.id}`} className="px-2.5 py-1 text-xs bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200">Edit</Link>
                    <DeleteButton action={deleteOnlineProgramAction.bind(null, p.id)} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <OnlineUniversityForm action={updateOnlineUniversityAction.bind(null, id)} row={row as Record<string, unknown>} />
    </div>
  )
}
