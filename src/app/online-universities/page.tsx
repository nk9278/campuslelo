import { Suspense } from "react"
import { Metadata } from "next"
import Link from "next/link"
import { GitCompare, Laptop, ShieldCheck } from "lucide-react"
import { generateMetadata as genMeta, generateBreadcrumbSchema } from "@/lib/seo"
import { safeJsonLd } from "@/lib/jsonld"
import { applyOnlineFilters, getOnlineUniversities, onlineFacets, parseFilters, type OnlineFilters } from "@/lib/onlineUniversities"
import { onlineProgramBySlug } from "@/data/onlinePrograms"
import { ONLINE_CONTAINER, UniversityCard, DemoBanner, compareHref } from "@/components/online/OnlineShared"
import OnlineFiltersSidebar from "@/components/online/OnlineFiltersSidebar"
import { CounsellingPromo } from "@/components/promo/PromoBanner"
import { cn } from "@/lib/utils"
import { ADMISSION_YEAR } from "@/lib/site"

export const revalidate = 600

export const metadata: Metadata = genMeta({
  title: `Best Online Universities in India ${ADMISSION_YEAR}: UGC-DEB Approved, Fees`,
  description: "Compare UGC-DEB entitled online universities in India. Filter by program (MBA, MCA, BBA, BCA, B.Com, MA), fees, approvals and NAAC grade, then compare up to three side by side.",
  path: "/online-universities",
  keywords: ["online universities in india", "ugc deb approved online universities", "online university fees", "compare online universities"],
})

const SORTS: { value: OnlineFilters["sort"]; label: string }[] = [
  { value: "recommended", label: "Recommended" },
  { value: "fees-low", label: "Fees: low to high" },
  { value: "fees-high", label: "Fees: high to low" },
  { value: "programs", label: "Most programs" },
]

export default async function OnlineUniversitiesPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams
  const filters = parseFilters(sp)
  const all = await getOnlineUniversities()
  const rows = applyOnlineFilters(all, filters)
  const facets = onlineFacets(all)
  const program = filters.program.length === 1 ? onlineProgramBySlug(filters.program[0]) : undefined
  const title = program ? `${program.label} Universities in India 2026` : "Online Universities in India 2026"
  const sortHref = (s: string) => {
    const next = new URLSearchParams(Object.entries(sp).flatMap(([k, v]) => (v == null ? [] : [[k, Array.isArray(v) ? v.join(",") : v]])))
    if (s === "recommended") next.delete("sort"); else next.set("sort", s)
    return `/online-universities${next.toString() ? `?${next}` : ""}`
  }
  const breadcrumb = generateBreadcrumbSchema([{ name: "Home", url: "/" }, { name: "Online universities", url: "/online-universities" }])

  return (
    <div className="bg-surface min-h-screen">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumb) }} />
      <div className={`${ONLINE_CONTAINER} space-y-6 py-6 sm:py-8`}>
        {/* Content box */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-50 via-white to-rose-50 px-5 py-7 shadow-sm ring-1 ring-gray-200 sm:px-8">
          <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[#024692]/10 blur-3xl" />
          <nav aria-label="Breadcrumb" className="relative mb-3 flex items-center gap-1.5 text-xs text-gray-500">
            <Link href="/" className="hover:text-[#C90D11]">Home</Link><span aria-hidden="true">›</span>
            <Link href="/online-degrees" className="hover:text-[#C90D11]">Online degrees</Link><span aria-hidden="true">›</span>
            <span className="text-gray-800">Online universities</span>
          </nav>
          <div className="relative flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-3xl">
              <h1 className="text-2xl font-extrabold leading-tight tracking-tight text-[#012858] sm:text-3xl">{title}</h1>
              <p className="mt-2 text-sm leading-relaxed text-gray-600 sm:text-base">
                {program
                  ? `Universities offering ${program.label} online (${program.duration}). Eligibility: ${program.eligibility}. Compare fees, approvals and specialisations, then check UGC-DEB entitlement for your session.`
                  : "Every university here runs online degrees you can study from anywhere in India. Filter by program, fees and approvals, open a university for its course-wise fees, or compare up to three side by side."}
              </p>
            </div>
            <div className="flex flex-wrap gap-2 text-xs">
              <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1.5 font-semibold text-emerald-700 shadow-sm ring-1 ring-emerald-100"><ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />Check UGC-DEB before paying</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1.5 font-semibold text-[#024692] shadow-sm ring-1 ring-blue-100"><Laptop className="h-3.5 w-3.5" aria-hidden="true" />{all.length} universities</span>
            </div>
          </div>
        </section>

        <DemoBanner show={all.some((u) => u.demo)} />

        <div className="grid gap-6 lg:grid-cols-[280px_1fr] lg:items-start">
          <div className="lg:self-stretch">
            <Suspense fallback={null}><OnlineFiltersSidebar facets={facets} /></Suspense>
          </div>

          <div className="min-w-0 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white px-4 py-3 shadow-sm ring-1 ring-gray-200">
              <p className="text-sm text-gray-600">Showing <strong className="text-[#012858]">{rows.length}</strong> of {all.length} universities</p>
              <div className="flex flex-wrap items-center gap-1 text-xs">
                <span className="mr-1 font-semibold text-gray-500">Sort:</span>
                {SORTS.map((s) => (
                  <Link key={s.value} href={sortHref(s.value)} scroll={false}
                    className={cn("rounded-full px-3 py-1.5 font-semibold transition-colors", filters.sort === s.value ? "bg-[#012858] text-white" : "text-gray-600 hover:bg-gray-100")}>{s.label}</Link>
                ))}
              </div>
            </div>

            {rows.length > 1 && (
              <Link href={compareHref(rows.slice(0, 3).map((r) => r.u.slug), program?.slug)}
                className="flex items-center justify-between gap-3 rounded-2xl bg-[#012858] px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#024692]">
                <span className="flex items-center gap-2"><GitCompare className="h-4 w-4" aria-hidden="true" />Compare the top {Math.min(3, rows.length)} side by side: fees, approvals, EMI and more</span>
                <span aria-hidden="true">→</span>
              </Link>
            )}

            {rows.length ? rows.map(({ u, matches }) => <UniversityCard key={u.id} u={u} matches={matches} program={program?.slug} />) : (
              <div className="rounded-2xl bg-white px-6 py-12 text-center shadow-sm ring-1 ring-gray-200">
                <p className="font-extrabold text-[#012858]">No university matches these filters</p>
                <p className="mt-1 text-sm text-gray-600">Remove a filter, or ask a counsellor which online universities fit you.</p>
                <div className="mt-4 flex justify-center gap-2">
                  <Link href="/online-universities" className="rounded-xl px-4 py-2.5 text-sm font-bold text-[#012858] ring-1 ring-gray-200">Clear filters</Link>
                  <Link href="/counselling" className="rounded-xl bg-[#E0170F] px-4 py-2.5 text-sm font-bold text-white">Free counselling</Link>
                </div>
              </div>
            )}
          </div>
        </div>

        <CounsellingPromo />
      </div>
    </div>
  )
}
