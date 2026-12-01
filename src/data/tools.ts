// Every free tool on the site, in one place: used by the /tools hub and the "More free tools" block on each tool page.

export type ToolGroup = "Discover yourself" | "Scores & cutoffs" | "MBA & PGDM" | "Plan & calculate" | "AI & counselling"

export interface ToolEntry {
  href: string
  label: string
  desc: string
  icon: "brain" | "compass" | "target" | "chart" | "table" | "calendar" | "calculator" | "rupee" | "compare" | "sparkles" | "chat" | "phone" | "clipboard" | "graduation"
  group: ToolGroup
}

export const TOOL_GROUPS: ToolGroup[] = ["Discover yourself", "Scores & cutoffs", "MBA & PGDM", "Plan & calculate", "AI & counselling"]

export const TOOLS: ToolEntry[] = [
  { href: "/psychometric-test", label: "Psychometric test", desc: "Work style and reasoning, 10 minutes", icon: "brain", group: "Discover yourself" },
  { href: "/career-quiz", label: "Career quiz", desc: "Which study path fits you", icon: "compass", group: "Discover yourself" },
  { href: "/cutoff-finder", label: "Cutoff finder", desc: "Your percentile or rank vs published cutoffs", icon: "target", group: "Scores & cutoffs" },
  { href: "/predictor", label: "College predictor", desc: "Find colleges by your entrance score", icon: "graduation", group: "Scores & cutoffs" },
  { href: "/cutoffs", label: "Cutoffs 2026", desc: "College-wise cutoffs with sources", icon: "chart", group: "Scores & cutoffs" },
  { href: "/mba-cutoff-checker", label: "MBA cut-off checker", desc: "Your CAT sectionals vs published minimums", icon: "clipboard", group: "MBA & PGDM" },
  { href: "/mba-exam-acceptance", label: "Exam acceptance table", desc: "Which colleges take your exam", icon: "table", group: "MBA & PGDM" },
  { href: "/my-admission-plan", label: "My admission plan", desc: "Dates and colleges, each with a source", icon: "calendar", group: "MBA & PGDM" },
  { href: "/compare", label: "Compare colleges", desc: "Side-by-side comparison", icon: "compare", group: "Plan & calculate" },
  { href: "/roi-calculator", label: "ROI calculator", desc: "Fees against expected returns", icon: "calculator", group: "Plan & calculate" },
  { href: "/college-fees-calculator", label: "Fees calculator", desc: "Total course fee estimate", icon: "rupee", group: "Plan & calculate" },
  { href: "/admission-deadline-tracker-2026", label: "Admission deadlines", desc: "2026 deadline tracker", icon: "calendar", group: "Plan & calculate" },
  { href: "/ai-finder", label: "AI college finder", desc: "Colleges matched to your profile", icon: "sparkles", group: "AI & counselling" },
  { href: "/ai-counselor", label: "AI career counsellor", desc: "Chat through your options", icon: "chat", group: "AI & counselling" },
  { href: "/counselling", label: "Free counselling", desc: "Talk to an expert", icon: "phone", group: "AI & counselling" },
]
