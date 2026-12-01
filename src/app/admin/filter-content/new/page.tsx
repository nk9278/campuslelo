import Link from 'next/link'
import FilterContentForm from '@/components/admin/FilterContentForm'
import { createFilterContentAction } from '../actions'

export default function NewFilterContentPage() {
  return (
    <div className="max-w-3xl">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/admin/filter-content" className="text-gray-400 hover:text-gray-600 text-lg">←</Link>
        <h1 className="text-2xl font-extrabold text-gray-900">New Filter Content</h1>
      </div>
      <FilterContentForm action={createFilterContentAction} />
    </div>
  )
}
