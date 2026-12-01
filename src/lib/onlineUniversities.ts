import { ONLINE_PROGRAMS } from "@/data/onlinePrograms"
import { DEMO_ONLINE_UNIVERSITIES } from "@/data/onlineUniversitiesDemo"

// Online universities and their programs (tables online_universities / online_programs,
// managed at /admin/online-universities). See database/03-2026-12-01-online-universities.sql.

export interface OnlineProgram {
  id: string
  university_id: string
  slug: string
  name: string
  program_type: string | null
  level: string | null
  duration: string | null
  total_fees: number | null
  fee_per_semester: number | null
  emi_from: number | null
  eligibility: string | null
  specializations: string[]
  about: string | null
  syllabus: string | null
  career_scope: string | null
  status: string
  sort_order: number
}

export interface OnlineUniversity {
  id: string
  slug: string
  name: string
  short_name: string | null
  logo_url: string | null
  city: string | null
  state: string | null
  established: number | null
  naac_grade: string | null
  nirf_rank: number | null
  approvals: string[]
  website_url: string | null
  brochure_url: string | null
  college_slug: string | null
  tagline: string | null
  about: string | null
  highlights: string[]
  admission_process: string | null
  exam_pattern: string | null
  lms_details: string | null
  placement_support: string | null
  placement_partners: string[]
  emi_available: boolean
  emi_details: string | null
  sample_certificate_url: string | null
  exam_mode: string | null
  faqs: { q: string; a: string }[]
  source_url: string | null
  verified_on: string | null
  status: string
  sort_order: number
  programs: OnlineProgram[]
  /** true for the built-in demo rows shown only in development */
  demo?: boolean
}

const arr = (v: unknown): string[] => (Array.isArray(v) ? v.map(String).filter(Boolean) : [])

function normalise(r: Record<string, unknown>): OnlineUniversity {
  const programs = (Array.isArray(r.online_programs) ? r.online_programs : []) as Record<string, unknown>[]
  return {
    ...(r as unknown as OnlineUniversity),
    approvals: arr(r.approvals),
    highlights: arr(r.highlights),
    placement_partners: arr(r.placement_partners),
    faqs: Array.isArray(r.faqs) ? (r.faqs as { q: string; a: string }[]).filter((f) => f?.q && f?.a) : [],
    emi_available: Boolean(r.emi_available),
    sort_order: Number(r.sort_order ?? 100),
    programs: programs
      .filter((p) => (p.status ?? "published") === "published")
      .map((p) => ({ ...(p as unknown as OnlineProgram), specializations: arr(p.specializations), sort_order: Number(p.sort_order ?? 100) }))
      .sort((a, b) => a.sort_order - b.sort_order || a.name.localeCompare(b.name)),
  }
}

let cache: { at: number; list: OnlineUniversity[] } | null = null
const TTL = 60 * 1000

/** Published online universities with their published programs. Demo rows appear only in development when the table is empty or missing. */
export async function getOnlineUniversities(): Promise<OnlineUniversity[]> {
  if (cache && Date.now() - cache.at < TTL) return cache.list
  let list: OnlineUniversity[] = []
  try {
    const { createAdminClient } = await import("@/lib/db/client")
    const { data, error } = await createAdminClient()
      .from("online_universities")
      .select("*, online_programs(*)")
      .eq("status", "published")
      .order("sort_order")
      .order("name")
      .limit(1000)
    if (!error && data) list = (data as Record<string, unknown>[]).map(normalise)
  } catch {}
  if (!list.length && process.env.NODE_ENV !== "production") list = DEMO_ONLINE_UNIVERSITIES
  cache = { at: Date.now(), list }
  return list
}

export async function getOnlineUniversity(slug: string): Promise<OnlineUniversity | null> {
  return (await getOnlineUniversities()).find((u) => u.slug === slug) ?? null
}

/** The online university linked to a campus college (online_universities.college_slug) */
export async function getOnlineUniversityForCollege(collegeSlug: string): Promise<OnlineUniversity | null> {
  return (await getOnlineUniversities()).find((u) => u.college_slug === collegeSlug && !u.demo) ?? null
}

// ── Helpers ──────────────────────────────────────────────────────────────────

export const displayName = (u: OnlineUniversity) => u.short_name || u.name
/** "Amity Online" + "Online MBA" → "Amity Online MBA" (no doubled "Online") */
export const programTitle = (u: OnlineUniversity, p: { name: string }) =>
  `${/^online/i.test(p.name) ? displayName(u).replace(/s+online$/i, "") : displayName(u)} ${p.name}`
export const initials = (u: OnlineUniversity) => (u.short_name || u.name).split(/[\s\-]/)[0].slice(0, 5).toUpperCase()
export const place = (u: OnlineUniversity) => [u.city, u.state].filter(Boolean).join(", ")

export function feeRange(u: OnlineUniversity): { min: number; max: number } | null {
  const fees = u.programs.map((p) => p.total_fees).filter((f): f is number => typeof f === "number" && f > 0)
  return fees.length ? { min: Math.min(...fees), max: Math.max(...fees) } : null
}

export function inr(n: number | null | undefined): string {
  if (!n) return "—"
  if (n >= 100000) return `₹${(n / 100000).toFixed(n % 100000 === 0 ? 0 : 2).replace(/\.?0+$/, "")} L`
  return `₹${n.toLocaleString("en-IN")}`
}
export const inrFull = (n: number | null | undefined) => (n ? `₹${n.toLocaleString("en-IN")}` : "—")

/** Program type for a program: its program_type, or matched from the name */
export function programTypeOf(p: OnlineProgram): string | null {
  if (p.program_type) return p.program_type
  return ONLINE_PROGRAMS.find((t) => t.match.test(p.name))?.slug ?? null
}

export const programsOfType = (u: OnlineUniversity, type: string) => u.programs.filter((p) => programTypeOf(p) === type)

// ── Listing filters ──────────────────────────────────────────────────────────

export const FEE_BANDS = [
  { slug: "under-1-lakh", label: "Under ₹1 L", min: 0, max: 100000 },
  { slug: "1-2-lakh", label: "₹1 L – ₹2 L", min: 100000, max: 200000 },
  { slug: "2-3-lakh", label: "₹2 L – ₹3 L", min: 200000, max: 300000 },
  { slug: "above-3-lakh", label: "Above ₹3 L", min: 300000, max: Infinity },
]

export interface OnlineFilters {
  program: string[]
  level: string[]
  approval: string[]
  state: string[]
  fees: string[]
  naac: string[]
  emi: boolean
  sort: "recommended" | "fees-low" | "fees-high" | "programs"
  q: string
}

const list = (v: string | string[] | undefined) => (Array.isArray(v) ? v : v ? v.split(",") : []).map((s) => s.trim()).filter(Boolean)

export function parseFilters(sp: Record<string, string | string[] | undefined>): OnlineFilters {
  const sort = String(sp.sort ?? "")
  return {
    program: list(sp.program),
    level: list(sp.level),
    approval: list(sp.approval),
    state: list(sp.state),
    fees: list(sp.fees),
    naac: list(sp.naac),
    emi: sp.emi === "1",
    sort: (["fees-low", "fees-high", "programs"].includes(sort) ? sort : "recommended") as OnlineFilters["sort"],
    q: String(sp.q ?? "").trim(),
  }
}

/** Programs of a university that pass the program/level/fees filters */
function matchingPrograms(u: OnlineUniversity, f: OnlineFilters): OnlineProgram[] {
  return u.programs.filter((p) => {
    if (f.program.length && !f.program.includes(programTypeOf(p) ?? "")) return false
    if (f.level.length && !f.level.includes(p.level ?? "")) return false
    if (f.fees.length) {
      const fee = p.total_fees ?? 0
      if (!fee || !f.fees.some((b) => { const band = FEE_BANDS.find((x) => x.slug === b); return band ? fee >= band.min && fee < band.max : false })) return false
    }
    return true
  })
}

export function applyOnlineFilters(all: OnlineUniversity[], f: OnlineFilters): { u: OnlineUniversity; matches: OnlineProgram[] }[] {
  const needsPrograms = f.program.length || f.level.length || f.fees.length
  const q = f.q.toLowerCase()
  const rows = all
    .map((u) => ({ u, matches: matchingPrograms(u, f) }))
    .filter(({ u, matches }) => {
      if (needsPrograms && !matches.length) return false
      if (f.approval.length && !f.approval.every((a) => u.approvals.includes(a))) return false
      if (f.state.length && !f.state.includes(u.state ?? "")) return false
      if (f.naac.length && !f.naac.includes(u.naac_grade ?? "")) return false
      if (f.emi && !u.emi_available) return false
      if (q && !`${u.name} ${u.short_name ?? ""} ${u.city ?? ""} ${u.programs.map((p) => p.name).join(" ")}`.toLowerCase().includes(q)) return false
      return true
    })
  const minFee = (r: { u: OnlineUniversity; matches: OnlineProgram[] }) => {
    const fees = (r.matches.length ? r.matches : r.u.programs).map((p) => p.total_fees ?? 0).filter(Boolean)
    return fees.length ? Math.min(...fees) : Infinity
  }
  if (f.sort === "fees-low") rows.sort((a, b) => minFee(a) - minFee(b))
  if (f.sort === "fees-high") rows.sort((a, b) => (minFee(b) === Infinity ? -1 : minFee(b)) - (minFee(a) === Infinity ? -1 : minFee(a)))
  if (f.sort === "programs") rows.sort((a, b) => b.u.programs.length - a.u.programs.length)
  return rows
}

/** Facet values with counts, for the filter sidebar */
export function onlineFacets(all: OnlineUniversity[]) {
  const count = (vals: (string | null | undefined)[]) => {
    const m = new Map<string, number>()
    for (const v of vals) if (v) m.set(v, (m.get(v) ?? 0) + 1)
    return [...m.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([value, n]) => ({ value, n }))
  }
  return {
    program: ONLINE_PROGRAMS.map((t) => ({ value: t.slug, label: t.label, n: all.filter((u) => programsOfType(u, t.slug).length).length })).filter((x) => x.n > 0),
    level: count(all.flatMap((u) => [...new Set(u.programs.map((p) => p.level))])),
    approval: count(all.flatMap((u) => u.approvals)),
    state: count(all.map((u) => u.state)),
    naac: count(all.map((u) => u.naac_grade)),
    fees: FEE_BANDS.map((b) => ({ value: b.slug, label: b.label, n: all.filter((u) => u.programs.some((p) => p.total_fees && p.total_fees >= b.min && p.total_fees < b.max)).length })),
    emi: all.filter((u) => u.emi_available).length,
  }
}
