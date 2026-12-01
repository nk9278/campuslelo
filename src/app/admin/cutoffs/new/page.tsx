import Link from 'next/link'
import CutoffForm from '@/components/admin/CutoffForm'
import { createCutoffAction } from '../actions'

export default function NewCutoffPage() {
  return (
    <div className="max-w-3xl">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/admin/cutoffs" className="text-gray-400 hover:text-gray-600 text-lg">←</Link>
        <h1 className="text-2xl font-extrabold text-gray-900">New Cutoff</h1>
      </div>
      <CutoffForm action={createCutoffAction} />
    </div>
  )
}
