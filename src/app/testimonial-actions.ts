'use server'
import { createAdminClient } from '@/lib/db/client'

export interface TestimonialState { ok: boolean; message: string }

/** Public submission from the homepage. Saved as 'pending'; an admin publishes it. */
export async function submitTestimonialAction(_prev: TestimonialState | null, f: FormData): Promise<TestimonialState> {
  const get = (k: string) => ((f.get(k) as string) || '').trim()
  if (get('website')) return { ok: true, message: 'Thank you!' } // honeypot: bots fill hidden fields
  const name = get('name').slice(0, 80)
  const quote = get('quote').slice(0, 600)
  const rating = Math.min(5, Math.max(1, parseInt(get('rating')) || 5))
  if (name.length < 2 || quote.length < 20) return { ok: false, message: 'Please add your name and at least a sentence about your experience.' }
  if (f.get('consent') !== 'on') return { ok: false, message: 'Please tick the box so we may show your name and words on the site.' }
  try {
    const { error } = await createAdminClient().from('testimonials').insert({
      name, quote, rating, role: get('role').slice(0, 80) || null, city: get('city').slice(0, 60) || null,
      college: get('college').slice(0, 120) || null, source: 'website', consent: true, status: 'pending',
    })
    if (error) throw error
    return { ok: true, message: 'Thank you! Your story will appear once our team has checked it.' }
  } catch {
    return { ok: false, message: 'Sorry, we could not save that right now. Please try again later.' }
  }
}
