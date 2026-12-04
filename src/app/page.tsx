import { Metadata } from "next"
import Link from "next/link"
import dynamic from "next/dynamic"
import { ADMISSION_YEAR } from "@/lib/site"

// ── Critical above-fold sections (server-render immediately) ──────────────────
import HeroSection from "@/components/home/HeroSection"
import { programAdmissions } from "@/data/mba/programAdmissions"
import { publishedCutoffs } from "@/data/mba/cutoffs"
import { mbaExams } from "@/data/mba/exams"
import StreamCourseFinder from "@/components/home/StreamCourseFinder"
import ExamGuidesBand from "@/components/home/ExamGuidesBand"
import ExploreCards from "@/components/home/ExploreCards"
import FindNearYou from "@/components/home/FindNearYou"
import Testimonials from "@/components/home/Testimonials"
import { ToolPromo, CounsellingPromo } from "@/components/promo/PromoBanner"
import { getActiveBanners, AnnouncementRibbon, PromoStrips, PosterRow } from "@/components/home/HomeBanners"
import { TOOLS } from "@/data/tools"

// The homepage tool banner rotates once a day across the free tools (not counselling, which has its own banner)
const HOME_TOOLS = TOOLS.filter((t) => t.href !== "/counselling")
const homeTool = () => HOME_TOOLS[Math.floor(Date.now() / 86400000) % HOME_TOOLS.length]
import FeaturedColleges from "@/components/home/FeaturedPuneColleges"
import FeaturedCourses from "@/components/home/FeaturedCourses"

// ── Below-fold sections (lazy load — don't block initial paint) ───────────────
const HomepageNewsSection = dynamic(() => import("@/components/home/HomepageNewsSection"))
const FAQSection          = dynamic(() => import("@/components/home/FAQSection"))
import NextSteps from "@/components/seo/NextSteps"
import { homeFaqs } from "@/data/homeFaqs"
import { generateMetadata as genMeta, generateOrganizationSchema, generateWebSiteSchema, generateFAQSchema, generateLocalBusinessSchema, generateItemListSchema } from "@/lib/seo"
import { safeJsonLd } from "@/lib/jsonld"

export const metadata: Metadata = genMeta({
  title: `Best Colleges in India ${ADMISSION_YEAR}: Compare Fees & Cutoffs | CampusLelo`,
  description: "Compare colleges across India by fees, entrance exams and cutoffs, with a focus on Delhi NCR, Uttar Pradesh, Uttarakhand, Pune and Bengaluru. Check exam dates and IIM cutoffs, then talk to a counsellor free.",
  path: "/",
  keywords: [
    "colleges in india",
    "colleges in noida",
    "colleges in greater noida",
    "colleges in delhi ncr",
    "mba colleges in india",
    "mba colleges in noida",
    "mba colleges in delhi ncr",
    "mba colleges in greater noida",
    "mba colleges in uttar pradesh",
    "mba colleges in dehradun",
    "mba cutoff delhi ncr",
    "mba entrance exam dates 2027",
    "cat 2026 exam date",
    "mba vs pgdm",
    "mba without cat",
    "engineering colleges in india",
    "college admission 2026",
    "colleges in delhi ncr",
    "free college counselling",
    "mba counselling",
    "scholarships for students in india",
    "college shortlist by budget and exam score",
  ],
})

const faqData = homeFaqs.map((f) => ({ question: f.q, answer: f.a }))

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "https://campuslelo.com"
const checkedDates = programAdmissions.map((p) => p.source.accessed).sort()
const latestCheck = checkedDates[checkedDates.length - 1]
const proof = {
  programmes: programAdmissions.length,
  exams: mbaExams.length,
  cutoffs: publishedCutoffs.length,
  checked: new Date(latestCheck + "T00:00:00Z").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }),
}

// Re-checked hourly; saving a banner in the admin refreshes the homepage at once (revalidatePath("/"))
export const revalidate = 3600

export default async function HomePage() {
  const banners = await getActiveBanners()
  return (
    <>
      <script
        id="org-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(generateOrganizationSchema()) }}
      />
      <script
        id="website-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(generateWebSiteSchema()) }}
      />
      <script
        id="webpage-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd({
          "@context": "https://schema.org",
          "@type": "WebPage",
          "@id": `${BASE_URL}/#webpage`,
          url: BASE_URL,
          name: "Colleges, courses and cutoffs across India | CampusLelo",
          description: "Compare colleges across India by fees, entrance exams and cutoffs. Exam dates and cutoffs link to their sources.",
          inLanguage: "en-IN",
          dateModified: latestCheck,
          isPartOf: { "@id": `${BASE_URL}/#website` },
          publisher: { "@id": `${BASE_URL}/#organization` },
          speakable: { "@type": "SpeakableSpecification", cssSelector: ["#hero-heading"] },
        }) }}
      />
      <script
        id="faq-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(generateFAQSchema(faqData)) }}
      />
      <script
        id="local-business"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(generateLocalBusinessSchema()) }}
      />
      <script
        id="top-colleges-list"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(generateItemListSchema([
          { name: "Amity University, Noida", url: "/colleges/amity-university-noida" },
          { name: "Bennett University, Greater Noida", url: "/colleges/bennett-university-noida" },
          { name: "COEP Technological University, Pune", url: "/colleges/coep-college-of-engineering-pune" },
          { name: "Sharda University, Greater Noida", url: "/colleges/sharda-university-noida" },
          { name: "SIBM, Pune", url: "/colleges/sibm-symbiosis-institute-business-management-pune" },
          { name: "KIET Group of Institutions, Ghaziabad", url: "/colleges/kiet-ghaziabad" },
        ])) }}
      />

      <div>
        {/* Announcement ribbon (Admin → Hero & Banners, type "hero") */}
        <AnnouncementRibbon banner={banners.find((b) => b.type === "hero")} />

        {/* 1. Hero */}
        <HeroSection proof={proof} />

        {/* 2. Four doors: colleges, exams, courses, predictor */}
        <ExploreCards />

        {/* 3. Featured colleges */}
        <FeaturedColleges />

        {/* 4. Find colleges by city */}
        <FindNearYou />

        {/* Promo strips and posters (Admin → Hero & Banners, types "banner" and "poster") */}
        <PromoStrips banners={banners.filter((b) => b.type === "banner")} />
        <PosterRow banners={banners.filter((b) => b.type === "poster")} />

        {/* Tool banner (rotates daily) */}
        <div className="mx-auto max-w-[calc(var(--container-7xl)+6rem)] px-5 py-6 sm:px-8 lg:px-12">
          <ToolPromo tool={homeTool()} />
        </div>

        {/* 5. Courses and exams, then the stream and course finder */}
        <FeaturedCourses />
        <ExamGuidesBand />
        <StreamCourseFinder />

        {/* 5. Latest guides and the admission calendar */}
        <HomepageNewsSection />

        {/* Testimonials: real, moderated stories only */}
        <Testimonials />

        {/* Counselling banner */}
        <div className="mx-auto max-w-[calc(var(--container-7xl)+6rem)] px-5 py-6 sm:px-8 lg:px-12">
          <CounsellingPromo />
        </div>

        {/* 6. FAQ + Final CTA */}
        <FAQSection />

        {/* 14. Explore: plain links to sections that otherwise have few inbound links */}
        <NextSteps
          title="Explore CampusLelo"
          steps={[
            { href: "/colleges/colleges-in-india", label: "Colleges in India" },
            { href: "/colleges-in-noida", label: "Colleges in Noida" },
            { href: "/colleges-in-greater-noida", label: "Colleges in Greater Noida" },
            { href: "/career-paths", label: "Career paths" },
            { href: "/courses", label: "Courses" },
            { href: "/blog", label: "Blog and guides" },
            { href: "/exams", label: "Entrance exams" },
            { href: "/events", label: "Admission events" },
            { href: "/news", label: "Admission news" },
            { href: "/qa", label: "Student Q&A" },
            { href: "/ask", label: "Ask a question" },
            { href: "/ai-counselor", label: "AI career counsellor" },
            { href: "/ai-finder", label: "AI college finder" },
            { href: "/predictor", label: "College predictor" },
            { href: "/psychometric-test", label: "Psychometric test" },
            { href: "/career-quiz", label: "Career quiz" },
            { href: "/career-types", label: "Career interest types" },
            { href: "/my-admission-plan", label: "My admission plan" },
            { href: "/mba-cutoff-checker", label: "MBA cut-off checker" },
            { href: "/mba-exam-acceptance", label: "MBA exam acceptance table" },
            { href: "/compare", label: "Compare colleges" },
            { href: "/roi-calculator", label: "Degree ROI calculator" },
            { href: "/about", label: "About CampusLelo" },
            { href: "/press", label: "Press kit" },
            { href: "/site-map", label: "Site map" },
          ]}
        />
        <details className="mx-auto max-w-6xl px-4 pb-10 sm:px-6">
          <summary className="inline-flex min-h-11 cursor-pointer items-center rounded-full bg-white px-5 text-sm font-bold text-[#012858] ring-1 ring-gray-200 hover:ring-[#012858]">Browse every city, exam and course guide</summary>
          <NextSteps
            title="City, exam and course guides"
            steps={[
              { href: "/mba", label: "MBA and PGDM guide" },
              { href: "/tools", label: "All free tools" },
              { href: "/mba-admission", label: "MBA admission by college" },
              { href: "/fms-delhi-cat-cutoff", label: "FMS Delhi CAT cutoff" },
              { href: "/iift-cat-cutoff", label: "IIFT CAT cutoff" },
              { href: "/mdi-gurgaon-pgdm-admission", label: "MDI Gurgaon PGDM admission" },
              { href: "/admission-guide", label: "Admission guide 2026" },
              { href: "/colleges/engineering-colleges-in-india", label: "Engineering colleges in India" },
              { href: "/colleges/mba-colleges-in-india", label: "MBA colleges in India" },
              { href: "/colleges/medical-colleges-in-india", label: "Medical colleges in India" },
              { href: "/colleges/law-colleges-in-india", label: "Law colleges in India" },
              { href: "/colleges/design-colleges-in-india", label: "Design colleges in India" },
              { href: "/colleges/colleges-in-noida", label: "Colleges in Noida" },
              { href: "/colleges/colleges-in-greater-noida", label: "Colleges in Greater Noida" },
              { href: "/colleges/arts-and-science-colleges-in-india", label: "Arts & science colleges in India" },
              { href: "/colleges/government-colleges-in-india", label: "Government colleges in India" },
              { href: "/mba-colleges-in-delhi-ncr", label: "MBA colleges in Delhi NCR" },
              { href: "/colleges/colleges-in-pune", label: "Colleges in India" },
              { href: "/cutoffs/mht-cet", label: "MHT-CET cutoffs" },
              { href: "/cutoffs/jee", label: "JEE Main cutoffs" },
              { href: "/cutoffs/neet", label: "NEET cutoffs" },
              { href: "/colleges/mba-colleges-accepting-cat", label: "MBA colleges accepting CAT" },
              { href: "/cutoffs/cat", label: "IIM CAT cutoffs 2026" },
              { href: "/mba-colleges-in-uttar-pradesh", label: "MBA colleges in Uttar Pradesh" },
              { href: "/mba-colleges-in-lucknow", label: "MBA colleges in Lucknow" },
              { href: "/mba-colleges-noida", label: "MBA colleges in Noida" },
              { href: "/mba-colleges-in-greater-noida", label: "MBA colleges in Greater Noida" },
              { href: "/pgdm-colleges-noida", label: "PGDM colleges in Noida" },
              { href: "/engineering-colleges-noida", label: "Engineering colleges in Noida" },
              { href: "/mba-colleges-in-uttarakhand", label: "MBA colleges in Uttarakhand" },
              { href: "/mba-colleges-in-dehradun", label: "MBA colleges in Dehradun" },
              { href: "/scholarships", label: "Scholarships" },
              { href: "/college-fees-calculator", label: "Fees calculator" },
              { href: "/admission-deadline-tracker-2026", label: "Admission deadline tracker" },
            ]}
          />
        </details>
      </div>
    </>
  )
}
