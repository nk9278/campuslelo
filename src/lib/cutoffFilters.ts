import type { CutoffRow } from "@/lib/cutoffData"
import { formatCutoff } from "@/lib/cutoffData"
import { slugValue } from "@/lib/filterContent"

// ── Cutoff listing filters ───────────────────────────────────────────────────
// Facets: exam, category, year, state, stream. Content keys are stored in filter_content as
// "cutoff:exam=cat|category=general", resolved admin record → broader record → generated text.
// Each exam also has a static page at /cutoffs/<exam>.

export type CutoffFacet = "exam" | "category" | "year" | "state" | "stream"
export interface CutoffPart { facet: CutoffFacet; value: string; slug: string }

const ORDER: CutoffFacet[] = ["exam", "stream", "state", "category", "year"]
const DROP: CutoffFacet[] = ["year", "category", "state", "stream", "exam"]

export const cutoffPart = (facet: CutoffFacet, value: string): CutoffPart => ({ facet, value, slug: slugValue(value) })

export function cutoffParts(sel: Partial<Record<CutoffFacet, string>>): CutoffPart[] {
  return ORDER.filter((f) => sel[f]?.trim()).map((f) => cutoffPart(f, sel[f]!.trim()))
}

export const cutoffKey = (parts: { facet: string; slug: string }[]) =>
  "cutoff:" + (parts.length ? parts.map((p) => `${p.facet}=${p.slug}`).join("|") : "all")

export function cutoffCandidateKeys(parts: CutoffPart[]): string[] {
  const keys = [cutoffKey(parts)]
  let cur = [...parts]
  for (const d of DROP) {
    if (cur.some((p) => p.facet === d)) { cur = cur.filter((p) => p.facet !== d); keys.push(cutoffKey(cur)) }
  }
  return [...new Set(keys)]
}

export const cutoffKeyFromSelection = (sel: Partial<Record<CutoffFacet, string>>) => cutoffKey(cutoffParts(sel))

export const facetValue = (r: CutoffRow, f: CutoffFacet): string =>
  f === "exam" ? r.examLabel : f === "category" ? r.category : f === "year" ? String(r.admissionYear) : f === "state" ? r.state : r.stream

export function cutoffTitle(parts: CutoffPart[]): string {
  const g = (f: CutoffFacet) => parts.find((p) => p.facet === f)?.value
  const lead = [g("exam"), g("stream")].filter(Boolean).join(" ")
  const where = g("state") ? ` in ${g("state")}` : ""
  const cat = g("category") ? ` (${g("category")})` : ""
  return `${lead ? lead + " " : ""}Cutoff ${g("year") ?? "2026"}${where}${cat}`.replace(/\s+/g, " ").trim()
}

const list = (a: string[]) => (a.length <= 1 ? a.join("") : `${a.slice(0, -1).join(", ")} and ${a[a.length - 1]}`)

export interface CutoffAutoContent { h1: string; intro: string; body: string; faqs: { q: string; a: string }[] }

/** Generated copy from the cutoff rows themselves; only figures that are on the page */
export function generateCutoffContent(parts: CutoffPart[], rows: CutoffRow[]): CutoffAutoContent {
  const h1 = cutoffTitle(parts)
  const n = rows.length
  if (n === 0) {
    return { h1, intro: "No cutoffs are listed for this combination yet. Remove a filter, or check the official counselling or institute website.", body: "", faqs: [] }
  }
  const colleges = [...new Set(rows.map((r) => r.collegeName))]
  const exams = [...new Set(rows.map((r) => r.examLabel))]
  const minimums = rows.filter((r) => r.kind === "minimum").length
  const unverified = rows.filter((r) => !r.verified).length
  const intro = [
    `**${h1}**: ${n} cutoff ${n === 1 ? "figure" : "figures"} for ${colleges.length} ${colleges.length === 1 ? "college" : "colleges"}${exams.length ? ` through ${list(exams.slice(0, 6))}` : ""}, with the source for each figure.`,
    minimums ? `${minimums} of these are **minimum percentiles for the interview shortlist** that institutes publish. They are eligibility floors, not the score of the last admitted candidate, and real calls usually go higher.` : "",
    unverified ? `${unverified} older figures have no published source attached and are marked unverified; confirm them with the college or counselling authority.` : "Every figure links to its source. Check the official notice before you apply.",
    `Use the filters to narrow by exam, category, year, state or stream, or try the cutoff finder with your own percentile or rank.`,
  ].filter(Boolean).join("\n\n")

  const top = [...rows].filter((r) => r.value != null).slice(0, 25)
  const table = [`| College | Exam | Category | Cutoff | Type |`, `| --- | --- | --- | --- | --- |`,
    ...top.map((r) => `| ${r.collegeName} | ${r.examCycle} | ${r.category} | ${formatCutoff(r)} | ${r.kind === "minimum" ? "Minimum for shortlist" : "Closing"} |`)]
  const body = [
    `## ${h1}: Table\n${table.join("\n")}`,
    `## Closing cutoff vs minimum percentile\nA **closing cutoff** is the score or rank of the last candidate admitted in a round. A **minimum percentile** is the floor an institute sets before it will consider you for an interview. Clearing a minimum makes you eligible, not selected.`,
  ].join("\n\n")
  const faqs = [
    { q: `What is the ${h1.toLowerCase()}?`, a: `This page lists ${n} figures for ${colleges.length} colleges. Each row shows whether it is a closing cutoff or a minimum percentile, and links to its source.` },
    { q: "Are these cutoffs official?", a: "Figures marked with a source come from the institute or counselling body, or from at least two independent reports that agree. Figures marked unverified have no source attached yet." },
    { q: "How can I check my chances?", a: "Use the cutoff finder: choose the exam and category, enter your percentile, score or rank, and see where you clear the published cutoffs." },
  ]
  return { h1, intro, body, faqs }
}
