"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Clock, GraduationCap, Heart } from "lucide-react"
import type { Course } from "@/types"
import { examLabel } from "@/lib/collegeFacets"
import { formatFeesRange, cn } from "@/lib/utils"

// Wide row card for the course list, same layout as the college row card:
// identity + four key facts + section links on the left, action column on the right.

const SHORTLIST_KEY = "shortlisted_courses"
const safeLS = (k: string) => { try { return localStorage.getItem(k) } catch { return null } }

const SECTION_LINKS = [
  { label: "Fees", id: "fees" },
  { label: "Syllabus", id: "syllabus" },
  { label: "Admission", id: "admission" },
  { label: "Career Scope", id: "scope" },
]

const levelColors: Record<string, string> = {
  UG: "bg-blue-50 text-blue-700",
  PG: "bg-purple-50 text-purple-700",
  Diploma: "bg-green-50 text-green-700",
  PhD: "bg-orange-50 text-orange-700",
}

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500">{label}</p>
      <div className="mt-1 text-sm font-extrabold leading-snug text-gray-900">{children}</div>
    </div>
  )
}

export default function CourseRowCard({ course }: { course: Course }) {
  const [shortlisted, setShortlisted] = useState(false)

  useEffect(() => {
    try {
      const s = safeLS(SHORTLIST_KEY)
      if (s) setShortlisted(JSON.parse(s).includes(course.slug))
    } catch {}
  }, [course.slug])

  const toggleShortlist = () => {
    try {
      const s = safeLS(SHORTLIST_KEY)
      let list: string[] = s ? JSON.parse(s) : []
      list = shortlisted ? list.filter((x) => x !== course.slug) : [...list, course.slug]
      localStorage.setItem(SHORTLIST_KEY, JSON.stringify(list))
      setShortlisted(!shortlisted)
    } catch {}
  }

  const href = `/courses/${course.slug}`
  const exams = Array.from(new Set(course.entranceExams.map(examLabel).filter(Boolean)))
  const hasFees = course.avgFees.min > 0 || course.avgFees.max > 0

  return (
    <article className="group relative overflow-hidden rounded-2xl bg-white ring-1 ring-gray-200 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-blue-950/10 hover:ring-[#012858]/25">
      <div className="flex flex-col lg:flex-row">
        {/* Main */}
        <div className="min-w-0 flex-1 p-4 sm:p-5">
          <div className="flex items-start gap-3.5 sm:gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-blue-50 ring-1 ring-blue-100 sm:h-16 sm:w-16">
              <GraduationCap className="h-7 w-7 text-[#012858]" aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="text-base font-extrabold leading-snug text-gray-900 sm:text-lg">
                {/* stretched link: the whole card opens the course, buttons sit above it */}
                <Link href={href} className="transition-colors before:absolute before:inset-0 before:z-0 group-hover:text-[#C90D11]">
                  {course.fullName}
                </Link>
              </h3>
              <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-xs text-gray-600">
                <span className="rounded-full bg-orange-50 px-2 py-0.5 font-semibold text-orange-700">{course.stream}</span>
                <span className={cn("rounded-full px-2 py-0.5 font-bold", levelColors[course.level] ?? "bg-gray-100 text-gray-700")}>{course.level}</span>
                <span className="inline-flex items-center gap-1 font-semibold text-gray-700"><Clock className="h-3.5 w-3.5" aria-hidden="true" />{course.duration}</span>
              </div>
            </div>
          </div>

          {course.description && <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-gray-600">{course.description}</p>}

          {/* Key facts */}
          <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 rounded-xl bg-gradient-to-b from-gray-50 to-white p-3.5 ring-1 ring-gray-100 sm:grid-cols-4">
            <Fact label="Exams accepted">
              {exams.length > 0 ? (
                <>
                  {exams[0]}
                  {exams.length > 1 && <span className="ml-1 text-xs font-bold text-[#024692]">+{exams.length - 1} more</span>}
                </>
              ) : "—"}
            </Fact>
            <Fact label="Annual fees"><span className="text-[#C90D11]">{hasFees ? formatFeesRange(course.avgFees.min, course.avgFees.max) : "On request"}</span></Fact>
            <Fact label="Duration">{course.duration || "—"}</Fact>
            <Fact label="Top colleges">{course.topColleges.length > 0 ? `${course.topColleges.length} ${course.topColleges.length === 1 ? "college" : "colleges"}` : "—"}</Fact>
          </div>

          {/* Section links */}
          <nav aria-label={`${course.name} sections`} className="relative z-10 mt-3.5 flex flex-wrap items-center gap-y-1 text-xs font-bold text-[#024692]">
            {SECTION_LINKS.map((l, i) => (
              <span key={l.id} className="flex items-center">
                {i > 0 && <span aria-hidden="true" className="mx-2.5 h-3 w-px bg-gray-300" />}
                <Link href={`${href}#${l.id}`} className="underline-offset-2 hover:text-[#C90D11] hover:underline">{l.label}</Link>
              </span>
            ))}
          </nav>
        </div>

        {/* Actions */}
        <div className="relative z-10 flex flex-row items-stretch gap-2 border-t border-gray-100 bg-gray-50/70 p-3.5 sm:p-4 lg:w-56 lg:shrink-0 lg:flex-col lg:justify-center lg:border-l lg:border-t-0">
          <button
            type="button"
            onClick={toggleShortlist}
            aria-pressed={shortlisted}
            className={cn(
              "flex flex-1 items-center justify-center gap-1.5 rounded-lg border px-3 py-2.5 text-[13px] font-bold transition-all active:scale-95 lg:flex-none",
              shortlisted ? "border-[#E0170F] bg-[#E0170F] text-white" : "border-[#E0170F]/40 bg-white text-[#C90D11] hover:bg-[#E0170F] hover:text-white"
            )}
          >
            <Heart className={cn("h-4 w-4", shortlisted && "fill-current")} aria-hidden="true" />
            {shortlisted ? "Shortlisted" : "Shortlist"}
          </button>
          <Link href="/counselling" className="flex flex-1 items-center justify-center rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-[13px] font-bold text-[#012858] transition-colors hover:border-[#012858] lg:flex-none">
            Free counselling
          </Link>
          <Link href={href} className="flex flex-1 items-center justify-center rounded-lg bg-[#012858] px-3 py-2.5 text-[13px] font-bold text-white shadow-md transition-colors hover:bg-[#024692] lg:flex-none">
            View Details
          </Link>
        </div>
      </div>
    </article>
  )
}
