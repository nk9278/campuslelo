import { Metadata } from "next"
import { generateMetadata as genMeta, generateBreadcrumbSchema, generateFAQSchema } from "@/lib/seo"
import { safeJsonLd } from "@/lib/jsonld"
import { getOnlineUniversities, programsOfType } from "@/lib/onlineUniversities"
import { ONLINE_PROGRAMS } from "@/data/onlinePrograms"
import OnlineDegreesView, { ONLINE_FAQS } from "@/components/online/OnlineDegreesView"
import { ADMISSION_YEAR } from "@/lib/site"

export const revalidate = 600

export const metadata: Metadata = genMeta({
  title: `Best Online Degree Programs in India ${ADMISSION_YEAR}: UGC-Approved MBA, MCA, BBA`,
  description: "Compare UGC-entitled online degrees in India: online MBA, MCA, BBA, BCA, B.Com and MA. Duration, eligibility, fees and how to check UGC-DEB approval before you apply.",
  path: "/online-degrees",
  keywords: ["online degree programs india", "ugc approved online degree", "online mba india", "online mca", "online bba", "online bca"],
})

export default async function OnlineDegreesPage() {
  const all = await getOnlineUniversities()
  const counts = Object.fromEntries(ONLINE_PROGRAMS.map((t) => [t.slug, all.filter((u) => programsOfType(u, t.slug).length).length]))
  const breadcrumb = generateBreadcrumbSchema([{ name: "Home", url: "/" }, { name: "Online degrees", url: "/online-degrees" }])
  const faq = generateFAQSchema(ONLINE_FAQS.map((f) => ({ question: f.q, answer: f.a })))
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumb) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(faq) }} />
      <OnlineDegreesView universities={all.slice(0, 6).map((u) => ({ u, matches: [] }))} counts={counts} demo={all.some((u) => u.demo)} />
    </>
  )
}
