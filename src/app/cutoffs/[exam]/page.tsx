import { Metadata } from "next"
import { notFound } from "next/navigation"
import Link from "next/link"
import { generateMetadata as genMeta, generateBreadcrumbSchema, generateFAQSchema } from "@/lib/seo"
import { safeJsonLd } from "@/lib/jsonld"
import { scrubArticle } from "@/lib/verified"
import { splitSections } from "@/lib/collegeContent"
import { getAllCutoffs, examLabel, latestRows, type CutoffRow } from "@/lib/cutoffData"
import { cutoffCandidateKeys, cutoffPart, generateCutoffContent } from "@/lib/cutoffFilters"
import type { FilterContentRecord } from "@/lib/filterContent"
import { slugValue } from "@/lib/filterContent"
import RichContent from "@/components/colleges/RichContent"
import CutoffCard from "@/components/cutoffs/CutoffCard"

export const revalidate = 300

interface Props { params: Promise<{ exam: string }> }

async function rowsFor(examSlug: string): Promise<CutoffRow[]> {
  const all = await getAllCutoffs()
  return all.filter((r) => slugValue(r.exam) === examSlug)
}

export async function generateStaticParams() {
  const all = await getAllCutoffs()
  return [...new Set(all.map((r) => slugValue(r.exam)))].map((exam) => ({ exam }))
}

async function record(label: string): Promise<FilterContentRecord | null> {
  const keys = cutoffCandidateKeys([cutoffPart("exam", label)])
  try {
    const { createAdminClient } = await import("@/lib/db/client")
    const { data } = await createAdminClient().from("filter_content")
      .select("filter_key,h1,meta_title,meta_description,intro,body,faqs,updated_by,updated_at").in("filter_key", keys).eq("status", "published")
    const r = (data ?? []).find((x: { filter_key: string }) => x.filter_key === keys[0]) as (FilterContentRecord & { updated_at?: string }) | undefined
    return r ? { ...r, updated_on: r.updated_at ?? null } : null
  } catch { return null }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { exam } = await params
  const rows = await rowsFor(exam)
  if (!rows.length) return {}
  const label = examLabel(rows[0].exam)
  const rec = await record(label)
  const colleges = new Set(rows.map((r) => r.collegeName)).size
  return genMeta({
    title: rec?.meta_title || `${label} Cutoff 2026: College-wise & Category-wise Cutoffs`,
    description: rec?.meta_description || `${label} cutoffs for ${colleges} colleges, for 2027 admission: official closing and minimum cutoffs by category, each linked to its source. Check your chances with the cutoff finder.`,
    path: `/cutoffs/${exam}`,
    keywords: [`${label.toLowerCase()} cutoff 2026`, `${label.toLowerCase()} cutoff`, `${label.toLowerCase()} college wise cutoff`, `${label.toLowerCase()} category wise cutoff`],
  })
}

export default async function ExamCutoffPage({ params }: Props) {
  const { exam } = await params
  const rows = await rowsFor(exam)
  if (!rows.length) notFound()
  const label = examLabel(rows[0].exam)
  const latest = latestRows(rows).sort((a, b) => Number(b.verified) - Number(a.verified) || (b.value ?? -1) - (a.value ?? -1))
  const parts = [cutoffPart("exam", label)]
  const auto = generateCutoffContent(parts, latest)
  const rec = await record(label)
  const h1 = rec?.h1 || `${label} Cutoff 2026`
  const intro = scrubArticle(rec?.intro || auto.intro)
  const body = splitSections(scrubArticle(rec?.body || auto.body))
  const faqs = rec?.faqs?.length ? rec.faqs : auto.faqs
  const older = rows.length - latest.length

  const breadcrumb = generateBreadcrumbSchema([{ name: "Home", url: "/" }, { name: "Cutoffs", url: "/cutoffs" }, { name: h1, url: `/cutoffs/${exam}` }])
  const faqSchema = faqs.length ? generateFAQSchema(faqs.map((f) => ({ question: f.q, answer: f.a }))) : null

  return (
    <div className="bg-surface min-h-screen">
      <script id="ec-breadcrumb" type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumb) }} />
      {faqSchema && <script id="ec-faq" type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(faqSchema) }} />}

      <div className="bg-[#011B40]">
        <div className="max-w-[calc(var(--container-7xl)+3rem)] mx-auto px-4 sm:px-6 py-8 sm:py-10">
          <nav aria-label="Breadcrumb" className="text-xs text-blue-200 mb-4 flex flex-wrap gap-1.5">
            <Link href="/" className="hover:text-white">Home</Link><span aria-hidden="true">›</span>
            <Link href="/cutoffs" className="hover:text-white">Cutoffs</Link><span aria-hidden="true">›</span>
            <span className="text-white" aria-current="page">{h1}</span>
          </nav>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white leading-tight">{h1}</h1>
          <p className="mt-2 text-sm text-blue-100">{latest.length} latest cutoff figures across {new Set(latest.map((r) => r.collegeName)).size} colleges, each with its source.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link href={`/cutoff-finder?exam=${encodeURIComponent(rows[0].exam)}`} className="text-xs font-semibold bg-[#E0170F] text-white px-4 py-2 rounded-full hover:bg-[#C90D11]">Check your {label} chances →</Link>
            <Link href={`/cutoffs?exam=${encodeURIComponent(label)}`} className="text-xs font-semibold bg-white text-[#012858] px-4 py-2 rounded-full hover:bg-orange-50">Filter all {label} cutoffs</Link>
          </div>
        </div>
      </div>

      <div className="max-w-[calc(var(--container-7xl)+3rem)] mx-auto px-4 sm:px-6 py-8 space-y-6">
        <section className="bg-white rounded-2xl ring-1 ring-gray-200 shadow-sm overflow-hidden">
          <div className="border-b border-blue-100 bg-blue-50/70 px-5 py-3.5"><h2 className="text-xl font-extrabold text-[#012858]">About the {label} cutoff</h2></div>
          <div className="px-5 py-4"><RichContent text={intro} /></div>
        </section>

        <section aria-label={`${label} cutoffs by college`} className="space-y-3">
          <h2 className="text-lg font-bold text-gray-900">{label} cutoff by college (latest year)</h2>
          {latest.map((r) => <CutoffCard key={r.id} r={r} />)}
          {older > 0 && <p className="text-xs text-gray-500">{older} older-year figures are on the <Link href={`/cutoffs?exam=${encodeURIComponent(label)}`} className="text-[#024692] underline">full {label} cutoff list</Link>.</p>}
        </section>

        {body.sections.filter((s) => !/table/i.test(s.title)).map((s) => (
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
      </div>
    </div>
  )
}
