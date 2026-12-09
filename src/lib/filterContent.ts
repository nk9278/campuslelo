import type { College } from "@/types"
import { facetValues, type FiltersState, type FacetKey } from "@/lib/collegeFacets"
import { ADMISSION_YEAR } from "@/lib/site"

// ── Filter content ───────────────────────────────────────────────────────────
// Every combination of sidebar filters maps to a *filter key*, e.g.
//   stream=engineering|city=pune|type=government
// Content for a key is resolved most-specific-first:
//   1. an admin-written record for the exact key
//   2. a record for the same selection with the least important filters dropped
//   3. text generated automatically from the live college data
// so every filter always shows relevant copy, and admins only write the pages that matter.

export interface FilterContentRecord {
  filter_key: string
  h1?: string | null
  meta_title?: string | null
  meta_description?: string | null
  intro?: string | null      // first paragraphs, shown collapsed with "Read More"
  body?: string | null       // markdown-lite, "## " sections
  faqs?: { q: string; a: string }[] | null
  updated_by?: string | null
  updated_on?: string | null
}

export interface FilterPart { facet: string; value: string; slug: string }

export const slugValue = (v: string) =>
  v.toLowerCase().replace(/&/g, " and ").replace(/\+/g, " plus ").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")

/** Facet order inside a key (stable, so a key is always built the same way) */
export const KEY_ORDER = ["stream", "course", "city", "area", "state", "exam", "type", "fees", "naac", "hostel"] as const
/** Which filters are dropped first when no exact content exists (least important first) */
const DROP_ORDER = ["naac", "fees", "area", "exam", "type", "hostel", "course", "state", "stream", "city"] as const

const FACET_TO_PART: Partial<Record<FacetKey, (typeof KEY_ORDER)[number]>> = {
  streams: "stream", courses: "course", cities: "city", areas: "area", states: "state",
  exams: "exam", types: "type", fees: "fees", naac: "naac",
}

/** Selected filters → ordered parts. A facet with several values is ignored (too broad to have its own page). */
export function filterParts(f: FiltersState): FilterPart[] {
  const parts: FilterPart[] = []
  for (const [facet, part] of Object.entries(FACET_TO_PART) as [FacetKey, string][]) {
    if (f[facet].length === 1) parts.push({ facet: part, value: f[facet][0], slug: slugValue(f[facet][0]) })
  }
  if (f.hostel) parts.push({ facet: "hostel", value: "Hostel", slug: "yes" })
  return parts.sort((a, b) => KEY_ORDER.indexOf(a.facet as never) - KEY_ORDER.indexOf(b.facet as never))
}

export const keyFromParts = (parts: { facet: string; slug: string }[]) =>
  parts.length ? parts.map((p) => `${p.facet}=${p.slug}`).join("|") : "all"

/** Keys to look up, most specific first. */
export function candidateKeys(parts: FilterPart[]): string[] {
  const keys: string[] = []
  let cur = [...parts]
  keys.push(keyFromParts(cur))
  for (const drop of DROP_ORDER) {
    if (cur.some((p) => p.facet === drop)) {
      cur = cur.filter((p) => p.facet !== drop)
      keys.push(keyFromParts(cur))
    }
  }
  return [...new Set(keys)]
}

/** Admin form selections → key (same builder, so admin keys always match the site) */
export function keyFromSelections(sel: Partial<Record<(typeof KEY_ORDER)[number], string>>): string {
  const parts = KEY_ORDER.filter((k) => sel[k]?.trim()).map((k) => ({ facet: k, slug: k === "hostel" ? "yes" : slugValue(sel[k]!) }))
  return keyFromParts(parts)
}

/** Build the page slug for a set of parts, or null if this combination has no page type */
export function pageSlugForParts(parts: FilterPart[]): string | null {
  const g = (f: string) => parts.find((p) => p.facet === f)
  const allowed = new Set(["stream", "type", "city", "state", "exam"])
  if (parts.some((p) => !allowed.has(p.facet))) return null
  if (g("city") && g("state")) return null
  if (g("exam") && (g("city") || g("state"))) return null
  const lead = [g("type")?.slug, g("stream")?.slug].filter(Boolean).join("-")
  const base = lead ? `${lead}-colleges` : "colleges"
  if (g("exam")) return `${base}-accepting-${g("exam")!.slug}`
  return `${base}-in-${g("city")?.slug ?? g("state")?.slug ?? "india"}`
}

// ── Auto-generated copy ──────────────────────────────────────────────────────

const YEAR = ADMISSION_YEAR
const lakh = (n: number) => `₹${(n / 100000).toFixed(n >= 1000000 ? 0 : 1)} L`
const list = (a: string[]) => (a.length <= 1 ? a.join("") : `${a.slice(0, -1).join(", ")} and ${a[a.length - 1]}`)
const top = (vals: string[], n: number) => {
  const m = new Map<string, number>()
  for (const v of vals) m.set(v, (m.get(v) ?? 0) + 1)
  return [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, n).map(([v]) => v)
}

/** "Engineering Colleges in India" / "... in India" style title from the selected parts */
export function titleFromParts(parts: FilterPart[]): string {
  const g = (f: string) => parts.find((p) => p.facet === f)?.value
  const lead = [g("type"), g("stream"), g("course")].filter(Boolean).join(" ")
  const base = `${lead ? lead + " " : ""}Colleges`
  const where = g("area") ? `${g("area")}, ${g("city") ?? g("state") ?? "India"}` : g("city") ?? g("state") ?? "India"
  const extra: string[] = []
  if (g("exam")) extra.push(`Accepting ${g("exam")}`)
  if (g("fees")) extra.push(`with Fees ${g("fees")}`)
  if (g("naac")) extra.push(`NAAC ${g("naac")}`)
  if (g("hostel")) extra.push("with Hostel")
  return `${base} in ${where}${extra.length ? " " + extra.join(" ") : ""}`
}

export interface AutoContent {
  h1: string
  intro: string
  body: string
  faqs: { q: string; a: string }[]
}

/** Generate filter copy from the colleges that match the current filters. Uses only counts, names and fee ranges. */
export function generateAutoContent(parts: FilterPart[], matched: College[]): AutoContent {
  const title = titleFromParts(parts)
  const n = matched.length
  const where = parts.find((p) => p.facet === "city")?.value ?? parts.find((p) => p.facet === "state")?.value ?? "India"
  const names = matched.slice(0, 5).map((c) => c.shortName || c.name)
  const exams = top(matched.flatMap((c) => facetValues(c, "exams")), 4)
  const courses = top(matched.flatMap((c) => facetValues(c, "courses")), 5)
  const govt = matched.filter((c) => /government|central|state/i.test(c.type)).length
  const hostel = matched.filter((c) => c.hostel).length
  const fees = matched.map((c) => c.feesRange).filter((r) => r.min > 0 || r.max > 0)
  const minFee = fees.length ? Math.min(...fees.map((r) => r.min || r.max)) : 0
  const maxFee = fees.length ? Math.max(...fees.map((r) => r.max || r.min)) : 0

  if (n === 0) {
    return {
      h1: title,
      intro: `We don't have colleges listed for this exact combination of filters yet. Try removing a filter, or ask for a free shortlist and a counsellor will suggest the closest matches in ${where}.`,
      body: "",
      faqs: [],
    }
  }

  const intro = [
    `Looking for **${title}** (${YEAR})? ${n} ${n === 1 ? "college is" : "colleges are"} listed here${courses.length ? `, offering programmes such as ${list(courses).replace(/.$/, "")}` : ""}. Compare them on fees, NAAC grade, entrance exams accepted and hostel facilities to shortlist the right options.`,
    names.length ? `Popular names on this list include ${list(names)}.${exams.length ? ` Admissions are mostly through ${list(exams)}, depending on the course and institute.` : ""}` : "",
    `Use the filters on the left to narrow by stream, course, exam, fees or institute type; this page updates as you change them.`,
  ].filter(Boolean).join("\n\n")

  const rows: string[] = [
    `| Particulars | Details |`, `| --- | --- |`,
    `| Total colleges | ${n} |`,
    `| Government / public | ${govt} |`,
    `| Private / deemed | ${n - govt} |`,
    ...(hostel ? [`| Colleges with hostel | ${hostel} |`] : []),
    ...(courses.length ? [`| Popular courses | ${courses.join(", ")} |`] : []),
    ...(exams.length ? [`| Top exams accepted | ${exams.join(", ")} |`] : []),
    ...(maxFee ? [`| Annual fees (listed) | ${lakh(minFee)} – ${lakh(maxFee)} |`] : []),
  ]
  const body = [`## Key Highlights\n${rows.join("\n")}`, `## How to choose\nCompare fees against the course and city, check which entrance exam each college accepts, and look at NAAC grade and hostel availability. Fees and cutoffs change every year, so confirm them on the college's official website before applying.`].join("\n\n")

  const faqs = [
    { q: `How many ${title.toLowerCase()} are listed?`, a: `${n} ${n === 1 ? "college is" : "colleges are"} listed for this filter on CampusLelo. Change the filters to see more or fewer results.` },
    ...(exams.length ? [{ q: `Which entrance exams are accepted?`, a: `Colleges here mainly accept ${list(exams)}. The exact exam depends on the course and the institute.` }] : []),
    ...(maxFee ? [{ q: `What are the fees?`, a: `Listed annual fees range from ${lakh(minFee)} to ${lakh(maxFee)}, depending on the college and programme. Confirm the latest fee schedule with the college.` }] : []),
  ]
  return { h1: title, intro, body, faqs }
}
