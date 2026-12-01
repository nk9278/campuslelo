import type { Course } from "@/types"
import { examLabel } from "@/lib/collegeFacets"
import { slugValue } from "@/lib/filterContent"
import { formatFeesRange } from "@/lib/utils"

// ── Course listing filters ───────────────────────────────────────────────────
// Same idea as the college filters: every selection (stream, level, exam) maps to a key,
// content is resolved most-specific-first (admin record → broader record → generated text),
// and each useful combination also has its own static page, e.g. /courses/ug-engineering-courses.
// Keys are stored in the same filter_content table, prefixed with "course:".

export interface CoursePart { facet: "stream" | "level" | "exam"; value: string; slug: string }

const ORDER = ["stream", "level", "exam"] as const
const DROP = ["exam", "level", "stream"] as const

export const coursePart = (facet: CoursePart["facet"], value: string): CoursePart => ({ facet, value, slug: slugValue(value) })

export function courseParts(sel: { stream?: string; level?: string; exam?: string }): CoursePart[] {
  return ORDER.filter((f) => sel[f]?.trim()).map((f) => coursePart(f, sel[f]!.trim()))
}

export const courseKey = (parts: { facet: string; slug: string }[]) =>
  "course:" + (parts.length ? parts.map((p) => `${p.facet}=${p.slug}`).join("|") : "all")

/** Keys to look up, most specific first */
export function courseCandidateKeys(parts: CoursePart[]): string[] {
  const keys = [courseKey(parts)]
  let cur = [...parts]
  for (const d of DROP) {
    if (cur.some((p) => p.facet === d)) { cur = cur.filter((p) => p.facet !== d); keys.push(courseKey(cur)) }
  }
  return [...new Set(keys)]
}

/** Admin form selection → key */
export const courseKeyFromSelection = (sel: { stream?: string; level?: string; exam?: string }) => courseKey(courseParts(sel))

/** Page slug for a combination, or null (nothing selected = the /courses listing itself) */
export function coursePageSlug(parts: CoursePart[]): string | null {
  const g = (f: string) => parts.find((p) => p.facet === f)?.slug
  if (parts.length === 0) return null
  const lead = [g("level"), g("stream")].filter(Boolean).join("-")
  const base = lead ? `${lead}-courses` : "courses"
  return g("exam") ? `${base}-accepting-${g("exam")}` : base
}

export function filterCourses(parts: CoursePart[], list: Course[]): Course[] {
  const g = (f: string) => parts.find((p) => p.facet === f)?.value
  return list.filter((c) =>
    (!g("stream") || c.stream.toLowerCase() === g("stream")!.toLowerCase()) &&
    (!g("level") || c.level.toLowerCase() === g("level")!.toLowerCase()) &&
    (!g("exam") || c.entranceExams.some((e) => examLabel(e).toLowerCase() === g("exam")!.toLowerCase()))
  )
}

export function courseTitle(parts: CoursePart[]): string {
  const g = (f: string) => parts.find((p) => p.facet === f)?.value
  const lead = [g("level"), g("stream")].filter(Boolean).join(" ")
  return `${lead ? lead + " " : ""}Courses in India${g("exam") ? ` Accepting ${g("exam")}` : ""}`
}

const list = (a: string[]) => (a.length <= 1 ? a.join("") : `${a.slice(0, -1).join(", ")} and ${a[a.length - 1]}`)
const top = (vals: string[], n: number) => {
  const m = new Map<string, number>()
  for (const v of vals) m.set(v, (m.get(v) ?? 0) + 1)
  return [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, n).map(([v]) => v)
}

export interface CourseAutoContent { h1: string; intro: string; body: string; faqs: { q: string; a: string }[] }

/** Generated copy for a course filter: counts, names, exams, durations and fees only */
export function generateCourseContent(parts: CoursePart[], matched: Course[]): CourseAutoContent {
  const h1 = courseTitle(parts)
  const n = matched.length
  if (n === 0) {
    return { h1, intro: "No courses are listed for this exact combination yet. Remove a filter to see related courses, or ask for a free counselling session.", body: "", faqs: [] }
  }
  const names = matched.slice(0, 5).map((c) => c.fullName)
  const exams = top(matched.flatMap((c) => c.entranceExams.map(examLabel)), 4)
  const durations = top(matched.map((c) => c.duration), 3)
  const fees = matched.map((c) => c.avgFees).filter((f) => f.min > 0 || f.max > 0)
  const minFee = fees.length ? Math.min(...fees.map((f) => f.min || f.max)) : 0
  const maxFee = fees.length ? Math.max(...fees.map((f) => f.max || f.min)) : 0
  const feeText = maxFee ? formatFeesRange(minFee, maxFee) : ""

  const intro = [
    `Looking for **${h1}** (2026)? ${n} ${n === 1 ? "course is" : "courses are"} listed here${durations.length ? `, with durations of ${list(durations)}` : ""}. Compare them on fees, eligibility, entrance exams and the colleges that offer them.`,
    `Popular courses include ${list(names)}.${exams.length ? ` Admission is usually through ${list(exams)}.` : ""}`,
    `Use the filters to narrow by stream, level or entrance exam; the text on this page updates as you change them.`,
  ].join("\n\n")

  const rows = [
    `| Particulars | Details |`, `| --- | --- |`,
    `| Courses listed | ${n} |`,
    ...(durations.length ? [`| Typical duration | ${durations.join(", ")} |`] : []),
    ...(exams.length ? [`| Top entrance exams | ${exams.join(", ")} |`] : []),
    ...(feeText ? [`| Average annual fees | ${feeText} |`] : []),
  ]
  const body = [`## Key Highlights\n${rows.join("\n")}`, `## How to choose\nCheck the eligibility and entrance exam first, then compare fees and the colleges offering the course. Fees and cutoffs change every year, so confirm them on each college's official website before applying.`].join("\n\n")

  const faqs = [
    { q: `How many ${h1.toLowerCase()} are listed?`, a: `${n} ${n === 1 ? "course is" : "courses are"} listed for this filter on CampusLelo.` },
    ...(exams.length ? [{ q: "Which entrance exams are accepted?", a: `Colleges mainly accept ${list(exams)} for these courses. The exact exam depends on the college.` }] : []),
    ...(feeText ? [{ q: "What are the fees?", a: `Average annual fees are about ${feeText}, depending on the college and seat type. Confirm the latest fee schedule with the college.` }] : []),
  ]
  return { h1, intro, body, faqs }
}
