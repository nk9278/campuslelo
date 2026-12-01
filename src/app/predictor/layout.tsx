import { Metadata } from "next"
import { generateMetadata as genMeta } from "@/lib/seo"
import PageSchema from "@/components/seo/PageSchema"

export const metadata: Metadata = genMeta({
  title: "College Predictor 2027: MHT-CET, JEE, NEET, CAT | CampusLelo",
  description: "Free college predictor for 2027 admission: enter your MHT-CET, JEE Main, NEET or CAT score and see colleges grouped as likely, possible or reach, then check their official cutoffs.",
  path: "/predictor",
  keywords: [],
})

export default function PredictorLayout({ children }: { children: React.ReactNode }) {
  return <>
    <PageSchema name="College Predictor" path="/predictor" description="Predict which colleges your exam score can get you." />
    {children}
  </>
}
