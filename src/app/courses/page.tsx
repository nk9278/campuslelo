import { Metadata } from "next"
import { Suspense } from "react"
import NextSteps from "@/components/seo/NextSteps"
import { generateMetadata as genMeta } from "@/lib/seo"
import CourseListing from "@/components/courses/CourseListing"
import PageSchema from "@/components/seo/PageSchema"
import { getAllCourses } from "@/lib/coursePages"
import { ADMISSION_YEAR } from "@/lib/site"

export const revalidate = 300

export const metadata: Metadata = genMeta({
  title: `Courses in India ${ADMISSION_YEAR}: Engineering, MBA, MBBS, Law & More`,
  description:
    "Browse undergraduate and postgraduate courses across India. Compare fees, duration, eligibility, entrance exams and the colleges offering B.Tech, MBA, MBBS, BCA, BBA, law and more.",
  path: "/courses",
  keywords: [
    "courses in india",
    "engineering courses",
    "mba courses",
    "btech courses",
    "undergraduate courses india",
    "postgraduate courses india",
    "courses after 12th",
  ],
})

export default async function CoursesPage() {
  const courses = await getAllCourses()
  return (
    <div className="bg-surface min-h-screen">
      <PageSchema name="Courses in India" path="/courses" description="Courses offered by colleges across India: engineering, MBA, MBBS, BCA, law and more." />
      <h1 className="sr-only">Courses in India 2026</h1>
      <Suspense fallback={<div className="max-w-[calc(var(--container-7xl)+3rem)] mx-auto px-4 sm:px-6 py-16 text-sm text-gray-500">Loading courses…</div>}>
        <CourseListing courses={courses} />
      </Suspense>
      <NextSteps exclude="/courses" />
    </div>
  )
}
