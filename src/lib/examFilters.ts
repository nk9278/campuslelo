import type { Exam } from "@/types"
import { slugValue } from "@/lib/filterContent"

// ── Exam listing filters (level, stream) ─────────────────────────────────────
// Same model as the college and course filters: a selection maps to a key ("exam:level=national|stream=engineering"),
// content resolves admin record → broader record → generated text, and each useful combination has a static page,
// e.g. /exams/national-exams, /exams/engineering-exams, /exams/national-engineering-exams.

export interface ExamPart { facet: "level" | "stream"; value: string; slug: string }

const ORDER = ["level", "stream"] as const
const DROP = ["stream", "level"] as const

export const examPart = (facet: ExamPart["facet"], value: string): ExamPart => ({ facet, value, slug: slugValue(value) })

export function examParts(sel: { level?: string; stream?: string }): ExamPart[] {
  return ORDER.filter((f) => sel[f]?.trim()).map((f) => examPart(f, sel[f]!.trim()))
}

export const examKey = (parts: { facet: string; slug: string }[]) =>
  "exam:" + (parts.length ? parts.map((p) => `${p.facet}=${p.slug}`).join("|") : "all")

export function examCandidateKeys(parts: ExamPart[]): string[] {
  const keys = [examKey(parts)]
  let cur = [...parts]
  for (const d of DROP) {
    if (cur.some((p) => p.facet === d)) { cur = cur.filter((p) => p.facet !== d); keys.push(examKey(cur)) }
  }
  return [...new Set(keys)]
}

export const examKeyFromSelection = (sel: { level?: string; stream?: string }) => examKey(examParts(sel))

/** Page slug, or null when nothing is selected (that is the /exams listing itself) */
export function examPageSlug(parts: ExamPart[]): string | null {
  if (parts.length === 0) return null
  const g = (f: string) => parts.find((p) => p.facet === f)?.slug
  return `${[g("level"), g("stream")].filter(Boolean).join("-")}-exams`
}

export function filterExams(parts: ExamPart[], list: Exam[]): Exam[] {
  const g = (f: string) => parts.find((p) => p.facet === f)?.value
  return list.filter((e) =>
    (!g("level") || e.level.toLowerCase() === g("level")!.toLowerCase()) &&
    (!g("stream") || e.streams.some((s) => s.toLowerCase() === g("stream")!.toLowerCase())),
  )
}

export function examTitle(parts: ExamPart[]): string {
  const g = (f: string) => parts.find((p) => p.facet === f)?.value
  const lead = [g("level"), g("stream")].filter(Boolean).join(" ")
  return `${lead ? lead + " " : ""}Entrance Exams in India`
}

const list = (a: string[]) => (a.length <= 1 ? a.join("") : `${a.slice(0, -1).join(", ")} and ${a[a.length - 1]}`)

export interface ExamAutoContent { h1: string; intro: string; body: string; faqs: { q: string; a: string }[] }

/** Generated copy for an exam filter, using only the exam data (names, levels, streams, dates, bodies) */
export function generateExamContent(parts: ExamPart[], matched: Exam[]): ExamAutoContent {
  const h1 = examTitle(parts)
  const n = matched.length
  if (n === 0) {
    return { h1, intro: "No entrance exams are listed for this exact combination yet. Remove a filter to see related exams, or ask for a free counselling session.", body: "", faqs: [] }
  }
  const names = matched.map((e) => e.name)
  const streams = [...new Set(matched.flatMap((e) => e.streams))]
  const levels = [...new Set(matched.map((e) => e.level))]
  const bodies = [...new Set(matched.map((e) => e.conductedBy))].slice(0, 4)

  const intro = [
    `Looking for **${h1}** (2026)? ${n} ${n === 1 ? "exam is" : "exams are"} listed here: ${list(names.slice(0, 8))}${n > 8 ? " and more" : ""}. Check application dates, exam dates, result dates and eligibility, then plan your preparation.`,
    `${levels.length ? `These are ${list(levels.map((l) => l.toLowerCase()))}-level exams` : "These exams"}${streams.length ? ` for ${list(streams.slice(0, 6))}` : ""}${bodies.length ? `, conducted by ${list(bodies)}` : ""}.`,
    `Use the filters to narrow by level or stream; this page updates as you change them.`,
  ].join("\n\n")

  const rows = [`| Exam | Level | Exam date |`, `| --- | --- | --- |`, ...matched.map((e) => `| ${e.name} | ${e.level} | ${e.examDate} |`)]
  const body = [
    `## ${h1} Dates 2026\n${rows.join("\n")}`,
    `## How to choose\nPick the exams your target colleges accept, note each registration window, and keep an eye on the official website of the conducting body. Dates can shift, so confirm them on the official site before applying.`,
  ].join("\n\n")

  const faqs = [
    { q: `How many ${h1.toLowerCase()} are listed?`, a: `${n} ${n === 1 ? "exam is" : "exams are"} listed for this filter on CampusLelo.` },
    { q: "Where can I confirm exam dates?", a: "On the official website of the conducting body, linked on each exam's page. Dates and eligibility can change, so always confirm there." },
  ]
  return { h1, intro, body, faqs }
}
