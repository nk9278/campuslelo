'use server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createAdminClient } from '@/lib/db/client'
import { requireAdmin } from '@/lib/server-auth'
import { courses as staticCourses } from '@/data/courses'

const str = (f: FormData, k: string): string | null => ((f.get(k) as string) || '').trim() || null
const num = (f: FormData, k: string): number => parseInt(f.get(k) as string) || 0
function list(f: FormData, k: string): string[] | null {
  const raw = (f.get(k) as string) || ''
  const items = raw.split(/[\n,]/).map((s) => s.trim()).filter(Boolean)
  return items.length ? items : null
}

const DETAIL_KEYS = [
  'info_content', 'fees_content', 'syllabus_content', 'admission_content', 'scope_content',
  'colleges_content', 'specializations', 'highlights_table', 'latest_updates', 'faqs',
  'updated_on', 'updated_by', 'reviewed_by',
] as const

function parseForm(f: FormData) {
  const details: Record<string, string | null> = {}
  for (const k of DETAIL_KEYS) details[k] = str(f, k)
  return {
    slug: (f.get('slug') as string).trim(),
    name: (f.get('name') as string).trim(),
    full_name: (f.get('full_name') as string).trim(),
    level: str(f, 'level'),
    stream: str(f, 'stream'),
    duration: str(f, 'duration'),
    description: str(f, 'description'),
    eligibility: str(f, 'eligibility'),
    entrance_exams: list(f, 'entrance_exams'),
    avg_fees_min: num(f, 'avg_fees_min'),
    avg_fees_max: num(f, 'avg_fees_max'),
    avg_salary: num(f, 'avg_salary'),
    top_colleges: list(f, 'top_colleges'),
    career_options: list(f, 'career_options'),
    skills: list(f, 'skills'),
    subjects: list(f, 'subjects'),
    status: str(f, 'status') ?? 'draft',
    details,
    updated_at: new Date().toISOString(),
  }
}

function bust(slug?: string) {
  revalidatePath('/admin/course-pages')
  revalidatePath('/courses')
  if (slug) revalidatePath(`/courses/${slug}`)
}

export async function createCoursePageAction(formData: FormData) {
  await requireAdmin()
  const data = parseForm(formData)
  if (!data.name || !data.slug || !data.full_name) throw new Error('Name, full name and slug are required')
  const { error } = await createAdminClient().from('course_pages').insert(data)
  if (error) throw new Error(error.message)
  bust(data.slug)
  redirect('/admin/course-pages')
}

export async function updateCoursePageAction(id: string, formData: FormData) {
  await requireAdmin()
  const admin = createAdminClient()
  const data = parseForm(formData)
  // Merge with stored details so keys this form doesn't edit are never lost
  const { data: existing } = await admin.from('course_pages').select('details').eq('id', id).single()
  const old = ((existing as { details?: Record<string, unknown> } | null)?.details ?? {}) as Record<string, unknown>
  const { error } = await admin.from('course_pages').update({ ...data, details: { ...old, ...data.details } }).eq('id', id)
  if (error) throw new Error(error.message)
  bust(data.slug)
  redirect(`/admin/course-pages/${id}`)
}

export async function deleteCoursePageAction(id: string) {
  await requireAdmin()
  const { error } = await createAdminClient().from('course_pages').delete().eq('id', id)
  if (error) throw new Error(error.message)
  bust()
}

/** Copy the static courses into the database (status: draft) so they can be edited. Existing rows are left untouched. */
export async function syncStaticCoursesAction(): Promise<{ added: number; skipped: number; errors: string[] }> {
  await requireAdmin()
  const admin = createAdminClient()
  const { data: have } = await admin.from('course_pages').select('slug')
  const existing = new Set((have ?? []).map((r: { slug: string }) => r.slug))
  let added = 0
  let skipped = 0
  const errors: string[] = []
  for (const c of staticCourses) {
    if (existing.has(c.slug)) { skipped++; continue }
    const { error } = await admin.from('course_pages').insert({
      slug: c.slug, name: c.name, full_name: c.fullName, level: c.level, stream: c.stream,
      duration: c.duration, description: c.description, eligibility: c.eligibility,
      entrance_exams: c.entranceExams, avg_fees_min: c.avgFees.min, avg_fees_max: c.avgFees.max,
      avg_salary: c.avgSalary, top_colleges: c.topColleges, career_options: c.careerOptions,
      skills: c.skills, subjects: c.subjects, status: 'draft', details: {},
    })
    if (error) errors.push(`${c.slug}: ${error.message}`)
    else added++
  }
  bust()
  return { added, skipped, errors }
}
