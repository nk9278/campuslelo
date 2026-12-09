'use server'
import { revalidatePath } from 'next/cache'
import { readdir, stat, unlink } from 'fs/promises'
import path from 'path'
import { createAdminClient } from '@/lib/db/client'
import { requireAdmin } from '@/lib/server-auth'
import { UPLOAD_FOLDERS, MIME, resolveUpload, uploadUrl } from '@/lib/uploads'
import { logActivity } from "@/lib/activity"

/** Deletes the row and the file on disk. Pages that still use the address will show a broken image. */
export async function deleteMediaAction(id: string) {
  await requireAdmin()
  const db = createAdminClient()
  const { data } = await db.from('media_files').select('url').eq('id', id).maybeSingle()
  const url = (data as { url?: string } | null)?.url
  if (url?.startsWith('/api/uploads/')) {
    const full = resolveUpload(url.slice('/api/uploads/'.length).split('/').join(path.sep))
    if (full) await unlink(full).catch(() => {})
  }
  const { error } = await db.from('media_files').delete().eq('id', id)
  if (error) throw new Error(error.message)
  await logActivity({ action: 'media.delete', target: url ?? id })
  revalidatePath('/admin/media')
}

export async function saveAltTextAction(id: string, formData: FormData) {
  await requireAdmin()
  const alt_text = String(formData.get('alt_text') ?? '').trim().slice(0, 255) || null
  const { error } = await createAdminClient().from('media_files').update({ alt_text }).eq('id', id)
  if (error) throw new Error(error.message)
  revalidatePath('/admin/media')
}

/** Adds files that were uploaded before the media library existed. */
export async function syncMediaFromDiskAction() {
  await requireAdmin()
  const db = createAdminClient()
  const { data } = await db.from('media_files').select('url')
  const known = new Set(((data ?? []) as { url: string }[]).map((r) => r.url))
  const rows: Record<string, unknown>[] = []
  for (const folder of UPLOAD_FOLDERS) {
    const dir = resolveUpload(folder)
    if (!dir) continue
    const names = await readdir(dir).catch(() => [] as string[])
    for (const name of names) {
      const ext = name.split('.').pop()?.toLowerCase() ?? ''
      if (!MIME[ext]) continue
      const url = uploadUrl(path.join(folder, name))
      if (known.has(url)) continue
      const s = await stat(path.join(dir, name)).catch(() => null)
      rows.push({ url, file_name: name, folder, mime_type: MIME[ext], size_bytes: s?.size ?? null })
    }
  }
  if (rows.length) {
    const { error } = await db.from('media_files').insert(rows)
    if (error) throw new Error(error.message)
  }
  revalidatePath('/admin/media')
}
