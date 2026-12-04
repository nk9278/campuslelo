'use server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createAdminClient } from '@/lib/db/client'
import { requireAdmin } from '@/lib/server-auth'
import { KEY_ORDER, keyFromSelections } from '@/lib/filterContent'
import { courseKeyFromSelection } from '@/lib/courseFilters'
import { examKeyFromSelection } from '@/lib/examFilters'
import { schKeyFromSelection } from '@/lib/scholarshipFilters'
import { cutoffKeyFromSelection } from '@/lib/cutoffFilters'

const str = (f: FormData, k: string): string | null => ((f.get(k) as string) || '').trim() || null

function parseFaqs(raw: string | null): { q: string; a: string }[] {
  if (!raw) return []
  return raw.split(/\n?---+\n?/).map((b) => {
    const q = b.match(/^Q:\s*(.+)/m)?.[1]?.trim()
    const a = b.match(/^A:\s*([\s\S]+)/m)?.[1]?.trim()
    return q && a ? { q, a } : null
  }).filter((x): x is { q: string; a: string } => x !== null)
}

function parse(f: FormData) {
  const sel: Partial<Record<(typeof KEY_ORDER)[number], string>> = {}
  for (const k of KEY_ORDER) {
    const v = k === 'hostel' ? (f.get('hostel') === 'on' ? 'yes' : '') : ((f.get(k) as string) || '')
    if (v.trim()) sel[k] = v
  }
  return {
    filter_key: f.get('listing') === 'cutoffs'
      ? cutoffKeyFromSelection({ exam: (f.get('co_exam') as string) || '', category: (f.get('co_category') as string) || '', year: (f.get('co_year') as string) || '', state: (f.get('co_state') as string) || '', stream: (f.get('co_stream') as string) || '' })
      : f.get('listing') === 'scholarships'
      ? schKeyFromSelection({ provider: (f.get('s_provider') as string) || '', stream: (f.get('s_stream') as string) || '' })
      : f.get('listing') === 'exams'
      ? examKeyFromSelection({ level: (f.get('e_level') as string) || '', stream: (f.get('e_stream') as string) || '' })
      : f.get('listing') === 'courses'
      ? courseKeyFromSelection({ stream: (f.get('c_stream') as string) || '', level: (f.get('c_level') as string) || '', exam: (f.get('c_exam') as string) || '' })
      : keyFromSelections(sel),
    h1: str(f, 'h1'),
    meta_title: str(f, 'meta_title'),
    meta_description: str(f, 'meta_description'),
    intro: str(f, 'intro'),
    body: str(f, 'body'),
    faqs: parseFaqs(str(f, 'faqs')),
    updated_by: str(f, 'updated_by'),
    status: str(f, 'status') ?? 'published',
    updated_at: new Date().toISOString(),
  }
}

function bust() {
  revalidatePath('/admin/filter-content')
  revalidatePath('/api/filter-content')
  revalidatePath('/colleges')
}

export async function createFilterContentAction(formData: FormData) {
  await requireAdmin()
  const { error } = await createAdminClient().from('filter_content').insert(parse(formData))
  if (error) throw new Error(error.code === '23505' ? 'Content for this filter combination already exists. Edit it instead.' : error.message)
  bust()
  redirect('/admin/filter-content')
}

export async function updateFilterContentAction(id: string, formData: FormData) {
  await requireAdmin()
  const { error } = await createAdminClient().from('filter_content').update(parse(formData)).eq('id', id)
  if (error) throw new Error(error.message)
  bust()
  redirect(`/admin/filter-content/${id}`)
}

export async function deleteFilterContentAction(id: string) {
  await requireAdmin()
  const { error } = await createAdminClient().from('filter_content').delete().eq('id', id)
  if (error) throw new Error(error.message)
  bust()
}
