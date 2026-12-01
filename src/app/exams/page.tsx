import { Metadata } from "next"
import { generateMetadata as genMeta, generateBreadcrumbSchema } from "@/lib/seo"
import { exams } from "@/data/exams"
import { mbaExams } from "@/data/mba/exams"
import { Suspense } from "react"
import ExamListing from "@/components/exams/ExamListing"
import Link from "next/link"
import { safeJsonLd } from "@/lib/jsonld"

export const metadata: Metadata = genMeta({
  title: "Entrance Exam Calendar 2026: JEE, NEET, CAT, MHT-CET & More",
  description: "Entrance exam schedule 2026 for college admissions across India. Dates for JEE Main, NEET, CAT, MHT-CET, SNAP, MAT and more, with registration deadlines, eligibility and official websites.",
  path: "/exams",
  keywords: ["entrance exams india 2026", "jee main 2026", "neet 2026", "cat 2026", "mht-cet 2026", "snap 2026"],
})

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "https://campuslelo.com"

// Parse "Apr 20 – May 15, 2026" → ISO date (returns start date)
function parseExamDate(dateStr: string): string | undefined {
  if (!dateStr) return undefined
  const match = dateStr.match(/(\w+ \d+(?:–\d+)?,? \d{4})/)
  if (!match) return undefined
  const clean = match[1].replace(/–\d+/, "").trim()
  const d = new Date(clean)
  return isNaN(d.getTime()) ? undefined : d.toISOString().split("T")[0]
}

export default function ExamsPage() {
  const breadcrumb = generateBreadcrumbSchema([
    { name: "Home", url: BASE_URL },
    { name: "Entrance Exams", url: `${BASE_URL}/exams` },
  ])

  // Schema.org Event array — only exams with a confirmed, parseable date.
  // (Never emit a placeholder startDate: that would be fabricated structured data.)
  const datedExams = exams
    .map((exam) => ({ exam, startDate: parseExamDate(exam.examDate) }))
    .filter((x): x is { exam: typeof exams[number]; startDate: string } => Boolean(x.startDate))
  const eventListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Entrance Exam Calendar 2026",
    description: "Entrance exams for college admissions in India with confirmed dates",
    numberOfItems: datedExams.length,
    itemListElement: datedExams.map(({ exam, startDate }, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      item: {
        "@context": "https://schema.org",
        "@type": "Event",
        name: `${exam.name} ${startDate.slice(0, 4)}: ${exam.fullName}`,
        description: exam.description,
        url: exam.website,
        organizer: {
          "@type": "Organization",
          name: exam.conductedBy,
        },
        startDate,
        eventStatus: "https://schema.org/EventScheduled",
        eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
        location: {
          "@type": "Place",
          name: exam.level === "State" ? "Maharashtra" : "India",
          address: { "@type": "PostalAddress", addressCountry: "IN" },
        },
        audience: {
          "@type": "Audience",
          audienceType: "Students applying to colleges in India",
        },
      },
    })),
  }

  return (
    <div className="bg-surface min-h-screen">
      <script id="exams-breadcrumb" type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumb) }} />
      <script id="exams-events" type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(eventListSchema) }} />

      <h1 className="sr-only">Entrance Exam Calendar 2026</h1>
      <Suspense fallback={<div className="max-w-[calc(var(--container-7xl)+6rem)] mx-auto px-5 sm:px-8 lg:px-12 py-16 text-sm text-gray-500">Loading exams…</div>}>
        <ExamListing exams={exams} />
      </Suspense>

      <div className="max-w-[calc(var(--container-7xl)+6rem)] mx-auto px-5 sm:px-8 lg:px-12 pb-8">
        <section className="mb-8 bg-white rounded-2xl border border-gray-100 p-5">
          <h2 className="text-lg font-bold text-gray-900 mb-1">MBA & PGDM entrance exam guides</h2>
          <p className="text-sm text-gray-600 mb-4">Dates, eligibility, pattern, syllabus, score-vs-percentile and verified accepting colleges for each exam, with official sources.</p>
          <div className="flex flex-wrap gap-2">
            {mbaExams.map((e) => (
              <Link key={e.slug} href={`/exams/${e.slug}`} className="px-3 py-1.5 rounded-full border border-gray-200 text-sm text-gray-700 hover:border-orange-300 hover:text-orange-600">
                {e.name}
              </Link>
            ))}
            <Link href="/mba-vs-pgdm" className="px-3 py-1.5 rounded-full bg-orange-50 text-sm font-semibold text-orange-700 hover:bg-orange-100">MBA vs PGDM</Link>
          </div>
        </section>
        {/* CTA */}
        <div className="mt-10 bg-gradient-to-r from-[#011B40] to-[#024692] rounded-2xl p-7 text-center">
          <h2 className="text-xl font-bold text-white mb-2">Not sure which exam to appear for?</h2>
          <p className="text-gray-400 mb-5">Let our AI analyze your profile and tell you which exams to focus on for your dream college.</p>
          <Link
            href="/ai-finder"
            className="inline-flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-semibold px-6 py-3 rounded-xl transition-colors"
          >
            Get AI Guidance
          </Link>
        </div>
      </div>
    </div>
  )
}
