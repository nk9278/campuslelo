import Link from 'next/link'
import { notFound } from 'next/navigation'
import { createAdminClient } from '@/lib/db/client'
import OnlineProgramForm from '@/components/admin/OnlineProgramForm'
import { updateOnlineProgramAction } from '../../../actions'

export const revalidate = 0

export default async function EditOnlineProgramPage({ params }: { params: Promise<{ id: string; pid: string }> }) {
  const { id, pid } = await params
  const admin = createAdminClient()
  const [{ data: u }, { data: row }] = await Promise.all([
    admin.from('online_universities').select('name').eq('id', id).single(),
    admin.from('online_programs').select('*').eq('id', pid).single(),
  ])
  if (!u || !row) notFound()
  return (
    <div className="max-w-4xl">
      <div className="flex items-center gap-3 mb-6">
        <Link href={`/admin/online-universities/${id}#programs`} className="text-gray-400 hover:text-gray-600 text-lg">←</Link>
        <h1 className="text-2xl font-extrabold text-gray-900">Edit program: {(u as { name: string }).name}</h1>
      </div>
      <OnlineProgramForm action={updateOnlineProgramAction.bind(null, id, pid)} row={row as Record<string, unknown>} />
    </div>
  )
}
