import { getSeoOverride } from "@/lib/dbExams"
import { Metadata } from "next"
import { notFound } from "next/navigation"
import Link from "next/link"
import { courses } from "@/data/courses"
import { colleges } from "@/data/colleges"
import { generateMetadata as genMeta, generateBreadcrumbSchema } from "@/lib/seo"
import { formatFeesRange } from "@/lib/utils"
import { scrubArticle } from "@/lib/verified"
import { getCoursePage, getPublishedCourseSlugs } from "@/lib/coursePages"
import { splitSections } from "@/lib/collegeContent"
import { ChevronRight, GraduationCap, Briefcase, Bell, ListTree, BookOpen, IndianRupee, CheckCircle2, Building2, HelpCircle } from "lucide-react"
import CollegeCard from "@/components/colleges/CollegeCard"
import RichContent from "@/components/colleges/RichContent"
import CourseFilterPageView, { courseFilterMetadata } from "@/components/courses/CourseFilterPageView"
import { getCourseFilterPage, allCourseFilterSlugs } from "@/lib/courseFilterPages"
import CourseSectionNav from "@/components/courses/CourseSectionNav"
import { safeJsonLd } from "@/lib/jsonld"
import { ADMISSION_YEAR } from "@/lib/site"

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "https://campuslelo.com"

export const revalidate = 300

interface Props {
  params: Promise<{ slug: string }>
}

export async function generateStaticParams() {
  const slugs = new Set(courses.map((c) => c.slug))
  for (const s of await getPublishedCourseSlugs()) slugs.add(s)
  for (const s of await allCourseFilterSlugs()) slugs.add(s)
  return [...slugs].map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const course = await getCoursePage(slug)
  if (!course) {
    const fp = await getCourseFilterPage(slug)
    return fp ? courseFilterMetadata(fp) : {}
  }
  const seo = course.source === "db" ? await getSeoOverride("course_pages", slug) : null
  return genMeta({
    title: seo?.meta_title || `${course.fullName} ${ADMISSION_YEAR}: Fees, Top Colleges, Scope & Salary`,
    description: seo?.meta_description || `${course.fullName} in India for ${ADMISSION_YEAR}: ${course.duration} ${course.level} program. Fees: ${formatFeesRange(course.avgFees.min, course.avgFees.max)}. Top colleges: ${course.topColleges.slice(0, 3).join(", ")}.`,
    path: `/courses/${slug}`,
    keywords: [`${course.fullName.toLowerCase()}`, ...(seo?.keywords ?? [])],
  })
}

function Card({ title, icon: Icon, children }: { title: string; icon?: React.ElementType; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="flex items-center gap-2 px-5 sm:px-6 py-3.5 border-b border-gray-50">
        {Icon && <Icon className="w-4 h-4 text-orange-500 flex-shrink-0" />}
        <h2 className="font-bold text-gray-900 text-base">{title}</h2>
      </div>
      <div className="p-5 sm:p-6">{children}</div>
    </div>
  )
}

function Article({ title, icon, text }: { title: string; icon?: React.ElementType; text: string }) {
  return (
    <Card title={title} icon={icon}>
      <RichContent text={text} />
    </Card>
  )
}

const SECTION = "scroll-mt-32 space-y-6"

export default async function CoursePage({ params }: Props) {
  const { slug } = await params
  const course = await getCoursePage(slug)
  if (!course) {
    const fp = await getCourseFilterPage(slug)
    if (fp) return <CourseFilterPageView def={fp} />
    notFound()
  }
  const d = course.details

  // Long-form articles go through the verified-data policy line by line (tables/lists survive)
  const art = (s?: string) => (s ? scrubArticle(s) : "")
  const info = art(d.info_content)
  const infoParts = info ? splitSections(info) : null
  const feesText = art(d.fees_content)
  const syllabusText = art(d.syllabus_content)
  const admissionText = art(d.admission_content)
  const scopeText = art(d.scope_content)
  const collegesText = art(d.colleges_content)

  const topColleges = colleges.filter((c) =>
    course.topColleges.some((tc) => c.shortName.toLowerCase().includes(tc.toLowerCase()) || tc.toLowerCase().includes(c.shortName.toLowerCase()))
  ).slice(0, 6)

  const faqs = d.faqs ?? []
  const highlights = d.highlights_table?.length
    ? d.highlights_table
    : [
        { label: "Course Level", value: course.level },
        { label: "Duration", value: course.duration },
        { label: "Stream", value: course.stream },
        { label: "Average Annual Fees", value: formatFeesRange(course.avgFees.min, course.avgFees.max) },
        { label: "Entrance Exams", value: course.entranceExams.join(", ") },
      ].filter((r) => r.value)

  const navItems = [
    { id: "overview", label: "Overview" },
    { id: "fees", label: "Fees" },
    { id: "syllabus", label: "Syllabus" },
    { id: "admission", label: "Admission" },
    { id: "scope", label: "Career Scope" },
    ...(topColleges.length > 0 || collegesText ? [{ id: "colleges", label: "Top Colleges" }] : []),
    ...(faqs.length ? [{ id: "faqs", label: "FAQs" }] : []),
  ]

  const courseSchema = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: course.fullName,
    description: course.description,
    provider: { "@type": "Organization", name: "CampusLelo", url: BASE_URL },
    hasCourseInstance: { "@type": "CourseInstance", courseMode: "Blended", duration: course.duration, inLanguage: "en" },
    educationalLevel: course.level,
    occupationalCategory: course.stream,
    url: `${BASE_URL}/courses/${slug}`,
  }
  const breadcrumb = generateBreadcrumbSchema([
    { name: "Home", url: "/" },
    { name: "Courses", url: "/courses" },
    { name: course.name, url: `/courses/${slug}` },
  ])
  const faqSchema = faqs.length
    ? { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }
    : null

  return (
    <div className="bg-surface min-h-screen">
      <script id="course-schema" type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(courseSchema) }} />
      <script id="course-breadcrumb" type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumb) }} />
      {faqSchema && <script id="course-faq" type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(faqSchema) }} />}

      {/* Hero */}
      <div className="bg-gradient-to-br from-[#011B40] to-[#024692] text-white">
        <div className="max-w-[calc(var(--container-7xl)+3rem)] mx-auto px-4 sm:px-6 pt-6 pb-5">
          <nav className="flex items-center gap-2 text-xs text-blue-300 mb-5">
            <Link href="/" className="hover:text-white">Home</Link>
            <ChevronRight className="w-3 h-3" />
            <Link href="/courses" className="hover:text-white">Courses</Link>
            <ChevronRight className="w-3 h-3" />
            <span className="text-white">{course.name} in Pune</span>
          </nav>
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 bg-white/15 rounded-xl flex items-center justify-center flex-shrink-0">
              <GraduationCap className="w-7 h-7" />
            </div>
            <div className="min-w-0">
              <h1 className="text-2xl sm:text-3xl font-extrabold leading-tight">{course.fullName}</h1>
              <div className="flex flex-wrap gap-2 mt-3">
                {[course.level, course.stream, course.duration].filter(Boolean).map((t) => (
                  <span key={t} className="text-xs px-2.5 py-1 rounded-full bg-white/10 text-blue-100">{t}</span>
                ))}
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5">
            {[
              { label: "Duration", value: course.duration },
              { label: "Avg Annual Fees", value: formatFeesRange(course.avgFees.min, course.avgFees.max) },
              { label: "Level", value: course.level },
              { label: "Entrance Exams", value: course.entranceExams.slice(0, 2).join(", ") || "—" },
            ].map(({ label, value }) => (
              <div key={label} className="bg-white/10 rounded-xl p-3">
                <p className="text-xs text-blue-300 mb-0.5">{label}</p>
                <p className="text-sm font-bold">{value}</p>
              </div>
            ))}
          </div>
          {(d.updated_on || d.updated_by || d.reviewed_by) && (
            <p className="text-xs text-blue-200 mt-4">
              {d.updated_on && <>Updated on: <strong className="text-white">{new Date(d.updated_on).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}</strong></>}
              {d.updated_by && <> · by <strong className="text-white">{d.updated_by}</strong></>}
              {d.reviewed_by && <> · Reviewed by <strong className="text-white">{d.reviewed_by}</strong></>}
            </p>
          )}
        </div>
      </div>

      <CourseSectionNav items={navItems} />

      <div className="max-w-[calc(var(--container-7xl)+3rem)] mx-auto px-4 sm:px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">

            {/* Overview */}
            <section id="overview" data-course-section className={SECTION}>
              {d.latest_updates?.length ? (
                <Card title={`Latest Updates: ${course.name}`} icon={Bell}>
                  <ul className="space-y-3">
                    {d.latest_updates.filter((u) => u.text).map((u, i) => (
                      <li key={i} className="flex gap-3 text-sm">
                        {u.date && <span className="flex-shrink-0 font-bold text-orange-600 w-24">{u.date}</span>}
                        <span className="text-gray-700 leading-relaxed">{u.text}</span>
                      </li>
                    ))}
                  </ul>
                </Card>
              ) : null}

              {infoParts && infoParts.sections.length > 1 && (
                <Card title="Table of Contents" icon={ListTree}>
                  <ol className="grid sm:grid-cols-2 gap-x-6 gap-y-1.5 list-decimal pl-5 text-sm marker:text-orange-400">
                    {infoParts.sections.map((s) => (
                      <li key={s.id}><a href={`#info-${s.id}`} className="text-gray-700 hover:text-orange-600 hover:underline">{s.title}</a></li>
                    ))}
                  </ol>
                </Card>
              )}

              <Card title={`About ${course.name} in Pune`} icon={BookOpen}>
                {infoParts?.intro ? <RichContent text={infoParts.intro} /> : <p className="text-sm text-gray-600 leading-[1.75]">{course.description}</p>}
              </Card>

              {highlights.length > 0 && (
                <Card title={`${course.name} Highlights`} icon={CheckCircle2}>
                  <div className="overflow-hidden rounded-xl border border-gray-100">
                    <table className="w-full text-sm">
                      <thead><tr className="bg-gray-50"><th className="text-left py-2.5 px-3 text-xs font-semibold text-gray-600 uppercase tracking-wide w-2/5">Particulars</th><th className="text-left py-2.5 px-3 text-xs font-semibold text-gray-600 uppercase tracking-wide">Details</th></tr></thead>
                      <tbody>
                        {highlights.map((r, i) => (
                          <tr key={i} className="border-t border-gray-100 even:bg-gray-50/50">
                            <td className="py-2.5 px-3 font-medium text-gray-900 align-top">{r.label}</td>
                            <td className="py-2.5 px-3 text-gray-600">{r.value}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </Card>
              )}

              {infoParts?.sections.map((s) => (
                <div key={s.id} id={`info-${s.id}`} className="scroll-mt-32">
                  <Article title={s.title} text={s.body} />
                </div>
              ))}
            </section>

            {/* Fees */}
            <section id="fees" data-course-section className={SECTION}>
              <Card title={`${course.name} Fees in India`} icon={IndianRupee}>
                <p className="text-sm text-gray-600 leading-relaxed">
                  Average annual fees for {course.fullName} in Pune range from <strong className="text-gray-900">{formatFeesRange(course.avgFees.min, course.avgFees.max)}</strong>, depending on the college, seat type and category.
                </p>
              </Card>
              {feesText && <Article title="Fee Structure: Details" icon={IndianRupee} text={feesText} />}
            </section>

            {/* Syllabus */}
            <section id="syllabus" data-course-section className={SECTION}>
              <Card title="Key Subjects & Skills" icon={BookOpen}>
                {course.subjects.length > 0 && (
                  <div className="mb-4">
                    <h3 className="text-sm font-semibold text-gray-900 mb-2">Subjects</h3>
                    <div className="flex flex-wrap gap-2">
                      {course.subjects.map((s) => <span key={s} className="bg-gray-100 text-gray-700 text-sm px-3 py-1.5 rounded-lg">{s}</span>)}
                    </div>
                  </div>
                )}
                {course.skills.length > 0 && (
                  <div className="mb-4">
                    <h3 className="text-sm font-semibold text-gray-900 mb-2">Skills you build</h3>
                    <div className="flex flex-wrap gap-2">
                      {course.skills.map((s) => <span key={s} className="bg-blue-50 text-blue-700 border border-blue-100 text-sm px-3 py-1.5 rounded-lg">{s}</span>)}
                    </div>
                  </div>
                )}
                {d.specializations?.length ? (
                  <div>
                    <h3 className="text-sm font-semibold text-gray-900 mb-2">Specializations</h3>
                    <div className="flex flex-wrap gap-2">
                      {d.specializations.map((s) => <span key={s} className="bg-orange-50 text-orange-700 border border-orange-100 text-sm px-3 py-1.5 rounded-lg">{s}</span>)}
                    </div>
                  </div>
                ) : null}
              </Card>
              {syllabusText && <Article title="Syllabus: Details" icon={BookOpen} text={syllabusText} />}
            </section>

            {/* Admission */}
            <section id="admission" data-course-section className={SECTION}>
              <Card title="Eligibility & Entrance Exams" icon={CheckCircle2}>
                {course.eligibility && <p className="text-sm text-gray-600 leading-relaxed mb-4">{course.eligibility}</p>}
                {course.entranceExams.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {course.entranceExams.map((exam) => (
                      <Link key={exam} href="/exams" className="bg-indigo-50 text-indigo-700 border border-indigo-100 text-sm font-medium px-3 py-1.5 rounded-lg hover:bg-indigo-100 transition-colors">{exam}</Link>
                    ))}
                  </div>
                )}
              </Card>
              {admissionText && <Article title="Admission Process" icon={CheckCircle2} text={admissionText} />}
            </section>

            {/* Scope */}
            <section id="scope" data-course-section className={SECTION}>
              {course.careerOptions.length > 0 && (
                <Card title={`Career Options After ${course.name}`} icon={Briefcase}>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {course.careerOptions.map((career) => (
                      <div key={career} className="bg-gray-50 border border-gray-100 rounded-xl p-3 flex items-center gap-2">
                        <Briefcase className="w-4 h-4 text-orange-500 flex-shrink-0" />
                        <span className="text-sm text-gray-700">{career}</span>
                      </div>
                    ))}
                  </div>
                </Card>
              )}
              {scopeText && <Article title="Career Scope" icon={Briefcase} text={scopeText} />}
            </section>

            {/* Top colleges */}
            {(topColleges.length > 0 || collegesText) && (
              <section id="colleges" data-course-section className={SECTION}>
                {topColleges.length > 0 && (
                  <Card title={`Top Colleges Offering ${course.name} in Pune`} icon={Building2}>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {topColleges.map((college) => <CollegeCard key={college.id} college={college} />)}
                    </div>
                    <div className="mt-4">
                      <Link href="/colleges" className="text-orange-600 hover:text-orange-700 font-semibold text-sm">View all colleges offering {course.name} →</Link>
                    </div>
                  </Card>
                )}
                {collegesText && <Article title="Top Colleges: Details" icon={Building2} text={collegesText} />}
              </section>
            )}

            {/* FAQs */}
            {faqs.length > 0 && (
              <section id="faqs" data-course-section className="scroll-mt-32">
                <Card title={`${course.name}: Frequently Asked Questions`} icon={HelpCircle}>
                  <div className="divide-y divide-gray-100">
                    {faqs.map((f, i) => (
                      <details key={i} className="group py-3" open={i === 0}>
                        <summary className="cursor-pointer list-none text-sm font-semibold text-gray-900 flex justify-between gap-4">
                          {f.q}<span className="text-gray-400 group-open:rotate-180 transition-transform">⌄</span>
                        </summary>
                        <p className="text-sm text-gray-600 leading-relaxed mt-2">{f.a}</p>
                      </details>
                    ))}
                  </div>
                </Card>
              </section>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-5">
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 lg:sticky lg:top-[calc(var(--leadbar-h,0px)+7.5rem)]">
              <h3 className="font-bold text-gray-900 mb-4">Quick Facts</h3>
              <div className="space-y-3">
                {[
                  { label: "Level", value: course.level },
                  { label: "Duration", value: course.duration },
                  { label: "Stream", value: course.stream },
                  { label: "Annual Fees", value: formatFeesRange(course.avgFees.min, course.avgFees.max) },
                ].map(({ label, value }) => (
                  <div key={label} className="flex justify-between gap-2">
                    <span className="text-sm text-gray-500">{label}</span>
                    <span className="text-sm font-semibold text-gray-800 text-right">{value}</span>
                  </div>
                ))}
              </div>
              <div className="mt-5 space-y-3">
                <Link href="/counselling" className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold py-3 rounded-xl text-center text-sm transition-colors block">Book Free Counselling</Link>
                <Link href="/ai-finder" className="w-full bg-[#011B40] hover:bg-[#024692] text-white font-semibold py-3 rounded-xl text-center text-sm transition-colors block">Find Best Colleges with AI</Link>
                <Link href="/colleges" className="w-full border border-gray-200 text-gray-700 hover:bg-gray-50 font-semibold py-3 rounded-xl text-center text-sm transition-colors block">Browse All Colleges</Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
