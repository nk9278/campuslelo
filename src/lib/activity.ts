// Audit trail for the admin: who did what, and when (Admin → Activity log, and "Recent activity" on the
// dashboard). Logging never blocks or breaks the action it records.
import { headers } from "next/headers"
import { createAdminClient } from "@/lib/db/client"
import { createClient } from "@/lib/db/server"

export type ActivityInput = { action: string; target?: string | null; details?: string | null; actorEmail?: string | null; actorId?: string | null }

export async function logActivity(input: ActivityInput): Promise<void> {
  try {
    let actorId = input.actorId ?? null
    let actorEmail = input.actorEmail ?? null
    if (!actorId && !actorEmail) {
      const { data: { user } } = await (await createClient()).auth.getUser()
      actorId = user?.id ?? null
      actorEmail = user?.email ?? null
    }
    const h = await headers()
    const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || null
    await createAdminClient().from("activity_log").insert({
      actor_id: actorId,
      actor_email: actorEmail,
      action: input.action.slice(0, 80),
      target: input.target?.slice(0, 255) ?? null,
      details: input.details?.slice(0, 2000) ?? null,
      ip,
    })
  } catch {
    /* table missing or database down: skip */
  }
}

export type ActivityRow = { id: string; actor_email: string | null; action: string; target: string | null; details: string | null; ip: string | null; created_at: string }

/** Human wording for an action code, e.g. "lead.status" → "Changed lead status". */
export const ACTION_LABELS: Record<string, string> = {
  "login.success": "Signed in",
  "login.failed": "Failed sign-in",
  "lead.status": "Changed lead status",
  "lead.notes": "Updated lead notes",
  "settings.update": "Updated site settings",
  "gallery.save": "Saved gallery photo",
  "gallery.delete": "Deleted gallery photo",
  "media.delete": "Deleted image",
  "blog.create": "Created blog",
  "blog.update": "Updated blog",
  "blog.delete": "Deleted blog",
  "blog.approve": "Approved blog",
  "blog.reject": "Rejected blog",
  "college.create": "Created college",
  "college.update": "Updated college",
  "college.delete": "Deleted college",
  "banner.save": "Saved homepage banner",
  "banner.delete": "Deleted homepage banner",
  "import.bulk": "Bulk JSON import",
  "import.link": "Drafted from a link",
  "content.approve": "Approved content",
  "content.reject": "Rejected content",
  "exam.update": "Updated exam",
  "exam.delete": "Deleted exam",
}
export const actionLabel = (a: string) => ACTION_LABELS[a] ?? a

export function timeAgo(iso: string): string {
  const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000)
  if (s < 60) return "just now"
  if (s < 3600) return `${Math.floor(s / 60)} min ago`
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`
  if (s < 30 * 86400) return `${Math.floor(s / 86400)} d ago`
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
}
