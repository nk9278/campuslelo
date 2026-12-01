'use server'
import { revalidatePath } from 'next/cache'
import { createAdminClient } from '@/lib/db/client'
import { requireAdmin } from '@/lib/server-auth'

const bust = () => { revalidatePath('/admin/testimonials'); revalidatePath('/') }

export async function setTestimonialStatusAction(id: string, status: 'published' | 'rejected' | 'pending') {
  await requireAdmin()
  const { error } = await createAdminClient().from('testimonials').update({ status }).eq('id', id)
  if (error) throw new Error(error.message)
  bust()
}

export async function deleteTestimonialAction(id: string) {
  await requireAdmin()
  const { error } = await createAdminClient().from('testimonials').delete().eq('id', id)
  if (error) throw new Error(error.message)
  bust()
}

/** Add a testimonial received elsewhere (counselling call, WhatsApp, Google review) with the person's consent */
export async function addTestimonialAction(f: FormData) {
  await requireAdmin()
  const get = (k: string) => ((f.get(k) as string) || '').trim() || null
  if (!get('name') || !get('quote')) throw new Error('Name and quote are required')
  if (f.get('consent') !== 'on') throw new Error('Only add a testimonial when the person agreed to it being shown')
  const { error } = await createAdminClient().from('testimonials').insert({
    name: get('name'), role: get('role'), city: get('city'), college: get('college'), quote: get('quote'),
    rating: Number(get('rating')) || null, source: get('source') ?? 'counselling call', consent: true,
    status: 'published', sort_order: Number(get('sort_order')) || 100,
  })
  if (error) throw new Error(error.message)
  bust()
}
