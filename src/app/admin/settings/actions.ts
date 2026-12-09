'use server'
import { revalidatePath } from 'next/cache'
import { createAdminClient } from '@/lib/db/client'
import { requireSuperAdmin } from '@/lib/server-auth'
import { SETTING_FIELDS, getSiteSettings } from '@/lib/siteSettings'
import { logActivity } from "@/lib/activity"

/** Saves every field on the form. A blank value goes back to the built-in default. */
export async function saveSettingsAction(formData: FormData) {
  await requireSuperAdmin()
  const before = await getSiteSettings()
  const rows = SETTING_FIELDS.map((f) => {
    let v = String(formData.get(f.key) ?? '').trim().slice(0, 2000)
    // Links must be real web addresses, so a typo cannot become a script link in the footer
    if (f.type === 'url' && v && !/^https?:\/\//i.test(v)) v = `https://${v}`
    if (f.key === 'whatsapp') v = v.replace(/\D/g, '')
    return { setting_key: f.key, setting_value: v }
  })
  const { error } = await createAdminClient().from('site_settings').upsert(rows, { onConflict: 'setting_key' })
  if (error) throw new Error(error.message)
  const changed = rows.filter((r) => (r.setting_value || '') !== (before[r.setting_key] || '')).map((r) => r.setting_key)
  await logActivity({ action: 'settings.update', details: changed.length ? changed.join(', ') : 'no changes' })
  revalidatePath('/admin/settings')
  revalidatePath('/', 'layout')
}
