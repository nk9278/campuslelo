import Link from 'next/link'
import { notFound } from 'next/navigation'
import { createAdminClient } from '@/lib/db/client'
import FilterContentForm from '@/components/admin/FilterContentForm'
import { updateFilterContentAction } from '../actions'

export const revalidate = 0

export default async function EditFilterContentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const { data: row } = await createAdminClient().from('filter_content').select('*').eq('id', id).single()
  if (!row) notFound()
  return (
    <div className="max-w-3xl">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/admin/filter-content" className="text-gray-400 hover:text-gray-600 text-lg">←</Link>
        <h1 className="text-2xl font-extrabold text-gray-900">Edit Filter Content</h1>
      </div>
      <FilterContentForm action={updateFilterContentAction.bind(null, id)} row={row} />
    </div>
  )
}
