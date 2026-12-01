import { Metadata } from "next"
import { Suspense } from "react"
import { generateMetadata as genMeta, generateBreadcrumbSchema } from "@/lib/seo"
import { safeJsonLd } from "@/lib/jsonld"
import { getAllCutoffs } from "@/lib/cutoffData"
import CutoffListing from "@/components/cutoffs/CutoffListing"

export const revalidate = 300

export const metadata: Metadata = genMeta({
  title: "Cutoff 2026: CAT, XAT, MAH-CET, JEE, NEET College Cutoffs | CampusLelo",
  description: "College-wise cutoffs 2026 across India with sources: IIM CAT 2025 minimum percentiles, MBA shortlist cut-offs, MHT-CET, JEE and NEET. Filter by exam, category, year and state, or use the cutoff finder.",
  path: "/cutoffs",
  keywords: ["cutoff 2026", "cat cutoff 2026", "iim cutoff 2026", "mba cutoff 2026", "xat cutoff 2026", "mht-cet cutoff 2026", "neet cutoff 2026", "jee main cutoff 2026", "college cutoff india"],
})

export default async function CutoffsPage() {
  const rows = await getAllCutoffs()
  const breadcrumb = generateBreadcrumbSchema([{ name: "Home", url: "/" }, { name: "Cutoffs", url: "/cutoffs" }])
  return (
    <div className="bg-surface min-h-screen">
      <script id="cutoffs-breadcrumb" type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumb) }} />
      <h1 className="sr-only">College Cutoffs 2026</h1>
      <Suspense fallback={<div className="max-w-[calc(var(--container-7xl)+6rem)] mx-auto px-5 sm:px-8 lg:px-12 py-16 text-sm text-gray-500">Loading cutoffs…</div>}>
        <CutoffListing rows={rows} />
      </Suspense>
    </div>
  )
}
