'use server'
import { revalidatePath } from 'next/cache'
import { createAdminClient } from '@/lib/db/client'
import { requireAdmin } from '@/lib/server-auth'
import { logActivity } from "@/lib/activity"

const str = (f: FormData, k: string, max = 500) => String(f.get(k) ?? '').trim().slice(0, max)

function bust() {
  revalidatePath('/admin/gallery')
  revalidatePath('/gallery')
}

export async function saveGalleryItemAction(formData: FormData) {
  await requireAdmin()
  const id = str(formData, 'id', 40)
  const image_url = str(formData, 'image_url', 2000)
  const title = str(formData, 'title', 255)
  if (!title) throw new Error('Title is required')
  if (!image_url) throw new Error('Upload an image first')
  const payload = {
    title,
    caption: str(formData, 'caption', 2000) || null,
    image_url,
    category: str(formData, 'category', 80) || null,
    is_active: formData.get('is_active') === 'on',
    sort_order: parseInt(str(formData, 'sort_order', 10)) || 0,
  }
  const db = createAdminClient()
  const { error } = id ? await db.from('gallery_items').update(payload).eq('id', id) : await db.from('gallery_items').insert(payload)
  if (error) throw new Error(error.message)
  await logActivity({ action: 'gallery.save', target: title })
  bust()
}

export async function toggleGalleryItemAction(id: string, is_active: boolean) {
  await requireAdmin()
  const { error } = await createAdminClient().from('gallery_items').update({ is_active }).eq('id', id)
  if (error) throw new Error(error.message)
  bust()
}

export async function deleteGalleryItemAction(id: string) {
  await requireAdmin()
  const { error } = await createAdminClient().from('gallery_items').delete().eq('id', id)
  if (error) throw new Error(error.message)
  await logActivity({ action: 'gallery.delete', target: id })
  bust()
}
