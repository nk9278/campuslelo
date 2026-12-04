// Lead statuses and source labels, shared by the admin leads table, filters, dashboard and CSV export.

export const LEAD_STATUSES = [
  { value: "new", label: "New", style: "bg-blue-100 text-blue-700" },
  { value: "contacted", label: "Contacted", style: "bg-yellow-100 text-yellow-800" },
  { value: "interested", label: "Interested", style: "bg-violet-100 text-violet-700" },
  { value: "applied", label: "Applied", style: "bg-indigo-100 text-indigo-700" },
  { value: "converted", label: "Converted", style: "bg-green-100 text-green-700" },
  { value: "lost", label: "Lost", style: "bg-gray-100 text-gray-500" },
] as const

export type LeadStatus = (typeof LEAD_STATUSES)[number]["value"]
export const isLeadStatus = (v: string): v is LeadStatus => LEAD_STATUSES.some((s) => s.value === v)
export const statusStyle = (v: string) => LEAD_STATUSES.find((s) => s.value === v)?.style ?? "bg-gray-100 text-gray-600"
export const statusLabel = (v: string) => LEAD_STATUSES.find((s) => s.value === v)?.label ?? v

/** Every `source` the site's forms send (see leadSchema in validations.ts), in words. */
export const LEAD_SOURCE_LABELS: Record<string, string> = {
  enquiry_form: "College enquiry",
  college_page: "College page",
  brochure: "Brochure download",
  lead_popup: "Popup",
  exit_popup: "Exit popup",
  mobile_bar: "Mobile bar",
  inline_form: "Inline form",
  counselling: "Counselling booking",
  lead_magnet: "Lead magnet",
  lead_bar: "Top bar",
  news_alert: "Alert signup",
  scholarship_subscribe: "Scholarship alerts",
  qa_question: "Q&A question",
  ai_gate: "AI tool",
  ai_counselor: "AI counsellor",
  ai_finder: "AI college finder",
  predictor: "Predictor",
  shortlist: "Shortlist",
  exam_page: "Exam page",
  mba_cluster: "MBA guide",
  online_page: "Online degrees",
  website: "Website",
}
export const sourceLabel = (v: string | null | undefined) => (v ? LEAD_SOURCE_LABELS[v] ?? v.replace(/_/g, " ") : "—")
