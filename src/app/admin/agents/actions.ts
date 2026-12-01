'use server'
import { createAdminClient } from '@/lib/db/client'
import { toggleAgentActive } from '@/lib/db/queries-admin'
import { revalidatePath } from 'next/cache'
import { requireSuperAdmin } from '@/lib/server-auth'

export async function inviteAgentAction(formData: FormData) {
  await requireSuperAdmin()
  const admin = createAdminClient()
  const email     = formData.get('email') as string
  const full_name = formData.get('full_name') as string

  const password  = (formData.get('password') as string) || ''

  if (!email) throw new Error('Email is required')
  if (password.length < 10) throw new Error('Password must be at least 10 characters')

  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name },
  })
  if (error) throw new Error(error.message)

  // Upsert profile with agent role
  const { error: profileError } = await admin.from('profiles').upsert({
    id: data.user.id,
    email,
    full_name: full_name || null,
    role: 'agent',
    is_active: true,
  })
  if (profileError) throw new Error(profileError.message)

  revalidatePath('/admin/agents')
}

export async function toggleAgentActiveAction(id: string, is_active: boolean) {
  await requireSuperAdmin()
  await toggleAgentActive(id, is_active)
  revalidatePath('/admin/agents')
}
