import Link from "next/link"
import { Metadata } from "next"
import { generateMetadata as genMeta, generateBreadcrumbSchema, generateFAQSchema } from "@/lib/seo"
import { safeJsonLd } from "@/lib/jsonld"
import { scrubArticle } from "@/lib/verified"
import { splitSections } from "@/lib/collegeContent"
import { exams } from "@/data/exams"
import { examFilterPageMap, getExamFilterRecord, type ExamFilterPageDef } from "@/lib/examFilterPages"
import { examTitle, filterExams, generateExamContent } from "@/lib/examFilters"
import RichContent from "@/components/colleges/RichContent"
import ExamCard from "@/components/exams/ExamCard"

async function load(def: ExamFilterPageDef) {
  const matched = filterExams(def.parts, exams)
  const record = await getExamFilterRecord(def.parts)
  const auto = generateExamContent(def.parts, matched)
  return {
    matched,
    record,
    h1: record?.h1 || auto.h1,
    intro: scrubArticle(record?.intro || auto.intro),
    body: scrubArticle(record?.body || auto.body),
    faqs: record?.faqs?.length ? record.faqs : auto.faqs,
  }
}

export async function examFilterMetadata(def: ExamFilterPageDef): Promise<Metadata> {
  const { record, h1, matched } = await load(def)
  return genMeta({
    title: record?.meta_title || `${h1} 2026: Dates, Eligibility & Registration`,
    description: record?.meta_description || `${h1} 2026: dates, eligibility and official links for ${matched.length} entrance exams. Free counselling on CampusLelo.`,
    path: `/exams/${def.slug}`,
    keywords: [h1.toLowerCase(), `${h1.toLowerCase()} dates`, `${h1.toLowerCase()} 2026`],
  })
}

export default async function ExamFilterPageView({ def }: { def: ExamFilterPageDef }) {
  const { matched, record, h1, intro, body, faqs } = await load(def)
  const sections = splitSections(body)
  const related = [...examFilterPageMap().values()].filter((d) => d.slug !== def.slug).sort((a, b) => b.count - a.count).slice(0, 10)
  const params = new URLSearchParams(def.parts.map((p) => [p.facet, p.value]))
  const updated = record?.updated_on ? new Date(record.updated_on).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : null
  const breadcrumb = generateBreadcrumbSchema([{ name: "Home", url: "/" }, { name: "Entrance Exams", url: "/exams" }, { name: h1, url: `/exams/${def.slug}` }])
  const faqSchema = faqs.length ? generateFAQSchema(faqs.map((f) => ({ question: f.q, answer: f.a }))) : null

  return (
    <div className="bg-surface min-h-screen">
      <script id="ef-breadcrumb" type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumb) }} />
      {faqSchema && <script id="ef-faq" type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(faqSchema) }} />}

      <div className="bg-[#011B40]">
        <div className="max-w-[calc(var(--container-7xl)+3rem)] mx-auto px-4 sm:px-6 py-8 sm:py-10">
          <nav aria-label="Breadcrumb" className="text-xs text-blue-200 mb-4 flex flex-wrap gap-1.5">
            <Link href="/" className="hover:text-white">Home</Link><span aria-hidden="true">›</span>
            <Link href="/exams" className="hover:text-white">Entrance Exams</Link><span aria-hidden="true">›</span>
            <span className="text-white" aria-current="page">{h1}</span>
          </nav>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white leading-tight">{h1} <span className="text-[#FB4312]">2026</span></h1>
          <p className="mt-2 text-sm text-blue-100">{matched.length} {matched.length === 1 ? "exam" : "exams"} listed with dates, eligibility and official links.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link href={`/exams?${params}`} className="text-xs font-semibold bg-white text-[#012858] px-4 py-2 rounded-full hover:bg-orange-50">Filter these exams →</Link>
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
              <p className="text-xs text-gray-500 mt-2">{record?.updated_by ? <>Updated by <strong className="text-[#024692]">{record.updated_by}</strong>{updated && <> · {updated}</>}</> : "Figures are generated from our exam data"}</p>
            </div>
          </section>

          <section aria-label={`List of ${h1}`} className="space-y-4">
            <h2 className="text-lg font-bold text-gray-900">List of {h1}</h2>
            {matched.map((e) => <ExamCard key={e.id} exam={e} />)}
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
                  <li key={r.slug}><Link href={`/exams/${r.slug}`} className="text-sm text-gray-700 hover:text-orange-600 hover:underline">{examTitle(r.parts)} <span className="text-gray-400">({r.count})</span></Link></li>
                ))}
              </ul>
            </div>
          )}
          <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl p-5 text-white">
            <h2 className="font-bold mb-1 text-sm">Not sure which exam?</h2>
            <p className="text-orange-100 text-xs mb-3">A counsellor will match exams to your target colleges and profile.</p>
            <Link href="/counselling" className="block text-center bg-white text-orange-600 font-bold text-sm rounded-xl py-2.5 hover:bg-orange-50">Book Free Session</Link>
          </div>
        </aside>
      </div>
    </div>
  )
}
