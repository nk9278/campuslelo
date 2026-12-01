'use server'
import { revalidatePath } from 'next/cache'
import { createAdminClient } from '@/lib/db/client'
import { requireSuperAdmin } from '@/lib/server-auth'
import { isLeadStatus } from '@/lib/leadMeta'

export async function setLeadStatusAction(id: string, status: string) {
  await requireSuperAdmin()
  if (!isLeadStatus(status)) throw new Error('Unknown status')
  const { error } = await createAdminClient().from('leads').update({ status }).eq('id', id)
  if (error) throw new Error(error.message)
  revalidatePath('/admin/leads')
  revalidatePath('/admin')
}

export async function saveLeadNotesAction(id: string, formData: FormData) {
  await requireSuperAdmin()
  const notes = String(formData.get('notes') ?? '').slice(0, 2000)
  const { error } = await createAdminClient().from('leads').update({ notes }).eq('id', id)
  if (error) throw new Error(error.message)
  revalidatePath('/admin/leads')
}
