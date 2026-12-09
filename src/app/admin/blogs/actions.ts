'use server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createAdminClient } from '@/lib/db/client'
import { upsertBlog, deleteBlog, approveContent, rejectContent } from '@/lib/db/queries-admin'
import { requireAdmin, requireSuperAdmin, type AdminProfile } from '@/lib/server-auth'
import type { ContentStatus } from '@/lib/db/types'
import { notifySearchEngines } from "@/lib/indexnow"
import { logActivity } from "@/lib/activity"

function parseBlogForm(formData: FormData) {
  const tagsRaw = formData.get('tags') as string
  const tags = tagsRaw
    ? tagsRaw.split(',').map((t) => t.trim()).filter(Boolean)
    : null

  return {
    title:     formData.get('title') as string,
    slug:      formData.get('slug') as string,
    content:   (formData.get('content') as string) || null,
    excerpt:   (formData.get('excerpt') as string) || null,
    category:  (formData.get('category') as string) || null,
    cover_url: (formData.get('cover_url') as string) || null,
    read_time: parseInt(formData.get('read_time') as string) || null,
    tags,
    status:    ((formData.get('status') as string) || 'draft') as ContentStatus,
  }
}

/** Agents cannot publish directly: their "published" becomes "pending" until a super admin approves it. */
function allowedStatus(profile: AdminProfile, status: ContentStatus): ContentStatus {
  return profile.role !== 'super_admin' && status === 'published' ? 'pending' : status
}

/** Agents may change only their own posts; super admins may change any. */
async function assertCanEdit(profile: AdminProfile, id: string) {
  if (profile.role === 'super_admin') return
  const { data } = await createAdminClient().from('blogs').select('author_id').eq('id', id).maybeSingle()
  if (!data || (data as { author_id: string | null }).author_id !== profile.id) throw new Error('You can only edit your own posts')
}

export async function createBlogAction(formData: FormData) {
  const profile = await requireAdmin()
  const data = parseBlogForm(formData)
  if (!data.title || !data.slug) throw new Error('Title and slug are required')

  await upsertBlog({ ...data, status: allowedStatus(profile, data.status), author_id: profile.id })
  await logActivity({ action: 'blog.create', target: data.title, details: allowedStatus(profile, data.status) })
  revalidatePath('/admin/blogs')
  redirect('/admin/blogs')
}

export async function updateBlogAction(id: string, formData: FormData) {
  const profile = await requireAdmin()
  await assertCanEdit(profile, id)
  const data = parseBlogForm(formData)
  await upsertBlog({ id, ...data, status: allowedStatus(profile, data.status) })
  await logActivity({ action: 'blog.update', target: data.title, details: allowedStatus(profile, data.status) })
  if (allowedStatus(profile, data.status) === 'published') notifySearchEngines([`/blog/${data.slug}`])
  revalidatePath('/admin/blogs')
  revalidatePath(`/blog/${data.slug}`)
  redirect('/admin/blogs')
}

export async function deleteBlogAction(id: string) {
  const profile = await requireAdmin()
  await assertCanEdit(profile, id)
  await deleteBlog(id)
  await logActivity({ action: 'blog.delete', target: id })
  revalidatePath('/admin/blogs')
  revalidatePath('/blog')
}

export async function approveBlogAction(id: string) {
  await requireSuperAdmin()
  await approveContent('blogs', id)
  await logActivity({ action: 'blog.approve', target: id })
  const { data: b } = await createAdminClient().from('blogs').select('slug').eq('id', id).maybeSingle()
  if ((b as { slug?: string } | null)?.slug) notifySearchEngines([`/blog/${(b as { slug: string }).slug}`, '/blog'])
  revalidatePath('/admin/blogs')
  revalidatePath('/admin/approvals')
  revalidatePath('/blog')
}

export async function rejectBlogAction(id: string) {
  await requireSuperAdmin()
  await rejectContent('blogs', id)
  await logActivity({ action: 'blog.reject', target: id })
  revalidatePath('/admin/blogs')
  revalidatePath('/admin/approvals')
}
