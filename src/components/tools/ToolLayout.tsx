import Link from "next/link"
import {
  ArrowUpRight, BarChart3, Brain, Calculator, CalendarDays, ClipboardCheck, Compass, GitCompare, GraduationCap,
  Headphones, IndianRupee, MessageCircle, Sparkles, Table2, Target, ShieldCheck,
} from "lucide-react"
import { TOOLS, type ToolEntry } from "@/data/tools"
import ToolExtras from "@/components/tools/ToolExtras"

// Shared layout for every tool page, matching the listing pages:
// a full-width content box at the top (breadcrumb + H1 + intro), the tool, then "More free tools".

export const TOOL_CONTAINER = "mx-auto max-w-[calc(var(--container-7xl)+6rem)] px-5 sm:px-8 lg:px-12"

const ICONS: Record<ToolEntry["icon"], React.ElementType> = {
  brain: Brain, compass: Compass, target: Target, chart: BarChart3, table: Table2, calendar: CalendarDays, calculator: Calculator,
  rupee: IndianRupee, compare: GitCompare, sparkles: Sparkles, chat: MessageCircle, phone: Headphones, clipboard: ClipboardCheck, graduation: GraduationCap,
}

export function ToolIcon({ name, className }: { name: ToolEntry["icon"]; className?: string }) {
  const I = ICONS[name]
  return <I className={className} aria-hidden="true" />
}

/** Tool hero: soft gradient band with breadcrumb, gradient H1, intro and trust chips (used by every tool page) */
export function ToolHeader({ title, intro, crumbs, badge, children }: {
  title: string
  intro?: React.ReactNode
  crumbs: { label: string; href?: string }[]
  badge?: React.ReactNode
  children?: React.ReactNode
}) {
  // Colour the first part of the title (before a colon) like a product name
  const [lead, rest] = title.includes(":") ? [title.slice(0, title.indexOf(":")), title.slice(title.indexOf(":") + 1)] : [title, ""]
  return (
    <section className="relative mb-6 overflow-hidden rounded-3xl bg-gradient-to-br from-rose-50 via-white to-blue-50 px-5 py-8 text-center shadow-sm ring-1 ring-gray-200 sm:px-10 sm:py-10 print:hidden">
      <div aria-hidden="true" className="pointer-events-none absolute -left-16 -top-16 h-56 w-56 rounded-full bg-[#E0170F]/10 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-20 -right-10 h-64 w-64 rounded-full bg-[#024692]/10 blur-3xl" />
      <nav aria-label="Breadcrumb" className="relative mb-4 flex flex-wrap items-center justify-center gap-1.5 text-xs text-gray-500">
        <Link href="/" className="hover:text-[#C90D11]">Home</Link>
        {crumbs.map((c, i) => (
          <span key={i} className="flex items-center gap-1.5">
            <span aria-hidden="true">›</span>
            {c.href ? <Link href={c.href} className="hover:text-[#C90D11]">{c.label}</Link> : <span className="text-gray-800">{c.label}</span>}
          </span>
        ))}
      </nav>
      <h1 className="relative text-2xl font-extrabold leading-tight tracking-tight sm:text-4xl">
        <span className="bg-gradient-to-r from-[#E0170F] via-[#B4235A] to-[#024692] bg-clip-text text-transparent">{lead}</span>
        {rest && <span className="block text-lg font-bold text-[#012858] sm:text-2xl">{rest.trim()}</span>}
      </h1>
      {intro && <div className="relative mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-gray-600 sm:text-base">{intro}</div>}
      <div className="relative mt-5 flex flex-wrap items-center justify-center gap-2 text-xs">
        <span className="rounded-full bg-white px-3 py-1.5 font-semibold text-emerald-700 shadow-sm ring-1 ring-emerald-100">✓ Free</span>
        <span className="rounded-full bg-white px-3 py-1.5 font-semibold text-[#024692] shadow-sm ring-1 ring-blue-100">✓ No sign-up</span>
        <span className="rounded-full bg-white px-3 py-1.5 font-semibold text-gray-700 shadow-sm ring-1 ring-gray-200">✓ 2026–27 data</span>
        {badge && <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 font-semibold text-gray-700 shadow-sm ring-1 ring-gray-200"><ShieldCheck className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />{badge}</span>}
      </div>
      {children && <div className="relative mt-5 text-left">{children}</div>}
    </section>
  )
}

/** Tool card used on the hub and in "More free tools" */
export function ToolCard({ t }: { t: ToolEntry }) {
  return (
    <Link href={t.href} className="group flex h-full items-start gap-3 rounded-2xl bg-white p-4 ring-1 ring-gray-200 transition-all hover:-translate-y-0.5 hover:shadow-xl hover:shadow-blue-950/10 hover:ring-[#012858]/25">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#012858] ring-1 ring-blue-100 transition-colors group-hover:bg-[#012858] group-hover:text-white">
        <ToolIcon name={t.icon} className="h-5 w-5" />
      </span>
      <span className="min-w-0">
        <span className="flex items-center gap-1 text-sm font-extrabold text-[#012858] group-hover:text-[#C90D11]">{t.label}<ArrowUpRight className="h-3.5 w-3.5 text-[#C90D11]" aria-hidden="true" /></span>
        <span className="mt-0.5 block text-sm text-gray-600">{t.desc}</span>
      </span>
    </Link>
  )
}

/** Related info (steps, exams, colleges, courses, careers) and the "More free tools" grid, excluding the current page */
export function MoreTools({ current, limit = 6 }: { current: string; limit?: number }) {
  const list = TOOLS.filter((t) => t.href !== current).slice(0, limit)
  return (
    <>
    <ToolExtras current={current} />
    <section aria-labelledby="more-tools" className="mt-8 print:hidden">
      <div className="mb-3 flex items-center justify-between">
        <h2 id="more-tools" className="text-lg font-extrabold text-[#012858]">More free tools</h2>
        <Link href="/tools" className="text-sm font-bold text-[#C90D11] hover:underline">All tools →</Link>
      </div>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((t) => <li key={t.href}><ToolCard t={t} /></li>)}
      </ul>
    </section>
    </>
  )
}
