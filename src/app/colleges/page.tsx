import { Metadata } from "next"
import { collegeHref } from "@/lib/collegeHref"
import { Suspense } from "react"
import { generateMetadata as genMeta, generateBreadcrumbSchema, generateFAQSchema, generateItemListSchema } from "@/lib/seo"
import Link from "next/link"
import CollegeGrid from "@/components/colleges/CollegeGrid"
import CollegeListFallback from "@/components/colleges/CollegeListFallback"
import CollegesHeroSearch from "@/components/colleges/CollegesHeroSearch"
import { colleges } from "@/data/colleges"
import { safeJsonLd } from "@/lib/jsonld"
import { ADMISSION_YEAR } from "@/lib/site"

export const metadata: Metadata = genMeta({
  title: `Best Colleges in India ${ADMISSION_YEAR}: Compare by Stream, City & Fees`,
  description: "Browse colleges across India by stream, city, state, exam and fees: engineering, MBA, medical, law, design, pharmacy and more. Compare and shortlist free.",
  path: "/colleges",
  keywords: [
    "colleges in india", "engineering colleges in india", "mba colleges in india",
    "medical colleges in india", "top colleges in india 2026", "colleges in india with fees",
    "naac a+ colleges india", "nirf ranked colleges india", "college list by state",
  ],
})

const listingFaqs = [
  { question: "How do I find colleges in my city or state?", answer: "Use the Cities and States filters on this page, then add a stream, course, exam or fee range. The heading and text above the list update for every combination you select." },
  { question: "Which entrance exam is needed for admission?", answer: "It depends on the course: JEE Main or a state CET for engineering, NEET for medical, CAT, XAT or a state MBA CET for MBA, CLAT or an institute test for law. Filter by Exam to see colleges accepting a specific test." },
  { question: "Are fees and cutoffs on this page final?", answer: "Fees, cutoffs and seat numbers change every year. Use the listing to shortlist, then confirm the latest figures on each college's official website before applying." },
]

export default function CollegesPage() {
  const breadcrumb = generateBreadcrumbSchema([
    { name: "Home", url: "/" },
    { name: "Colleges in India", url: "/colleges" },
  ])
  const faqSchema = generateFAQSchema(listingFaqs)
  const topColleges = colleges.slice(0, 10)
  const itemList = generateItemListSchema(
    topColleges.map(c => ({ name: c.name, url: collegeHref(c.slug), description: `${c.type} college, NAAC ${c.naac}` }))
  )

  return (
    <>
      <script id="breadcrumb" type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumb) }} />
      <script id="faq-schema" type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(faqSchema) }} />
      <script id="item-list" type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(itemList) }} />
      <div className="bg-surface min-h-screen">
        {/* Page Header: compact, headline and search side by side */}
        <div className="bg-[#011B40]">
          <div className="max-w-[calc(var(--container-7xl)+3rem)] mx-auto px-4 sm:px-6 py-8 sm:py-11">
            <nav aria-label="Breadcrumb" className="text-xs text-blue-200 mb-4 flex gap-1.5">
              <Link href="/" className="hover:text-white">Home</Link>
              <span aria-hidden="true">›</span>
              <span className="text-white" aria-current="page">Colleges in India</span>
            </nav>

            <div className="grid gap-4 lg:grid-cols-[1fr_1fr] lg:items-center lg:gap-10">
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white leading-tight">
                  All Colleges in India <span className="text-[#FB4312]">2026</span>
                </h1>
                <p className="mt-2 text-sm text-blue-100 max-w-xl leading-relaxed">
                  Compare colleges across India by stream, city, state, fees, NAAC grade and accepted exams.
                </p>
              </div>
              <CollegesHeroSearch />
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-blue-200">Explore:</span>
              {["Engineering", "MBA", "Medical", "Law", "Design", "Pharmacy", "Commerce", "Science"].map(s => (
                <Link key={s} href={`/colleges?stream=${encodeURIComponent(s)}`}
                  className="text-xs font-semibold bg-white/10 text-white ring-1 ring-white/15 hover:bg-white hover:text-[#012858] px-3 py-1.5 rounded-full transition-colors">
                  {s} Colleges →
                </Link>
              ))}
            </div>
          </div>
        </div>

        <Suspense fallback={<CollegeListFallback />}>
          <CollegeGrid />
        </Suspense>

        {/* GEO + FAQ Section */}
        <section className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Frequently Asked Questions: Colleges in India 2026</h2>
          <div className="space-y-4">
            {listingFaqs.map((faq, i) => (
              <div key={i} className="bg-white rounded-xl border border-gray-200 p-5">
                <h3 className="font-semibold text-gray-900 text-sm mb-2">{faq.question}</h3>
                <p className="text-sm text-gray-600 leading-relaxed">{faq.answer}</p>
              </div>
            ))}
          </div>

          {/* Related searches */}
          <div className="mt-10">
            <h2 className="text-base font-semibold text-gray-700 mb-4">Related Searches</h2>
            <div className="flex flex-wrap gap-2">
              {[
                { label: "Engineering Colleges", href: "/colleges?stream=Engineering" },
                { label: "MBA Colleges", href: "/colleges?stream=MBA" },
                { label: "Medical Colleges", href: "/colleges?stream=Medical" },
                { label: "Law Colleges", href: "/colleges?stream=Law" },
                { label: "Government Colleges", href: "/colleges?type=Government" },
                { label: "Colleges with Hostel", href: "/colleges?hostel=1" },
                { label: "JEE Main Colleges", href: "/colleges?exam=JEE%20Main" },
                { label: "CAT Colleges", href: "/colleges?exam=CAT" },
              ].map(link => (
                <Link key={link.href} href={link.href}
                  className="px-3 py-1.5 rounded-full border border-gray-200 text-gray-600 text-sm hover:bg-gray-50 transition-colors">
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        </section>
      </div>
    </>
  )
}
