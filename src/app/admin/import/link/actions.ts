'use server'
import { revalidatePath } from 'next/cache'
import { requireAdmin } from '@/lib/server-auth'
import { logActivity } from '@/lib/activity'
import { draftFromLink, LINK_TYPES, type LinkImportResult, type LinkType } from '@/lib/linkImport'

/** Drafts one page from one link. The browser calls this once per link. */
export async function importLinkAction(input: { type: string; url: string; notes?: string; existing: 'skip' | 'update' }): Promise<LinkImportResult> {
  await requireAdmin()
  if (!LINK_TYPES.includes(input.type as LinkType)) return { ok: false, error: 'Unknown type' }
  if (!process.env.ANTHROPIC_API_KEY) return { ok: false, error: 'ANTHROPIC_API_KEY is not set on the server, so pages cannot be drafted' }
  const res = await draftFromLink(input.type as LinkType, input.url, { notes: input.notes, existing: input.existing === 'update' ? 'update' : 'skip' })
  await logActivity({
    action: 'import.link',
    target: res.ok ? res.title : input.url.slice(0, 180),
    details: res.ok ? `${input.type} ${res.status} from ${input.url.slice(0, 200)}` : `failed: ${res.error?.slice(0, 200)}`,
  })
  if (res.ok) revalidatePath('/admin/approvals')
  return res
}
