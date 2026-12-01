import { scholarships, type Scholarship } from "@/data/scholarships"
import { slugValue, type FilterContentRecord } from "@/lib/filterContent"

// ── Scholarship listing filters (provider, stream) ───────────────────────────
// Same model as the college / course / exam filters: a selection maps to a key ("scholarship:provider=government|stream=mba"),
// content resolves admin record → broader record → generated text, and each useful combination has a static page,
// e.g. /scholarships/government-scholarships, /scholarships/mba-scholarships, /scholarships/government-engineering-scholarships.

export interface ScholarshipPart { facet: "provider" | "stream"; value: string; slug: string }

const ORDER = ["provider", "stream"] as const
const DROP = ["stream", "provider"] as const
const UNIVERSAL = /^all( streams)?$/i

/** "🏛️ Government" → "Government" */
export const providerOf = (s: Scholarship) => s.badge.replace(/^[^A-Za-z]+/, "").trim()
const cleanStream = (v: string) => v.replace(/\(.*?\)/g, "").trim()
const isUniversal = (s: Scholarship) => s.stream.some((v) => UNIVERSAL.test(v.trim()))

export const providers = () => [...new Set(scholarships.map(providerOf))]
export const streamValues = () => [...new Set(scholarships.flatMap((s) => s.stream).filter((v) => !UNIVERSAL.test(v.trim())).map(cleanStream))]

export const schPart = (facet: ScholarshipPart["facet"], value: string): ScholarshipPart => ({ facet, value, slug: slugValue(value) })

export function schParts(sel: { provider?: string; stream?: string }): ScholarshipPart[] {
  return ORDER.filter((f) => sel[f]?.trim()).map((f) => schPart(f, sel[f]!.trim()))
}

export const schKey = (parts: { facet: string; slug: string }[]) =>
  "scholarship:" + (parts.length ? parts.map((p) => `${p.facet}=${p.slug}`).join("|") : "all")

export function schCandidateKeys(parts: ScholarshipPart[]): string[] {
  const keys = [schKey(parts)]
  let cur = [...parts]
  for (const d of DROP) {
    if (cur.some((p) => p.facet === d)) { cur = cur.filter((p) => p.facet !== d); keys.push(schKey(cur)) }
  }
  return [...new Set(keys)]
}

export const schKeyFromSelection = (sel: { provider?: string; stream?: string }) => schKey(schParts(sel))

export function schPageSlug(parts: ScholarshipPart[]): string | null {
  if (parts.length === 0) return null
  const g = (f: string) => parts.find((p) => p.facet === f)?.slug
  return `${[g("provider"), g("stream")].filter(Boolean).join("-")}-scholarships`
}

export function matchesStream(s: Scholarship, stream: string) {
  return isUniversal(s) || s.stream.some((v) => cleanStream(v).toLowerCase() === stream.toLowerCase())
}

export function filterScholarships(parts: ScholarshipPart[], list: Scholarship[] = scholarships): Scholarship[] {
  const g = (f: string) => parts.find((p) => p.facet === f)?.value
  return list.filter((s) => (!g("provider") || providerOf(s).toLowerCase() === g("provider")!.toLowerCase()) && (!g("stream") || matchesStream(s, g("stream")!)))
}

export function schTitle(parts: ScholarshipPart[]): string {
  const g = (f: string) => parts.find((p) => p.facet === f)?.value
  const lead = [g("provider"), g("stream")].filter(Boolean).join(" ")
  return `${lead ? lead + " " : ""}Scholarships 2026`
}

const list = (a: string[]) => (a.length <= 1 ? a.join("") : `${a.slice(0, -1).join(", ")} and ${a[a.length - 1]}`)

export interface SchAutoContent { h1: string; intro: string; body: string; faqs: { q: string; a: string }[] }

/** Generated copy for a scholarship filter, from the scholarship data only (names, amounts, deadlines, links) */
export function generateScholarshipContent(parts: ScholarshipPart[], matched: Scholarship[]): SchAutoContent {
  const h1 = schTitle(parts)
  const n = matched.length
  if (n === 0) {
    return { h1, intro: "No scholarships are listed for this exact combination yet. Remove a filter to see related scholarships, or ask for free help with applications.", body: "", faqs: [] }
  }
  const intro = [
    `Looking for **${h1}**? ${n} ${n === 1 ? "scholarship is" : "scholarships are"} listed here: ${list(matched.slice(0, 5).map((s) => s.name))}${n > 5 ? " and more" : ""}. Check the amount, income limit, deadline and eligibility, then apply on the official portal.`,
    `Amounts, deadlines and eligibility change every year, so confirm them on the official website before applying.`,
    `Use the filters to narrow by provider or stream; this page updates as you change them.`,
  ].join("\n\n")
  const rows = [`| Scholarship | Amount | Deadline |`, `| --- | --- | --- |`, ...matched.map((s) => `| ${s.name} | ${s.amount} | ${s.deadline} |`)]
  const body = [
    `## ${h1}: Amount and Deadline\n${rows.join("\n")}`,
    `## How to apply\nRegister on the official portal linked on each scholarship, keep your Aadhaar, income or caste certificate and marksheets ready, and apply before the deadline. You can apply to more than one scholarship if you meet each one's eligibility.`,
  ].join("\n\n")
  const faqs = [
    { q: `How many ${h1.toLowerCase()} are listed?`, a: `${n} ${n === 1 ? "scholarship is" : "scholarships are"} listed for this filter on CampusLelo.` },
    { q: "Where do I apply?", a: "Each scholarship links to its official portal. Apply there directly; CampusLelo never charges for applications." },
  ]
  return { h1, intro, body, faqs }
}

// ── Static page enumeration ──────────────────────────────────────────────────
export interface SchPageDef { slug: string; parts: ScholarshipPart[]; count: number }
let cache: Map<string, SchPageDef> | null = null

function build(): Map<string, SchPageDef> {
  const out = new Map<string, SchPageDef>()
  const add = (parts: ScholarshipPart[]) => {
    const slug = schPageSlug(parts)
    const count = filterScholarships(parts).length
    if (slug && count > 0 && !out.has(slug)) out.set(slug, { slug, parts, count })
  }
  for (const p of providers()) add([schPart("provider", p)])
  for (const s of streamValues()) add([schPart("stream", s)])
  for (const p of providers()) for (const s of streamValues()) add([schPart("provider", p), schPart("stream", s)])
  return out
}
export const schPageMap = () => (cache ??= build())
export const getSchPage = (slug: string) => schPageMap().get(slug) ?? null
export const allSchSlugs = () => [...schPageMap().keys()]

export async function getSchRecord(parts: ScholarshipPart[]): Promise<FilterContentRecord | null> {
  const keys = schCandidateKeys(parts)
  try {
    const { createAdminClient } = await import("@/lib/db/client")
    const { data } = await createAdminClient()
      .from("filter_content")
      .select("filter_key,h1,meta_title,meta_description,intro,body,faqs,updated_by,updated_at")
      .in("filter_key", keys)
      .eq("status", "published")
    const byKey = new Map((data ?? []).map((r: { filter_key: string }) => [r.filter_key, r]))
    for (const k of keys) {
      const r = byKey.get(k) as (FilterContentRecord & { updated_at?: string }) | undefined
      if (r) return { ...r, updated_on: r.updated_at ?? null, ...(k === keys[0] ? {} : { h1: null, meta_title: null, meta_description: null }) }
    }
  } catch { /* generated text is used */ }
  return null
}
