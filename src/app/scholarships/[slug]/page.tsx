import { Metadata } from "next"
import { notFound } from "next/navigation"
import { allSchSlugs, getSchPage } from "@/lib/scholarshipFilters"
import ScholarshipFilterPageView, { schFilterMetadata } from "@/components/scholarships/ScholarshipFilterPageView"

export const revalidate = 3600

interface Props { params: Promise<{ slug: string }> }

// Static filter pages: /scholarships/government-scholarships, /scholarships/mba-scholarships, ...
export async function generateStaticParams() {
  return allSchSlugs().map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const def = getSchPage(slug)
  return def ? schFilterMetadata(def) : {}
}

export default async function ScholarshipFilterPage({ params }: Props) {
  const { slug } = await params
  const def = getSchPage(slug)
  if (!def) notFound()
  return <ScholarshipFilterPageView def={def} />
}
