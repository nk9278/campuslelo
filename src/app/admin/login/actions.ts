'use server'
import { redirect } from 'next/navigation'
import { headers } from 'next/headers'
import { createClient } from '@/lib/db/server'
import { rateLimit } from '@/lib/ratelimit'
import { logActivity } from "@/lib/activity"

export async function loginAction(formData: FormData) {
  const email = ((formData.get('email') as string) || '').trim().toLowerCase()
  const password = (formData.get('password') as string) || ''

  if (!email || !password) {
    redirect('/admin/login?error=Please+enter+email+and+password')
  }

  // Slow down password guessing: 10 tries per email and IP every 15 minutes
  const h = await headers()
  const ip = h.get('x-forwarded-for')?.split(',')[0]?.trim() || h.get('x-real-ip') || 'unknown'
  if (!rateLimit(`login:${email}:${ip}`, 10, 15 * 60_000).allowed) {
    redirect('/admin/login?error=' + encodeURIComponent('Too many attempts. Try again in 15 minutes.'))
  }

  const db = await createClient()
  const { error } = await db.auth.signInWithPassword({ email, password })

  if (error) {
    await logActivity({ action: 'login.failed', actorEmail: 'System', target: email })
    redirect('/admin/login?error=' + encodeURIComponent(error.message))
  }

  await logActivity({ action: 'login.success', actorEmail: email })
  redirect('/admin')
}
