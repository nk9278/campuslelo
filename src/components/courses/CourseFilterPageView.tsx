import Link from "next/link"
import { Metadata } from "next"
import { generateMetadata as genMeta, generateBreadcrumbSchema, generateFAQSchema } from "@/lib/seo"
import { safeJsonLd } from "@/lib/jsonld"
import { scrubArticle } from "@/lib/verified"
import { splitSections } from "@/lib/collegeContent"
import { getAllCourses } from "@/lib/coursePages"
import { courseFilterPageMap, getCourseFilterRecord, type CourseFilterPageDef } from "@/lib/courseFilterPages"
import { courseTitle, filterCourses, generateCourseContent } from "@/lib/courseFilters"
import RichContent from "@/components/colleges/RichContent"
import CourseRowCard from "@/components/courses/CourseRowCard"
import { ADMISSION_YEAR } from "@/lib/site"

async function load(def: CourseFilterPageDef) {
  const matched = filterCourses(def.parts, await getAllCourses())
  const record = await getCourseFilterRecord(def.parts)
  const auto = generateCourseContent(def.parts, matched)
  return {
    matched,
    record,
    h1: record?.h1 || auto.h1,
    intro: scrubArticle(record?.intro || auto.intro),
    body: scrubArticle(record?.body || auto.body),
    faqs: record?.faqs?.length ? record.faqs : auto.faqs,
  }
}

function interactiveHref(def: CourseFilterPageDef): string {
  const p = new URLSearchParams()
  for (const x of def.parts) p.set(x.facet, x.value)
  return `/courses?${p}`
}

export async function courseFilterMetadata(def: CourseFilterPageDef): Promise<Metadata> {
  const { record, h1, matched } = await load(def)
  return genMeta({
    title: record?.meta_title || `Best ${h1} ${ADMISSION_YEAR}: Fees, Colleges & Admission`,
    description: record?.meta_description || `${h1}: compare ${matched.length} courses by fees, duration, eligibility and entrance exams. Free counselling on CampusLelo.`,
    path: `/courses/${def.slug}`,
    keywords: [h1.toLowerCase(), `${h1.toLowerCase()} fees`, `${h1.toLowerCase()} admission`],
  })
}

export default async function CourseFilterPageView({ def }: { def: CourseFilterPageDef }) {
  const { matched, record, h1, intro, body, faqs } = await load(def)
  const sections = splitSections(body)
  const related = [...(await courseFilterPageMap()).values()].filter((d) => d.slug !== def.slug).sort((a, b) => b.count - a.count).slice(0, 10)
  const updated = record?.updated_on ? new Date(record.updated_on).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : null
  const breadcrumb = generateBreadcrumbSchema([{ name: "Home", url: "/" }, { name: "Courses", url: "/courses" }, { name: h1, url: `/courses/${def.slug}` }])
  const faqSchema = faqs.length ? generateFAQSchema(faqs.map((f) => ({ question: f.q, answer: f.a }))) : null

  return (
    <div className="bg-surface min-h-screen">
      <script id="cf-breadcrumb" type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumb) }} />
      {faqSchema && <script id="cf-faq" type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(faqSchema) }} />}

      <div className="bg-[#011B40]">
        <div className="max-w-[calc(var(--container-7xl)+3rem)] mx-auto px-4 sm:px-6 py-8 sm:py-10">
          <nav aria-label="Breadcrumb" className="text-xs text-blue-200 mb-4 flex flex-wrap gap-1.5">
            <Link href="/" className="hover:text-white">Home</Link><span aria-hidden="true">›</span>
            <Link href="/courses" className="hover:text-white">Courses</Link><span aria-hidden="true">›</span>
            <span className="text-white" aria-current="page">{h1}</span>
          </nav>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white leading-tight">{h1} <span className="text-[#FB4312]">2026</span></h1>
          <p className="mt-2 text-sm text-blue-100">{matched.length} {matched.length === 1 ? "course" : "courses"} listed. Compare by fees, duration and entrance exams.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link href={interactiveHref(def)} className="text-xs font-semibold bg-white text-[#012858] px-4 py-2 rounded-full hover:bg-orange-50">Filter these courses →</Link>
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
              <p className="text-xs text-gray-500 mt-2">{record?.updated_by ? <>Updated by <strong className="text-[#024692]">{record.updated_by}</strong>{updated && <> · {updated}</>}</> : "Figures are generated from our course data"}</p>
            </div>
          </section>

          <section aria-label={`List of ${h1}`}>
            <h2 className="text-lg font-bold text-gray-900 mb-4">List of {h1}</h2>
            <div className="grid grid-cols-1 gap-4">
              {matched.map((c) => <CourseRowCard key={c.slug} course={c} />)}
            </div>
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
                  <li key={r.slug}><Link href={`/courses/${r.slug}`} className="text-sm text-gray-700 hover:text-orange-600 hover:underline">{courseTitle(r.parts)} <span className="text-gray-400">({r.count})</span></Link></li>
                ))}
              </ul>
            </div>
          )}
          <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl p-5 text-white">
            <h2 className="font-bold mb-1 text-sm">Not sure which course?</h2>
            <p className="text-orange-100 text-xs mb-3">A counsellor will match courses to your marks, budget and interests.</p>
            <Link href="/counselling" className="block text-center bg-white text-orange-600 font-bold text-sm rounded-xl py-2.5 hover:bg-orange-50">Book Free Session</Link>
          </div>
        </aside>
      </div>
    </div>
  )
}
