import Link from 'next/link'
import { notFound } from 'next/navigation'
import { createAdminClient } from '@/lib/db/client'
import OnlineProgramForm from '@/components/admin/OnlineProgramForm'
import { createOnlineProgramAction } from '../../../actions'

export const revalidate = 0

export default async function NewOnlineProgramPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const { data: u } = await createAdminClient().from('online_universities').select('name').eq('id', id).single()
  if (!u) notFound()
  return (
    <div className="max-w-4xl">
      <div className="flex items-center gap-3 mb-6">
        <Link href={`/admin/online-universities/${id}#programs`} className="text-gray-400 hover:text-gray-600 text-lg">←</Link>
        <h1 className="text-2xl font-extrabold text-gray-900">New program: {(u as { name: string }).name}</h1>
      </div>
      <OnlineProgramForm action={createOnlineProgramAction.bind(null, id)} />
    </div>
  )
}
