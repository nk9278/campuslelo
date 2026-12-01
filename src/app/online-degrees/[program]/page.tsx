import { Metadata } from "next"
import { notFound } from "next/navigation"
import { generateMetadata as genMeta, generateBreadcrumbSchema } from "@/lib/seo"
import { safeJsonLd } from "@/lib/jsonld"
import { ONLINE_PROGRAMS, onlineProgramBySlug } from "@/data/onlinePrograms"
import { getOnlineUniversities, programsOfType } from "@/lib/onlineUniversities"
import OnlineDegreesView from "@/components/online/OnlineDegreesView"
import { ADMISSION_YEAR } from "@/lib/site"

export const revalidate = 600
export const dynamicParams = false

interface Props { params: Promise<{ program: string }> }

export function generateStaticParams() {
  return ONLINE_PROGRAMS.map((p) => ({ program: p.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = onlineProgramBySlug((await params).program)
  if (!p) return {}
  return genMeta({
    title: `Best ${p.label} in India ${ADMISSION_YEAR}: Fees & UGC-DEB Approval`,
    description: `${p.label} (${p.duration}) from UGC-entitled Indian universities. Eligibility: ${p.eligibility}. Compare universities and fees, and check UGC-DEB approval before you apply.`,
    path: `/online-degrees/${p.slug}`,
    keywords: [`${p.label.toLowerCase()} india`, `ugc approved ${p.label.toLowerCase()}`, `${p.label.toLowerCase()} fees`, `${p.label.toLowerCase()} eligibility`],
  })
}

export default async function OnlineProgramTypePage({ params }: Props) {
  const p = onlineProgramBySlug((await params).program)
  if (!p) notFound()
  const all = await getOnlineUniversities()
  const counts = Object.fromEntries(ONLINE_PROGRAMS.map((t) => [t.slug, all.filter((u) => programsOfType(u, t.slug).length).length]))
  const rows = all.map((u) => ({ u, matches: programsOfType(u, p.slug) })).filter((r) => r.matches.length)
  const breadcrumb = generateBreadcrumbSchema([
    { name: "Home", url: "/" },
    { name: "Online degrees", url: "/online-degrees" },
    { name: p.label, url: `/online-degrees/${p.slug}` },
  ])
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumb) }} />
      <OnlineDegreesView program={p} universities={rows} counts={counts} demo={all.some((u) => u.demo)} />
    </>
  )
}
