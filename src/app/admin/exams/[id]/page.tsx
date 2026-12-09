import Link from 'next/link'
import { notFound } from 'next/navigation'
import { requireAdmin } from '@/lib/server-auth'
import { createAdminClient } from '@/lib/db/client'
import ExamForm from './ExamForm'

export const revalidate = 0

const asJson = (v: unknown) => {
  if (v === null || v === undefined || v === '') return ''
  try { return JSON.stringify(typeof v === 'string' ? JSON.parse(v) : v, null, 2) } catch { return String(v) }
}

export default async function EditExamPage({ params }: { params: Promise<{ id: string }> }) {
  const profile = await requireAdmin()
  const { id } = await params
  let exam: Record<string, unknown> = { status: 'pending' }
  if (id !== 'new') {
    const { data } = await createAdminClient().from('exams').select('*').eq('id', id).maybeSingle()
    if (!data) notFound()
    exam = data as Record<string, unknown>
  }
  const details = asJson(exam.details)
  const source = (() => { try { return (JSON.parse(details || '{}') as { source?: { url?: string } }).source?.url } catch { return undefined } })()
  return (
    <div className="max-w-4xl">
      <Link href="/admin/exams" className="text-sm text-gray-500 hover:underline">← Exams</Link>
      <h1 className="mt-2 text-2xl font-extrabold text-gray-900">{id === 'new' ? 'Add exam' : `Edit ${exam.name}`}</h1>
      {source && <p className="mt-1 text-sm text-gray-500">Drafted from <a href={source} target="_blank" rel="noopener noreferrer nofollow" className="text-blue-700 hover:underline">{source}</a>. Check dates and numbers against it before publishing.</p>}
      <ExamForm
        id={id === 'new' ? null : id}
        isSuperAdmin={profile.role === 'super_admin'}
        exam={{
          name: String(exam.name ?? ''), slug: String(exam.slug ?? ''), full_name: String(exam.full_name ?? ''),
          category: String(exam.category ?? ''), conducting_body: String(exam.conducting_body ?? ''),
          exam_date: String(exam.exam_date ?? ''), registration_start: String(exam.registration_start ?? ''), registration_end: String(exam.registration_end ?? ''),
          official_website: String(exam.official_website ?? ''), description: String(exam.description ?? ''), eligibility: String(exam.eligibility ?? ''),
          status: String(exam.status ?? 'pending'), exam_pattern: asJson(exam.exam_pattern), details,
        }}
      />
    </div>
  )
}
