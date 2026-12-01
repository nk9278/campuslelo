import { Metadata } from "next"
import { generateMetadata as genMeta } from "@/lib/seo"
import PageSchema from "@/components/seo/PageSchema"

export const metadata: Metadata = genMeta({
  title: "College Predictor 2026: MHT-CET, JEE, NEET, CAT | CampusLelo",
  description: "Free college predictor 2026. Enter your MHT-CET percentile, JEE Main rank, NEET score or CAT percentile and instantly see which engineering, MBA and medical colleges in India you can get, based on 2020–2026 cutoff data.",
  path: "/predictor",
  keywords: [],
})

export default function PredictorLayout({ children }: { children: React.ReactNode }) {
  return <>
    <PageSchema name="College Predictor" path="/predictor" description="Predict which colleges your exam score can get you." />
    {children}
  </>
}
