import { Metadata } from "next"
import Link from "next/link"
import { ArrowUpRight, CalendarDays, Headphones, ListChecks, Search } from "lucide-react"
import { generateMetadata as genMeta, generateBreadcrumbSchema } from "@/lib/seo"
import { safeJsonLd } from "@/lib/jsonld"
import StartHere from "@/components/home/StartHere"
import { TOOLS, TOOL_GROUPS } from "@/data/tools"
import { ToolHeader, ToolCard, TOOL_CONTAINER } from "@/components/tools/ToolLayout"

export const revalidate = 3600

export const metadata: Metadata = genMeta({
  title: "Free College Tools: Cutoff Finder, Predictor, Test, Quiz, Admission Plan",
  description: "Free tools for choosing a college: cutoff finder, college predictor, psychometric test, career quiz, admission plan with sources, MBA cut-off checker, calculators and more.",
  path: "/tools",
  keywords: ["cutoff finder", "college predictor", "free psychometric test after 12th", "career quiz after 12th", "college admission planner", "mba cutoff checker", "college fees calculator"],
})

const MBA_RESOURCES = [
  { href: "/mba-exam-calendar", label: "MBA exam calendar", desc: "Registration and test dates in one place", icon: CalendarDays },
  { href: "/blog/mba-pgdm-application-deadlines-2027-intake-delhi-ncr", label: "2027 application deadlines", desc: "Institute and exam last dates", icon: ListChecks },
  { href: "/mba-searches", label: "Fees, cut-offs and deadlines index", desc: "Every verified institute on one page", icon: Search },
  { href: "/mba-admission-in-delhi#lead-form", label: "Free Delhi MBA/PGDM shortlist", desc: "A counsellor matches your score and budget", icon: Headphones },
]

export default function ToolsPage() {
  return (
    <div className="bg-surface min-h-screen">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(generateBreadcrumbSchema([
        { name: "Home", url: "/" }, { name: "Free tools", url: "/tools" },
      ])) }} />

      <div className={`${TOOL_CONTAINER} pt-8`}>
        <ToolHeader
          title="Free tools for choosing a college"
          intro="Work out what suits you, check your scores against published cutoffs, compare colleges and plan your admission dates. Every figure carries its source and the date we checked it."
          crumbs={[{ label: "Free tools" }]}
          badge={`${TOOLS.length} tools`}
        />
      </div>

      <StartHere />

      <div className={`${TOOL_CONTAINER} space-y-8 pb-12`}>
        {TOOL_GROUPS.map((g) => {
          const list = TOOLS.filter((t) => t.group === g)
          if (!list.length) return null
          return (
            <section key={g} aria-label={g}>
              <h2 className="mb-3 text-lg font-extrabold text-[#012858]">{g}</h2>
              <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {list.map((t) => <li key={t.href}><ToolCard t={t} /></li>)}
              </ul>
            </section>
          )
        })}

        <section aria-label="More MBA resources">
          <h2 className="mb-3 text-lg font-extrabold text-[#012858]">More MBA resources</h2>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {MBA_RESOURCES.map(({ href, label, desc, icon: Icon }) => (
              <li key={href}>
                <Link href={href} className="group flex h-full items-start gap-3 rounded-2xl bg-white p-4 ring-1 ring-gray-200 transition-all hover:-translate-y-0.5 hover:shadow-xl hover:shadow-blue-950/10 hover:ring-[#012858]/25">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-[#C90D11] ring-1 ring-red-100"><Icon className="h-5 w-5" aria-hidden="true" /></span>
                  <span className="min-w-0">
                    <span className="flex items-center gap-1 text-sm font-extrabold text-[#012858] group-hover:text-[#C90D11]">{label}<ArrowUpRight className="h-3.5 w-3.5 text-[#C90D11]" aria-hidden="true" /></span>
                    <span className="mt-0.5 block text-sm text-gray-600">{desc}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  )
}
