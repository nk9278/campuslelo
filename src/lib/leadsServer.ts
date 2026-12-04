import { createAdminClient } from "@/lib/db/client"

/**
 * Save a lead, or merge it into the same phone number's lead from the last 30 days.
 *
 * A student often fills two or three forms (popup, then a college's "Get fees", then counselling). Without this
 * each became a separate lead and counsellors called the same person three times. Now the repeat is added to the
 * existing lead's message as a dated line, any empty fields are filled in, and the lead goes back to "new" if it
 * had been marked lost, so it reappears at the top of the list.
 *
 * Returns the lead id (new or existing) and whether it was merged; { id: null } when the database is unavailable.
 */
const MERGE_WINDOW_DAYS = 30
const FILLABLE = ["email", "stream", "college_interest", "course_interest", "budget", "exam_type", "exam_score", "career_goal"] as const

export async function saveOrMergeLead(record: Record<string, unknown>): Promise<{ id: string | null; merged: boolean; error?: string }> {
  const db = createAdminClient()
  const phone = typeof record.phone === "string" ? record.phone : ""
  if (phone) {
    const since = new Date(Date.now() - MERGE_WINDOW_DAYS * 86_400_000).toISOString()
    const { data: existing, error: findErr } = await db
      .from("leads")
      .select("id, status, message, email, stream, college_interest, course_interest, budget, exam_type, exam_score, career_goal")
      .eq("phone", phone)
      .gte("created_at", since)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle()
    if (findErr) return { id: null, merged: false, error: findErr.message }
    if (existing) {
      const row = existing as Record<string, unknown> & { id: string; status: string; message: string | null }
      const when = new Date().toISOString().slice(0, 10)
      const what = [record.source, record.college_interest, record.course_interest].filter(Boolean).join(" · ")
      const note = `[repeat ${when}${what ? `: ${what}` : ""}]${record.message ? ` ${String(record.message).slice(0, 300)}` : ""}`
      const update: Record<string, unknown> = {
        message: [row.message, note].filter(Boolean).join("\n").slice(0, 4000),
        updated_at: new Date().toISOString(),
      }
      for (const k of FILLABLE) if (!row[k] && record[k]) update[k] = record[k]
      if (row.status === "lost") update.status = "new"
      const { error } = await db.from("leads").update(update).eq("id", row.id)
      if (error) return { id: null, merged: false, error: error.message }
      return { id: row.id, merged: true }
    }
  }
  const { data, error } = await db.from("leads").insert(record).select("id").single()
  if (error) return { id: null, merged: false, error: error.message }
  return { id: (data as { id?: string } | null)?.id ?? null, merged: false }
}

// ── Lead score (computed when shown; nothing extra is stored) ──────────────────

export interface ScoredLead { score: number; band: "hot" | "warm" | "cold"; reasons: string[] }

/** 0–100: how ready to act this lead looks, from what the student told us. */
export function scoreLead(l: Record<string, unknown>): ScoredLead {
  const msg = String(l.message ?? "")
  const reasons: string[] = []
  let s = 0
  const add = (pts: number, why: string, ok: unknown) => { if (ok) { s += pts; reasons.push(why) } }
  add(20, "asked for counselling", l.source === "counselling")
  add(12, "college-specific enquiry", ["enquiry_form", "brochure", "college_page"].includes(String(l.source)))
  add(10, "course given", l.stream || l.course_interest)
  add(12, "budget given", l.budget || /budget:/i.test(msg))
  add(8, "city or college given", l.college_interest || /city:/i.test(msg))
  add(15, "joining this cycle", /joining: (2026|2027) session|this year/i.test(msg))
  add(8, "filled step 2", /\[step 2:/i.test(msg))
  add(5, "email given", l.email)
  const repeats = (msg.match(/\[repeat /g) || []).length
  add(Math.min(10, repeats * 5), `${repeats} repeat enquir${repeats === 1 ? "y" : "ies"}`, repeats)
  const score = Math.min(100, s)
  return { score, band: score >= 55 ? "hot" : score >= 30 ? "warm" : "cold", reasons }
}
