import { Metadata } from "next"
import { Suspense } from "react"
import { generateMetadata as genMeta, generateBreadcrumbSchema, generateFAQSchema } from "@/lib/seo"
import { safeJsonLd } from "@/lib/jsonld"
import { getAllCutoffs, latestRows } from "@/lib/cutoffData"
import CutoffFinder from "@/components/cutoffs/CutoffFinder"
import { ToolHeader, MoreTools } from "@/components/tools/ToolLayout"

export const revalidate = 300

export const metadata: Metadata = genMeta({
  title: "Cutoff Finder 2026: Which Colleges Can I Get with My Percentile or Rank?",
  description: "Enter your CAT, XAT, MAH-CET, MHT-CET, JEE or NEET percentile, score or rank and category. See the colleges whose published 2026 cutoffs you clear, are close to, or fall below, with sources.",
  path: "/cutoff-finder",
  keywords: ["cutoff finder", "college predictor 2026", "cat percentile college predictor", "which iim can i get", "mba college predictor", "rank predictor college", "percentile college finder"],
})

const faqs = [
  { question: "How does the cutoff finder work?", answer: "It compares your percentile, score or rank with the latest published cutoff for each college, for the same exam and category, and groups colleges into clear, close and below." },
  { question: "Is clearing a minimum percentile enough for admission?", answer: "No. A minimum percentile only makes you eligible for the interview shortlist. Final selection also uses the interview, academics, work experience and diversity, and actual calls usually go higher." },
  { question: "Where do the cutoffs come from?", answer: "From institute and counselling-body notices, or from at least two independent reports that agree. Each result shows its source, and older figures without a source are marked unverified." },
]

export default async function CutoffFinderPage() {
  const rows = latestRows(await getAllCutoffs())
  const breadcrumb = generateBreadcrumbSchema([{ name: "Home", url: "/" }, { name: "Cutoffs", url: "/cutoffs" }, { name: "Cutoff Finder", url: "/cutoff-finder" }])
  return (
    <div className="bg-surface min-h-screen">
      <script id="cf-breadcrumb" type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumb) }} />
      <script id="cf-faq" type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(generateFAQSchema(faqs)) }} />
      <div className="max-w-[calc(var(--container-7xl)+6rem)] mx-auto px-5 sm:px-8 lg:px-12 py-8">
        <ToolHeader
          title="Cutoff finder 2026"
          intro="Enter your exam, category and percentile, score or rank. See which colleges’ published cutoffs you clear, using sourced figures only."
          crumbs={[{ label: "Cutoffs", href: "/cutoffs" }, { label: "Cutoff finder" }]}
          badge="Sourced cutoffs only"
        />
        <Suspense fallback={<div className="py-16 text-sm text-gray-500">Loading…</div>}>
          <CutoffFinder rows={rows} />
        </Suspense>
        <section className="mt-6 rounded-2xl bg-white p-5 ring-1 ring-gray-200">
          <h2 className="font-bold text-gray-900 mb-2">Frequently Asked Questions</h2>
          <div className="divide-y divide-gray-100">
            {faqs.map((f) => (
              <details key={f.question} className="group py-3">
                <summary className="cursor-pointer list-none text-sm font-semibold text-gray-900">{f.question}</summary>
                <p className="mt-2 text-sm text-gray-600 leading-relaxed">{f.answer}</p>
              </details>
            ))}
          </div>
        </section>
        <MoreTools current="/cutoff-finder" />
      </div>
    </div>
  )
}
