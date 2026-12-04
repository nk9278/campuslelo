'use server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createAdminClient } from '@/lib/db/client'
import { requireAdmin } from '@/lib/server-auth'
import { notifySearchEngines } from "@/lib/indexnow"

const str = (f: FormData, k: string): string | null => ((f.get(k) as string) || '').trim() || null
const num = (f: FormData, k: string): number | null => {
  const v = str(f, k)
  if (!v) return null
  const n = Number(v.replace(/[₹,\s]/g, ''))
  return Number.isFinite(n) ? Math.round(n) : null
}
/** Comma- or newline-separated list */
const list = (f: FormData, k: string): string[] => (str(f, k) ?? '').split(/[\n,]/).map((s) => s.trim()).filter(Boolean)
/** Newline-only list (items may contain commas) */
const lines = (f: FormData, k: string): string[] => (str(f, k) ?? '').split('\n').map((s) => s.trim()).filter(Boolean)
const slugify = (s: string) => s.toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

/** "Question | Answer" per line → [{ q, a }] */
function parseFaqs(raw: string | null) {
  return (raw ?? '').split('\n').map((l) => l.split('|').map((x) => x.trim())).filter((p) => p[0] && p[1]).map(([q, ...a]) => ({ q, a: a.join(' | ') }))
}

function universityRow(f: FormData) {
  const name = str(f, 'name') ?? ''
  return {
    name,
    slug: str(f, 'slug') ? slugify(str(f, 'slug')!) : slugify(name),
    short_name: str(f, 'short_name'),
    logo_url: str(f, 'logo_url'),
    city: str(f, 'city'),
    state: str(f, 'state'),
    established: num(f, 'established'),
    naac_grade: str(f, 'naac_grade'),
    nirf_rank: num(f, 'nirf_rank'),
    approvals: list(f, 'approvals'),
    website_url: str(f, 'website_url'),
    brochure_url: str(f, 'brochure_url'),
    college_slug: str(f, 'college_slug'),
    tagline: str(f, 'tagline'),
    about: str(f, 'about'),
    highlights: lines(f, 'highlights'),
    admission_process: str(f, 'admission_process'),
    exam_pattern: str(f, 'exam_pattern'),
    lms_details: str(f, 'lms_details'),
    placement_support: str(f, 'placement_support'),
    placement_partners: list(f, 'placement_partners'),
    emi_available: f.get('emi_available') === 'on',
    emi_details: str(f, 'emi_details'),
    sample_certificate_url: str(f, 'sample_certificate_url'),
    exam_mode: str(f, 'exam_mode'),
    faqs: parseFaqs(str(f, 'faqs')),
    source_url: str(f, 'source_url'),
    verified_on: str(f, 'verified_on'),
    status: str(f, 'status') === 'published' ? 'published' : 'draft',
    sort_order: num(f, 'sort_order') ?? 100,
    updated_at: new Date().toISOString(),
  }
}

function programRow(f: FormData) {
  const name = str(f, 'name') ?? ''
  return {
    name,
    slug: str(f, 'slug') ? slugify(str(f, 'slug')!) : slugify(name),
    program_type: str(f, 'program_type'),
    level: str(f, 'level') ?? 'PG',
    duration: str(f, 'duration'),
    total_fees: num(f, 'total_fees'),
    fee_per_semester: num(f, 'fee_per_semester'),
    emi_from: num(f, 'emi_from'),
    eligibility: str(f, 'eligibility'),
    specializations: list(f, 'specializations'),
    about: str(f, 'about'),
    syllabus: str(f, 'syllabus'),
    career_scope: str(f, 'career_scope'),
    status: str(f, 'status') === 'draft' ? 'draft' : 'published',
    sort_order: num(f, 'sort_order') ?? 100,
    updated_at: new Date().toISOString(),
  }
}

function bust(slug?: string | null) {
  if (slug) notifySearchEngines([`/online-universities/${slug}`, '/online-universities'])
  revalidatePath('/admin/online-universities')
  revalidatePath('/online-universities')
  revalidatePath('/online-degrees', 'layout')
  if (slug) revalidatePath(`/online-universities/${slug}`, 'layout')
}

export async function createOnlineUniversityAction(formData: FormData) {
  await requireAdmin()
  const row = universityRow(formData)
  if (!row.name || !row.slug) throw new Error('Name is required')
  const { data, error } = await createAdminClient().from('online_universities').insert(row).select('id').single()
  if (error) throw new Error(error.message)
  bust(row.slug)
  redirect(`/admin/online-universities/${(data as { id: string }).id}`)
}

export async function updateOnlineUniversityAction(id: string, formData: FormData) {
  await requireAdmin()
  const row = universityRow(formData)
  if (!row.name || !row.slug) throw new Error('Name is required')
  const { error } = await createAdminClient().from('online_universities').update(row).eq('id', id)
  if (error) throw new Error(error.message)
  bust(row.slug)
  redirect(`/admin/online-universities/${id}?saved=1`)
}

export async function deleteOnlineUniversityAction(id: string) {
  await requireAdmin()
  const { error } = await createAdminClient().from('online_universities').delete().eq('id', id)
  if (error) throw new Error(error.message)
  bust()
}

export async function createOnlineProgramAction(universityId: string, formData: FormData) {
  await requireAdmin()
  const row = programRow(formData)
  if (!row.name || !row.slug) throw new Error('Program name is required')
  const admin = createAdminClient()
  const { error } = await admin.from('online_programs').insert({ ...row, university_id: universityId })
  if (error) throw new Error(error.message)
  const { data: u } = await admin.from('online_universities').select('slug').eq('id', universityId).single()
  bust((u as { slug?: string } | null)?.slug)
  redirect(`/admin/online-universities/${universityId}#programs`)
}

export async function updateOnlineProgramAction(universityId: string, programId: string, formData: FormData) {
  await requireAdmin()
  const row = programRow(formData)
  if (!row.name || !row.slug) throw new Error('Program name is required')
  const admin = createAdminClient()
  const { error } = await admin.from('online_programs').update(row).eq('id', programId)
  if (error) throw new Error(error.message)
  const { data: u } = await admin.from('online_universities').select('slug').eq('id', universityId).single()
  bust((u as { slug?: string } | null)?.slug)
  redirect(`/admin/online-universities/${universityId}#programs`)
}

export async function deleteOnlineProgramAction(programId: string) {
  await requireAdmin()
  const { error } = await createAdminClient().from('online_programs').delete().eq('id', programId)
  if (error) throw new Error(error.message)
  bust()
}
