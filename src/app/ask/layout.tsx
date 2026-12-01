import { Metadata } from "next"
import { generateMetadata as genMeta } from "@/lib/seo"
import PageSchema from "@/components/seo/PageSchema"

export const metadata: Metadata = genMeta({
  title: "Ask a Question About Colleges: Get Answers in 48 Hours | CampusLelo",
  description: "Ask any question about college admissions, fees, placements, hostels or campus life. Our verified alumni and counselors answer within 48 hours, completely free.",
  path: "/ask",
  keywords: [],
})

export default function AskLayout({ children }: { children: React.ReactNode }) {
  return <>
    <PageSchema name="Ask a Question" path="/ask" description="Ask a question about colleges, admissions and careers." />
    {children}
  </>
}
