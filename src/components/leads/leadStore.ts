// Small client-side helpers shared by every lead form.

export type LeadIntent = "enquire" | "fees" | "brochure" | "apply" | "counselling" | "shortlist"

export interface LeadContext {
  collegeName?: string
  collegeSlug?: string
  courses?: string[]
  intent?: LeadIntent
  brochureUrl?: string
  /** source value stored with a general (non-college) lead */
  source?: string
  /** preselected course, e.g. "MBA" */
  stream?: string
  studyMode?: "Regular" | "Online"
}

const LEAD_KEY = "cl_lead"          // { name, phone, at } after a successful submit, on this device only
const DISMISS_KEY = "cl_popup_dismissed_at"

export interface SavedLead { name: string; phone: string; at: number }

export function getSavedLead(): SavedLead | null {
  try {
    const v = JSON.parse(localStorage.getItem(LEAD_KEY) ?? "null") as SavedLead | null
    return v && v.phone ? v : null
  } catch { return null }
}
export function saveLead(name: string, phone: string) {
  try { localStorage.setItem(LEAD_KEY, JSON.stringify({ name, phone, at: Date.now() })) } catch {}
}
export function markPopupDismissed() {
  try { localStorage.setItem(DISMISS_KEY, String(Date.now())) } catch {}
}
export function popupDismissedRecently(days = 3): boolean {
  try { return Date.now() - Number(localStorage.getItem(DISMISS_KEY) ?? 0) < days * 86_400_000 } catch { return false }
}

/** Open the lead modal from anywhere (mobile bar, buttons, banners). SmartLeadPopup listens for this. */
export function openLead(ctx: LeadContext = {}) {
  window.dispatchEvent(new CustomEvent<LeadContext>("cl:open-lead", { detail: ctx }))
}

export function trackLead(data: Record<string, unknown>) {
  ;(window as unknown as { dataLayer?: Record<string, unknown>[] }).dataLayer?.push({ event: "generate_lead", page: window.location.pathname, ...data })
}
