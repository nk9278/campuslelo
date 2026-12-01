import Link from 'next/link'
import OnlineUniversityForm from '@/components/admin/OnlineUniversityForm'
import { createOnlineUniversityAction } from '../actions'

export default function NewOnlineUniversityPage() {
  return (
    <div className="max-w-4xl">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/admin/online-universities" className="text-gray-400 hover:text-gray-600 text-lg">←</Link>
        <h1 className="text-2xl font-extrabold text-gray-900">New Online University</h1>
      </div>
      <p className="text-sm text-gray-500 mb-6">Save the university first. Its programs and fees are added on the next screen.</p>
      <OnlineUniversityForm action={createOnlineUniversityAction} />
    </div>
  )
}
