import Link from "next/link"
import { Metadata } from "next"
import { generateMetadata as genMeta, generateBreadcrumbSchema, generateFAQSchema, generateItemListSchema } from "@/lib/seo"
import { safeJsonLd } from "@/lib/jsonld"
import { collegeHref } from "@/lib/collegeHref"
import { generateAutoContent, type FilterPart } from "@/lib/filterContent"
import { splitSections } from "@/lib/collegeContent"
import { scrubArticle } from "@/lib/verified"
import { collegesForParts, getFilterRecord, pageTitle, relatedPages, MIN_INDEXABLE, ownerPathFor, type FilterPageDef } from "@/lib/filterPages"
import RichContent from "@/components/colleges/RichContent"
import CollegeRowCard from "@/components/colleges/CollegeRowCard"
import { ADMISSION_YEAR } from "@/lib/site"

const SHOWN = 30

const NAAC_ORDER = ["A++", "A+", "A", "B++", "B+", "B", "C"]
/** Higher is better; colleges without a grade sort last */
const naacRank = (g?: string | null) => { const i = g ? NAAC_ORDER.indexOf(g.trim().toUpperCase()) : -1; return i < 0 ? 0 : NAAC_ORDER.length - i }

/** Query-string URL on the interactive /colleges page with the same filters */
function interactiveHref(parts: FilterPart[]): string {
  const p = new URLSearchParams()
  for (const x of parts) {
    if (x.facet === "stream") p.set("stream", x.value)
    if (x.facet === "type") p.set("type", x.value)
    if (x.facet === "exam") p.set("exam", x.value)
  }
  const qs = p.toString()
  return qs ? `/colleges?${qs}` : "/colleges"
}

async function load(def: FilterPageDef) {
  // "Best" lists are ranked by a stated method: NAAC grade, then student rating, then name
  const matched = (await collegesForParts(def.parts)).sort((a, b) => naacRank(b.naac) - naacRank(a.naac) || b.rating - a.rating || a.name.localeCompare(b.name))
  const record = await getFilterRecord(def.parts)
  const auto = generateAutoContent(def.parts, matched)
  return {
    matched,
    record,
    h1: record?.h1 || `Best ${auto.h1}`,
    intro: scrubArticle(record?.intro || auto.intro),
    body: scrubArticle(record?.body || auto.body),
    faqs: record?.faqs?.length ? record.faqs : auto.faqs,
  }
}

export async function filterPageMetadata(def: FilterPageDef): Promise<Metadata> {
  const { record, h1, matched } = await load(def)
  const title = record?.meta_title || `${h1} ${ADMISSION_YEAR}: Fees, Cutoff & Admission`
  const description = record?.meta_description || `Compare the ${h1.replace(/^Best /, "best ")} for ${ADMISSION_YEAR} admission: ${matched.length} ${matched.length === 1 ? "college" : "colleges"} by fees, NAAC grade, entrance exams and hostels. Free counselling.`
  const meta = genMeta({ title, description, path: `/colleges/${def.slug}`, keywords: [h1.toLowerCase(), `${h1.toLowerCase()} fees`, `${h1.toLowerCase()} admission`] })
  // Thin listings (fewer than MIN_INDEXABLE colleges) are noindex so Google is not shown near-empty pages
  const owner = ownerPathFor(def)
  if (owner) return { ...meta, alternates: { ...meta.alternates, canonical: `${process.env.NEXT_PUBLIC_BASE_URL || "https://campuslelo.com"}${owner}` } }
  return matched.length < MIN_INDEXABLE ? { ...meta, robots: { index: false, follow: true } } : meta
}

export default async function FilterPageView({ def }: { def: FilterPageDef }) {
  const { matched, record, h1, intro, body, faqs } = await load(def)
  const shown = matched.slice(0, SHOWN)
  const sections = splitSections(body)
  const related = await relatedPages(def)
  const updated = record?.updated_on ? new Date(record.updated_on).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : null

  const breadcrumb = generateBreadcrumbSchema([
    { name: "Home", url: "/" }, { name: "Colleges", url: "/colleges" }, { name: h1, url: `/colleges/${def.slug}` },
  ])
  const itemList = generateItemListSchema(shown.slice(0, 10).map((c) => ({ name: c.name, url: collegeHref(c.slug), description: `${c.type} college, NAAC ${c.naac}` })))
  const faqSchema = faqs.length ? generateFAQSchema(faqs.map((f) => ({ question: f.q, answer: f.a }))) : null

  return (
    <div className="bg-surface min-h-screen">
      <script id="fp-breadcrumb" type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumb) }} />
      <script id="fp-itemlist" type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(itemList) }} />
      {faqSchema && <script id="fp-faq" type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(faqSchema) }} />}

      <div className="bg-[#011B40]">
        <div className="max-w-[calc(var(--container-7xl)+3rem)] mx-auto px-4 sm:px-6 py-8 sm:py-10">
          <nav aria-label="Breadcrumb" className="text-xs text-blue-200 mb-4 flex flex-wrap gap-1.5">
            <Link href="/" className="hover:text-white">Home</Link><span aria-hidden="true">›</span>
            <Link href="/colleges" className="hover:text-white">Colleges</Link><span aria-hidden="true">›</span>
            <span className="text-white" aria-current="page">{h1}</span>
          </nav>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white leading-tight">{h1} <span className="text-[#FB4312]">{ADMISSION_YEAR}</span></h1>
          <p className="mt-2 text-xs text-blue-200">Ranked by NAAC grade, then student rating; colleges with the same grade are listed A to Z.</p>
          <p className="mt-2 text-sm text-blue-100">{matched.length} {matched.length === 1 ? "college" : "colleges"} listed. Compare by fees, NAAC grade and accepted exams.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link href={interactiveHref(def.parts)} className="text-xs font-semibold bg-white text-[#012858] px-4 py-2 rounded-full hover:bg-orange-50">Filter &amp; sort these colleges →</Link>
            <Link href="/counselling" className="text-xs font-semibold bg-[#E0170F] text-white px-4 py-2 rounded-full hover:bg-[#C90D11]">Free counselling</Link>
          </div>
        </div>
      </div>

      <div className="max-w-[calc(var(--container-7xl)+3rem)] mx-auto px-4 sm:px-6 py-8 grid gap-8 lg:grid-cols-[1fr_300px]">
        <main className="min-w-0 space-y-6">
          <section className="bg-white rounded-2xl ring-1 ring-gray-200 shadow-sm overflow-hidden">
            <div className="border-b border-blue-100 bg-blue-50/70 px-5 py-3.5"><h2 className="text-xl font-extrabold text-[#012858]">About {h1}</h2></div>
            <div className="px-5 py-4">
              <RichContent text={intro} />
              <p className="text-xs text-gray-500 mt-2">{record?.updated_by ? <>Updated by <strong className="text-[#024692]">{record.updated_by}</strong>{updated && <> · {updated}</>}</> : "Figures are generated from our college data"}</p>
            </div>
          </section>

          <section aria-label={`List of ${h1}`} className="space-y-4">
            <h2 className="text-lg font-bold text-gray-900">List of {h1}</h2>
            {shown.map((c) => <CollegeRowCard key={c.slug} college={c} />)}
            {matched.length > SHOWN && (
              <Link href={interactiveHref(def.parts)} className="block text-center rounded-xl bg-[#012858] text-white font-bold text-sm py-3 hover:bg-[#024692]">
                View all {matched.length} colleges with filters →
              </Link>
            )}
          </section>

          {sections.intro && <section className="bg-white rounded-2xl ring-1 ring-gray-200 p-5"><RichContent text={sections.intro} /></section>}
          {sections.sections.map((s) => (
            <section key={s.id} className="bg-white rounded-2xl ring-1 ring-gray-200 shadow-sm overflow-hidden">
              <div className="border-b border-gray-100 px-5 py-3.5"><h2 className="font-bold text-gray-900">{s.title}</h2></div>
              <div className="px-5 py-4"><RichContent text={s.body} /></div>
            </section>
          ))}

          {faqs.length > 0 && (
            <section className="bg-white rounded-2xl ring-1 ring-gray-200 shadow-sm overflow-hidden">
              <div className="border-b border-gray-100 px-5 py-3.5"><h2 className="font-bold text-gray-900">Frequently Asked Questions</h2></div>
              <div className="px-5 divide-y divide-gray-100">
                {faqs.map((f, i) => (
                  <details key={i} className="group py-3" open={i === 0}>
                    <summary className="cursor-pointer list-none text-sm font-semibold text-gray-900 flex justify-between gap-4">{f.q}<span className="text-gray-400 group-open:rotate-180 transition-transform">⌄</span></summary>
                    <p className="text-sm text-gray-600 leading-relaxed mt-2">{f.a}</p>
                  </details>
                ))}
              </div>
            </section>
          )}
        </main>

        <aside className="space-y-5 lg:sticky lg:top-[calc(var(--leadbar-h,0px)+5rem)] lg:self-start">
          {related.length > 0 && (
            <div className="bg-white rounded-2xl ring-1 ring-gray-200 p-5">
              <h2 className="font-bold text-gray-900 mb-3 text-sm">Related searches</h2>
              <ul className="space-y-2">
                {related.map((r) => (
                  <li key={r.slug}><Link href={`/colleges/${r.slug}`} className="text-sm text-gray-700 hover:text-orange-600 hover:underline">{pageTitle(r.parts)} <span className="text-gray-400">({r.count})</span></Link></li>
                ))}
              </ul>
            </div>
          )}
          <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl p-5 text-white">
            <h2 className="font-bold mb-1 text-sm">Free shortlist</h2>
            <p className="text-orange-100 text-xs mb-3">Tell us your budget and exam score; a counsellor will shortlist colleges for you.</p>
            <Link href="/counselling" className="block text-center bg-white text-orange-600 font-bold text-sm rounded-xl py-2.5 hover:bg-orange-50">Book Free Session</Link>
          </div>
        </aside>
      </div>
    </div>
  )
}
