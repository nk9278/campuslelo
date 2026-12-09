'use server'
import { revalidatePath } from 'next/cache'
import { approveContent, rejectContent } from '@/lib/db/queries-admin'
import { requireAdmin, requireSuperAdmin } from '@/lib/server-auth'
import { createAdminClient } from '@/lib/db/client'
import { logActivity } from '@/lib/activity'

export async function approveItemAction(
  table: 'blogs' | 'reviews' | 'qa_questions',
  id: string
) {
  await requireAdmin()
  await approveContent(table, id)
  revalidatePath('/admin/approvals')
  revalidatePath('/admin/blogs')
  revalidatePath('/admin/reviews')
  revalidatePath('/admin/qa')
}

export async function rejectItemAction(
  table: 'blogs' | 'reviews' | 'qa_questions',
  id: string
) {
  await requireAdmin()
  await rejectContent(table, id)
  revalidatePath('/admin/approvals')
  revalidatePath('/admin/blogs')
  revalidatePath('/admin/reviews')
  revalidatePath('/admin/qa')
}

/* ─── Imported drafts (colleges, course pages, exams, cutoffs) ─────────── */

const DRAFT_TABLES = ['colleges', 'course_pages', 'exams', 'cutoffs'] as const
type DraftTable = (typeof DRAFT_TABLES)[number]

const PUBLIC: Record<DraftTable, { admin: string; site: string }> = {
  colleges: { admin: '/admin/colleges', site: '/colleges' },
  course_pages: { admin: '/admin/course-pages', site: '/courses' },
  exams: { admin: '/admin/exams', site: '/exams' },
  cutoffs: { admin: '/admin/cutoffs', site: '/cutoff-finder' },
}

const nameCols: Record<DraftTable, string> = { colleges: 'name, slug', course_pages: 'full_name, slug', exams: 'name, slug', cutoffs: 'exam, college_name' }

function refresh(table: DraftTable, slug?: string) {
  revalidatePath('/admin/approvals')
  revalidatePath(PUBLIC[table].admin)
  revalidatePath(PUBLIC[table].site)
  if (slug) revalidatePath(`${PUBLIC[table].site}/${slug}`)
  revalidatePath('/sitemap.xml')
}

async function setStatus(table: DraftTable, id: string, status: 'published' | 'rejected') {
  if (!DRAFT_TABLES.includes(table)) throw new Error('Unknown table')
  await requireSuperAdmin()
  const db = createAdminClient()
  const { data } = await db.from(table).select(nameCols[table]).eq('id', id).maybeSingle()
  const row = (data ?? {}) as Record<string, string>
  const { error } = await db.from(table).update({ status }).eq('id', id).eq('status', 'pending')
  if (error) throw new Error(error.message)
  await logActivity({
    action: status === 'published' ? 'content.approve' : 'content.reject',
    target: row.name ?? row.full_name ?? (row.exam ? `${row.exam} · ${row.college_name}` : id),
    details: table,
  })
  refresh(table, row.slug)
}

export async function approveDraftAction(table: DraftTable, id: string) {
  await setStatus(table, id, 'published')
}

export async function rejectDraftAction(table: DraftTable, id: string) {
  await setStatus(table, id, 'rejected')
}

export async function approveAllDraftsAction(table: DraftTable) {
  if (!DRAFT_TABLES.includes(table)) throw new Error('Unknown table')
  await requireSuperAdmin()
  const db = createAdminClient()
  const { count } = await db.from(table).select('id', { count: 'exact', head: true }).eq('status', 'pending')
  const { error } = await db.from(table).update({ status: 'published' }).eq('status', 'pending')
  if (error) throw new Error(error.message)
  await logActivity({ action: 'content.approve', target: `All ${table.replace('_', ' ')} drafts`, details: `${count ?? 0} items` })
  refresh(table)
}
