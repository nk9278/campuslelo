'use server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { requireAdmin, requireSuperAdmin } from '@/lib/server-auth'
import { createAdminClient } from '@/lib/db/client'
import { logActivity } from '@/lib/activity'
import { cleanRow, slugify } from '@/lib/contentImport'

const STATUSES = ['draft', 'pending', 'published', 'rejected']

function parseJson(raw: FormDataEntryValue | null, field: string): object | null {
  const s = String(raw ?? '').trim()
  if (!s) return null
  try {
    const v = JSON.parse(s)
    if (v && typeof v === 'object') return v
  } catch { /* fall through */ }
  throw new Error(`"${field}" is not valid JSON`)
}

export async function saveExamAction(id: string | null, _prev: { error?: string } | null, formData: FormData): Promise<{ error?: string }> {
  const profile = await requireAdmin()
  const name = String(formData.get('name') ?? '').trim()
  if (!name) return { error: 'Name is required' }
  let row: Record<string, unknown>
  try {
    row = cleanRow('exams', {
      name,
      slug: slugify(String(formData.get('slug') || name)),
      full_name: formData.get('full_name'), category: formData.get('category'), conducting_body: formData.get('conducting_body'),
      exam_date: formData.get('exam_date'), registration_start: formData.get('registration_start'), registration_end: formData.get('registration_end'),
      official_website: formData.get('official_website'), description: formData.get('description'), eligibility: formData.get('eligibility'),
      exam_pattern: parseJson(formData.get('exam_pattern'), 'Exam pattern'),
      details: parseJson(formData.get('details'), 'Details'),
    })
  } catch (e) {
    return { error: e instanceof Error ? e.message : String(e) }
  }
  for (const k of Object.keys(row)) if (row[k] === '') row[k] = null
  const wanted = String(formData.get('status') ?? 'pending')
  // Agents' changes always wait for review
  row.status = profile.role === 'super_admin' && STATUSES.includes(wanted) ? wanted : 'pending'

  const db = createAdminClient()
  const { data: clash } = await db.from('exams').select('id').eq('slug', row.slug).maybeSingle()
  if (clash && (clash as { id: string }).id !== id) return { error: `Another exam already uses the slug "${row.slug}"` }

  const { error } = id
    ? await db.from('exams').update(row).eq('id', id)
    : await db.from('exams').insert(row)
  if (error) return { error: error.message }
  await logActivity({ action: 'exam.update', target: name, details: id ? 'edited' : 'created' })
  revalidatePath('/admin/exams')
  revalidatePath('/admin/approvals')
  revalidatePath('/exams')
  revalidatePath(`/exams/${row.slug}`)
  redirect('/admin/exams?saved=1')
}

export async function deleteExamAction(id: string) {
  await requireSuperAdmin()
  const db = createAdminClient()
  const { data } = await db.from('exams').select('name, slug').eq('id', id).maybeSingle()
  await db.from('exams').delete().eq('id', id)
  await logActivity({ action: 'exam.delete', target: (data as { name?: string } | null)?.name ?? id })
  revalidatePath('/admin/exams')
  revalidatePath('/exams')
}
