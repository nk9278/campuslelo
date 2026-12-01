import { Metadata } from "next"
import NextSteps from "@/components/seo/NextSteps"
import { generateMetadata as genMeta } from "@/lib/seo"
import AIComparison from "@/components/ai/AIComparison"
import { colleges } from "@/data/colleges"
import PageSchema from "@/components/seo/PageSchema"
import { ToolHeader, MoreTools, TOOL_CONTAINER } from "@/components/tools/ToolLayout"

export const metadata: Metadata = genMeta({
  title: "Compare Colleges in India 2026 | AI Side-by-Side Tool | CampusLelo",
  description: "Compare any two colleges side-by-side with AI, fees, placements, NAAC grade, campus & faculty. Make the right 2026 admission decision in minutes.",
  path: "/compare",
  keywords: [ "coep vs pict", "sibm vs mit-som"],
})

const valid = (slug?: string | string[]) => (typeof slug === "string" && colleges.some((c) => c.slug === slug) ? slug : "")

export default async function ComparePage({ searchParams }: { searchParams: Promise<{ c1?: string | string[]; c2?: string | string[] }> }) {
  const { c1, c2 } = await searchParams
  return (
    <div className="bg-surface min-h-screen">
      <PageSchema name="Compare Colleges" path="/compare" description="Compare colleges side by side." />
      <div className={`${TOOL_CONTAINER} py-8`}>
        <ToolHeader title={"Compare colleges side by side"} intro={"Pick any two colleges to see their key facts side by side, then get an optional AI analysis of academics, placements, fees and campus life."} crumbs={[{ label: "Tools", href: "/tools" }, { label: "Compare colleges" }]} />
        <AIComparison initialCollege1={valid(c1)} initialCollege2={valid(c2)} />
      </div>
      <NextSteps exclude="/compare" />
      <div className={`${TOOL_CONTAINER} pb-10`}><MoreTools current="/compare" /></div>
    </div>
  )
}
