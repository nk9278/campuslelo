import { Metadata } from "next"
import Link from "next/link"
import { generateMetadata as genMeta, generateBreadcrumbSchema, generateFAQSchema } from "@/lib/seo"
import InlineLeadForm from "@/components/leads/InlineLeadForm"
import ScholarshipSubscribe from "@/components/leads/ScholarshipSubscribe"
import { Suspense } from "react"
import ScholarshipListing from "@/components/scholarships/ScholarshipListing"
import { safeJsonLd } from "@/lib/jsonld"

export const metadata: Metadata = genMeta({
  title: "Scholarships 2026: MahaDBT, NSP & Merit Scholarships | CampusLelo",
  description: "College scholarships 2026. MahaDBT, NSP, EBC, OBC & merit. Eligibility, amounts, deadlines & direct application links. Get WhatsApp alerts free.",
  path: "/scholarships",
  keywords: [
    "mahadbt scholarship 2026",
    "ebc scholarship maharashtra 2026"],
})


const faqs = [
  {
    question: "How do I apply for MahaDBT scholarship 2026?",
    answer: "Apply at mahadbt.maharashtra.gov.in. Steps: (1) Register with Aadhaar + mobile. (2) Choose your scheme (Freeship, OBC, SC/ST Post-Matric). (3) Upload documents: Caste certificate, income certificate, 12th marksheet, college admission letter, bank passbook (student's name). (4) Submit before September 30, 2026. Process at nearest Maha e-Seva centre if online help needed.",
  },
  {
    question: "Can engineering students get scholarship in India?",
    answer: "Yes: multiple scholarships available across India engineering students 2026: (1) MahaDBT Freeship: full fee waiver for EBC students. (2) OBC Scholarship: ₹2,000–5,000/year for OBC/VJNT/NT students. (3) SC/ST Post-Matric: full fees + monthly maintenance. (4) NSP Central Sector Scheme, ₹10,000–20,000/year for merit students. (5) COEP Merit Scholarship, ₹25,000–50,000/year for top performers.",
  },
  {
    question: "What scholarships are available for MBA students in India?",
    answer: "Scholarships for MBA students in India 2026: (1) Symbiosis Scholarship, 25%–100% fee waiver for top SNAP ranks. (2) Aditya Birla Scholarship for CAT top 20 rankers. (3) MahaDBT OBC/SC/ST, available for MBA courses too. (4) Many Pune MBA colleges like BIMM and MAEER's offer need-based freeships internally. Contact your college's scholarship cell after admission.",
  },
  {
    question: "What documents are needed for MahaDBT scholarship?",
    answer: "Documents required for MahaDBT 2026: (1) Aadhaar card (mandatory). (2) Caste certificate (for OBC/SC/ST) or income certificate (for EBC/Freeship). (3) Domicile certificate (Maharashtra). (4) Last qualifying exam marksheet. (5) Current year college admission letter + fee receipt. (6) Bank account details (student's own account: must be linked to Aadhaar). (7) Passport-size photo. Note: Bank account must be in student's name, not parent's.",
  },
  {
    question: "What is the income limit for MahaDBT Freeship 2026?",
    answer: "MahaDBT Freeship (Tuition Fee Waiver) income limit: Family annual income must be below ₹8 LPA (₹8 lakh per annum) for EBC Freeship. SC/ST Post-Matric scholarship: family income below ₹2.5 LPA. OBC scholarship: family income below ₹8 LPA. NSP Central Sector Scheme: family income below ₹4.5 LPA. Submit income certificate from Tehsildar/SDO office for verification.",
  },
]

export default function ScholarshipsPage() {
  const breadcrumb = generateBreadcrumbSchema([
    { name: "Home", url: "/" },
    { name: "Scholarships", url: "/scholarships" },
  ])
  const faqSchema = generateFAQSchema(faqs)


  return (
    <>
      <script id="breadcrumb" type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumb) }} />
      <script id="faq-schema" type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(faqSchema) }} />

      <div className="bg-surface min-h-screen">
        <h1 className="sr-only">Scholarships 2026</h1>
        <Suspense fallback={<div className="max-w-[calc(var(--container-7xl)+6rem)] mx-auto px-5 sm:px-8 lg:px-12 py-16 text-sm text-gray-500">Loading scholarships…</div>}>
          <ScholarshipListing />
        </Suspense>

        <div className="max-w-[calc(var(--container-7xl)+3rem)] mx-auto px-4 sm:px-6 py-10 space-y-10">

          {/* WhatsApp alert banner */}
          <div className="bg-green-50 border border-green-100 rounded-2xl p-5 flex flex-col gap-4">
            <div>
              <h2 className="font-extrabold text-gray-900 text-sm mb-1">
                🔔 Get Scholarship Alerts Instantly on WhatsApp
              </h2>
              <p className="text-xs text-gray-500">New scholarship deadlines, NSP updates, MahaDBT notifications, delivered to your phone.</p>
            </div>
            <div className="w-full min-w-0">
              <InlineLeadForm context="scholarship_alert" />
            </div>
          </div>

          {/* Quick tips */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6">
            <h2 className="font-extrabold text-gray-900 text-lg mb-4">📋 Scholarship Application Tips for 2026</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-gray-600">
              {[
                "Apply for MahaDBT on day 1 of college, seats and processing time matter.",
                "Get income certificate from Tehsildar office, college officer cannot issue it.",
                "Bank account must be in YOUR name and linked to Aadhaar.",
                "You can apply for multiple scholarships simultaneously.",
                "NSP and MahaDBT are separate portals, apply to both independently.",
                "Keep all original documents; colleges verify before forwarding applications.",
                "SC/ST students get fee waiver automatically at government colleges, still register.",
                "Renewal is required every year, don't miss annual renewal deadlines.",
              ].map((tip, i) => (
                <div key={i} className="flex gap-2 items-start">
                  <span className="text-orange-500 font-bold shrink-0">{i + 1}.</span>
                  <span>{tip}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Scholarship WhatsApp Alert */}
          <ScholarshipSubscribe />

          {/* FAQ */}
          <div>
            <h2 className="text-xl font-extrabold text-gray-900 mb-5">FAQ: Scholarships for College Students</h2>
            <div className="space-y-3">
              {faqs.map((faq) => (
                <details key={faq.question} className="bg-white rounded-2xl border border-gray-100 px-5 py-4 group">
                  <summary className="font-semibold text-gray-900 text-sm cursor-pointer list-none flex items-center justify-between gap-2">
                    {faq.question}
                    <span className="text-orange-500 text-lg group-open:rotate-45 transition-transform shrink-0">+</span>
                  </summary>
                  <p className="text-sm text-gray-600 mt-3 leading-relaxed">{faq.answer}</p>
                </details>
              ))}
            </div>
          </div>

          {/* CTA */}
          <div className="bg-gradient-to-r from-[#011B40] to-[#024692] rounded-2xl p-6 text-center">
            <h2 className="text-xl font-extrabold text-white mb-2">Need Help with Scholarship Application?</h2>
            <p className="text-gray-300 text-sm mb-4">Our counsellors help college students complete MahaDBT, NSP, and college scholarship applications, completely free.</p>
            <div className="flex flex-wrap gap-3 justify-center">
              <Link href="/counselling" className="bg-orange-500 hover:bg-orange-600 text-white font-bold px-6 py-3 rounded-xl text-sm transition-colors">
                Book Free Counselling
              </Link>
              <Link href="/colleges" className="bg-white/10 hover:bg-white/20 text-white font-semibold px-6 py-3 rounded-xl text-sm transition-colors border border-white/20">
                Browse Colleges
              </Link>
            </div>
          </div>

        </div>
      </div>
    </>
  )
}
