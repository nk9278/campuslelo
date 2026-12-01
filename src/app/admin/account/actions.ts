'use server'
import { redirect } from 'next/navigation'
import bcrypt from 'bcryptjs'
import { createAdminClient } from '@/lib/db/client'
import { requireAdmin } from '@/lib/server-auth'

const back = (key: 'ok' | 'error', msg: string) => redirect(`/admin/account?${key}=${encodeURIComponent(msg)}`)

/** Lets the signed-in admin or agent change their own password. */
export async function changePasswordAction(formData: FormData) {
  const me = await requireAdmin()
  const current = (formData.get('current_password') as string) || ''
  const next = (formData.get('new_password') as string) || ''
  const confirm = (formData.get('confirm_password') as string) || ''

  if (!current || !next) back('error', 'Enter your current and new password.')
  if (next.length < 10) back('error', 'The new password must be at least 10 characters.')
  if (next !== confirm) back('error', 'The new passwords do not match.')

  const db = createAdminClient()
  const { data: row, error } = await db.from('profiles').select('password_hash').eq('id', me.id).maybeSingle()
  if (error) back('error', 'Could not reach the database. Try again.')
  const hash = (row as { password_hash?: string | null } | null)?.password_hash
  if (!hash || !(await bcrypt.compare(current, hash))) back('error', 'Your current password is incorrect.')

  const { error: updateError } = await db
    .from('profiles')
    .update({ password_hash: await bcrypt.hash(next, 12) })
    .eq('id', me.id)
  if (updateError) back('error', 'Could not save the new password. Try again.')

  back('ok', 'Password changed. Use the new password next time you sign in.')
}
