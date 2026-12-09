'use server'
import { revalidatePath } from 'next/cache'
import { requireAdmin } from '@/lib/server-auth'
import { logActivity } from '@/lib/activity'
import { IMPORT_TYPES, IMPORT_TYPE_LABELS, importRows, type ImportResult, type ImportType } from '@/lib/contentImport'

const PUBLIC_PATHS: Record<ImportType, string[]> = {
  colleges: ['/colleges'],
  courses: ['/courses'],
  exams: ['/exams'],
  blogs: ['/blog'],
  college_courses: ['/colleges'],
  cutoffs: ['/cutoff-finder'],
}

/**
 * Imports one batch of rows. The browser splits big files into batches and calls this
 * once per batch, so a file of any size can be imported.
 */
export async function importBatchAction(input: {
  type: string
  rows: unknown[]
  offset: number
  existing: 'skip' | 'update'
  publishNow: boolean
  last: boolean
  fileName?: string
}): Promise<ImportResult | { error: string }> {
  const profile = await requireAdmin()
  if (!IMPORT_TYPES.includes(input.type as ImportType)) return { error: `Unknown type "${input.type}"` }
  if (!Array.isArray(input.rows)) return { error: 'Rows must be a list' }
  if (input.rows.length > 1000) return { error: 'Batch too large' }
  const type = input.type as ImportType

  const result = await importRows(type, input.rows, {
    existing: input.existing === 'update' ? 'update' : 'skip',
    // Only super admins may skip the review step
    publishNow: Boolean(input.publishNow) && profile.role === 'super_admin',
  }, input.offset)

  await logActivity({
    action: 'import.bulk',
    target: `${IMPORT_TYPE_LABELS[type]}${input.fileName ? ` · ${input.fileName}` : ''}`,
    details: `rows ${input.offset + 1}–${input.offset + input.rows.length}: ${result.created} new, ${result.updated} updated, ${result.skipped} skipped, ${result.failed} failed`,
  })

  if (input.last) {
    revalidatePath('/admin/approvals')
    revalidatePath(`/admin/${type === 'courses' ? 'course-pages' : type === 'college_courses' ? 'courses' : type}`)
    for (const p of PUBLIC_PATHS[type]) revalidatePath(p)
  }
  return result
}
