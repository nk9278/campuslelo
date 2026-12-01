import Link from 'next/link'
import { notFound } from 'next/navigation'
import { createAdminClient } from '@/lib/db/client'
import CutoffForm from '@/components/admin/CutoffForm'
import { updateCutoffAction } from '../actions'

export const revalidate = 0

export default async function EditCutoffPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const { data: row } = await createAdminClient().from('cutoffs').select('*').eq('id', id).single()
  if (!row) notFound()
  return (
    <div className="max-w-3xl">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/admin/cutoffs" className="text-gray-400 hover:text-gray-600 text-lg">←</Link>
        <h1 className="text-2xl font-extrabold text-gray-900">Edit Cutoff</h1>
      </div>
      <CutoffForm action={updateCutoffAction.bind(null, id)} row={row} />
    </div>
  )
}
