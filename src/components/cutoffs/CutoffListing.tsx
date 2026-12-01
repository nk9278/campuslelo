"use client"
import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { RotateCcw, SlidersHorizontal, X, Target } from "lucide-react"
import type { CutoffRow } from "@/lib/cutoffData"
import { cutoffCandidateKeys, cutoffParts, facetValue, generateCutoffContent, type CutoffFacet } from "@/lib/cutoffFilters"
import { slugValue } from "@/lib/filterContent"
import { Section } from "@/components/colleges/CollegeFilters"
import ListingContent from "@/components/listing/ListingContent"
import CutoffCard from "./CutoffCard"

type Sel = Record<CutoffFacet, string[]>
const GROUPS: { key: CutoffFacet; title: string }[] = [
  { key: "exam", title: "Exam" },
  { key: "year", title: "Admission Year" },
  { key: "category", title: "Category" },
  { key: "stream", title: "Stream" },
  { key: "state", title: "State" },
]
const EMPTY: Sel = { exam: [], year: [], category: [], stream: [], state: [] }
const PAGE = 30
const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase()
const passes = (r: CutoffRow, sel: Sel, skip?: CutoffFacet) =>
  GROUPS.every(({ key }) => key === skip || sel[key].length === 0 || sel[key].some((s) => same(s, facetValue(r, key))))

/** Cutoff listing: filter sidebar, URL-synced filters, full-width content box on top. */
export default function CutoffListing({ rows }: { rows: CutoffRow[] }) {
  const router = useRouter()
  const sp = useSearchParams()
  const [sel, setSel] = useState<Sel>(() => {
    const s = { ...EMPTY }
    for (const { key } of GROUPS) s[key] = (sp.get(key) ?? "").split(",").filter(Boolean)
    return s
  })
  const [mobileOpen, setMobileOpen] = useState(false)
  const [visible, setVisible] = useState(PAGE)

  const apply = (next: Sel) => {
    setSel(next)
    setVisible(PAGE)
    const p = new URLSearchParams()
    for (const { key } of GROUPS) if (next[key].length) p.set(key, next[key].join(","))
    router.replace(p.toString() ? `/cutoffs?${p}` : "/cutoffs", { scroll: false })
  }
  const toggle = (k: CutoffFacet, v: string) => apply({ ...sel, [k]: sel[k].some((s) => same(s, v)) ? sel[k].filter((s) => !same(s, v)) : [...sel[k], v] })

  const matched = useMemo(() =>
    rows.filter((r) => passes(r, sel)).sort((a, b) =>
      Number(b.verified) - Number(a.verified) || b.admissionYear - a.admissionYear || a.examLabel.localeCompare(b.examLabel) || (b.value ?? -1) - (a.value ?? -1)),
  [rows, sel])

  const single = (k: CutoffFacet) => (sel[k].length === 1 ? sel[k][0] : "")
  const parts = useMemo(() => cutoffParts({ exam: single("exam"), year: single("year"), category: single("category"), stream: single("stream"), state: single("state") }), [sel]) // eslint-disable-line react-hooks/exhaustive-deps
  const keys = useMemo(() => cutoffCandidateKeys(parts), [parts])
  const auto = useMemo(() => generateCutoffContent(parts, matched), [parts, matched])
  // Exam-only selection has a static page
  const examSlug = parts.length === 1 && parts[0].facet === "exam" ? rows.find((r) => same(r.examLabel, parts[0].value))?.exam : undefined

  const options = useMemo(() => {
    const out = {} as Record<CutoffFacet, { value: string; count: number }[]>
    for (const { key } of GROUPS) {
      const counts = new Map<string, number>()
      for (const r of rows) if (passes(r, sel, key)) { const v = facetValue(r, key); if (v) counts.set(v, (counts.get(v) ?? 0) + 1) }
      const labels = new Set(rows.map((r) => facetValue(r, key)).filter(Boolean))
      sel[key].forEach((s) => labels.add(s))
      out[key] = [...labels].map((value) => ({ value, count: counts.get(value) ?? 0 }))
        .sort(key === "year" ? (a, b) => Number(b.value) - Number(a.value) : (a, b) => b.count - a.count || a.value.localeCompare(b.value))
    }
    return out
  }, [rows, sel])

  const active = GROUPS.reduce((n, g) => n + sel[g.key].length, 0)
  const chips = GROUPS.flatMap((g) => sel[g.key].map((v) => ({ key: g.key, value: v })))

  useEffect(() => {
    if (!mobileOpen) return
    const prev = document.body.style.overflow
    document.body.style.overflow = "hidden"
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setMobileOpen(false) }
    window.addEventListener("keydown", esc)
    return () => { document.body.style.overflow = prev; window.removeEventListener("keydown", esc) }
  }, [mobileOpen])

  const body = (
    <>
      {GROUPS.map(({ key, title }) =>
        options[key].length < 2 && sel[key].length === 0 ? null : (
          <Section key={key} title={title} selectedCount={sel[key].length} defaultOpen={key !== "state"} options={options[key]}
            onToggle={(v) => toggle(key, v)} isOn={(v) => sel[key].some((s) => same(s, v))} />
        ),
      )}
    </>
  )
  const header = (
    <div className="flex items-center justify-between">
      <h2 className="flex items-center gap-2 text-base font-extrabold text-[#012858]">
        <SlidersHorizontal className="h-4 w-4 text-[#C90D11]" aria-hidden="true" /> Filter By
        {active > 0 && <span className="rounded-full bg-[#E0170F] px-2 py-0.5 text-xs font-bold text-white">{active}</span>}
      </h2>
      {active > 0 && (
        <button type="button" onClick={() => apply(EMPTY)} className="inline-flex items-center gap-1 text-xs font-bold text-[#C90D11] hover:underline">
          <RotateCcw className="h-3 w-3" aria-hidden="true" /> Reset all
        </button>
      )}
    </div>
  )
  const shown = matched.slice(0, visible)

  return (
    <div className="mx-auto max-w-[calc(var(--container-7xl)+6rem)] px-5 py-8 sm:px-8 lg:px-12">
      <ListingContent candidateKeys={keys} auto={auto} pageHref={examSlug ? `/cutoffs/${slugValue(examSlug)}` : null} label="About these cutoffs" />

      <Link href="/cutoff-finder" className="mb-6 flex items-center justify-between gap-4 rounded-2xl bg-gradient-to-r from-[#012858] to-[#024692] px-5 py-4 text-white shadow-sm hover:opacity-95">
        <span className="flex items-center gap-3"><Target className="h-6 w-6 text-[#FFB59E]" aria-hidden="true" /><span><strong className="block text-sm">Cutoff finder</strong><span className="text-xs text-blue-100">Enter your percentile, score or rank and see which colleges you clear</span></span></span>
        <span className="rounded-xl bg-[#E0170F] px-4 py-2 text-xs font-bold">Check now →</span>
      </Link>

      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        <div className="lg:w-72 lg:shrink-0 lg:self-stretch">
          <aside aria-label="Filter cutoffs" className="hidden rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-200 lg:sticky lg:top-[calc(var(--leadbar-h,0px)+5rem)] lg:block lg:max-h-[calc(100vh-6.5rem-var(--leadbar-h,0px))] lg:overflow-y-auto [scrollbar-width:thin]">
            {header}
            <div className="mt-2">{body}</div>
          </aside>
          {mobileOpen && (
            <div className="fixed inset-0 z-[120] lg:hidden" role="dialog" aria-modal="true" aria-label="Filter cutoffs">
              <div className="sheet-up absolute inset-0 flex h-full flex-col bg-white">
                <div className="flex items-center justify-between border-b border-gray-100 px-5 py-3.5">
                  {header}
                  <button type="button" onClick={() => setMobileOpen(false)} aria-label="Close filters" className="ml-3 flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 text-gray-700"><X className="h-5 w-5" aria-hidden="true" /></button>
                </div>
                <div className="flex-1 overflow-y-auto px-5">{body}</div>
                <div className="flex gap-3 border-t border-gray-100 px-5 py-4">
                  <button type="button" onClick={() => apply(EMPTY)} className="flex-1 rounded-xl border border-gray-200 py-3 text-sm font-semibold text-gray-700">Reset</button>
                  <button type="button" onClick={() => setMobileOpen(false)} className="flex-[2] rounded-xl bg-[#E0170F] py-3 text-sm font-bold text-white">Show {matched.length} cutoffs</button>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="mb-4 flex flex-wrap items-center gap-3 rounded-2xl bg-white px-4 py-3 shadow-sm ring-1 ring-gray-200">
            <button type="button" onClick={() => setMobileOpen(true)} className="inline-flex items-center gap-2 rounded-xl bg-[#012858] px-4 py-2 text-sm font-bold text-white shadow-md lg:hidden">
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" /> Filters
              {active > 0 && <span className="rounded-full bg-[#E0170F] px-1.5 text-xs">{active}</span>}
            </button>
            <p className="text-sm text-gray-600" aria-live="polite"><span className="text-lg font-extrabold text-[#012858]">{matched.length}</span> cutoff {matched.length === 1 ? "figure" : "figures"} found</p>
          </div>

          {chips.length > 0 && (
            <div className="mb-5 flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-gray-500">Active:</span>
              {chips.map((c) => (
                <button key={c.key + c.value} type="button" onClick={() => toggle(c.key, c.value)} aria-label={`Remove filter ${c.value}`}
                  className="fade-in group inline-flex items-center gap-1.5 rounded-full bg-blue-50 py-1 pl-3 pr-2 text-xs font-bold text-[#012858] ring-1 ring-blue-100 transition-all hover:bg-[#012858] hover:text-white">
                  {c.value}<X className="h-3.5 w-3.5 rounded-full bg-white/70 p-0.5 text-[#012858] group-hover:bg-white/20 group-hover:text-white" aria-hidden="true" />
                </button>
              ))}
              <button type="button" onClick={() => apply(EMPTY)} className="ml-1 text-xs font-bold text-[#C90D11] underline-offset-2 hover:underline">Clear all</button>
            </div>
          )}

          {matched.length === 0 ? (
            <div className="rounded-3xl bg-white p-10 text-center shadow-sm ring-1 ring-gray-200">
              <h3 className="text-xl font-extrabold text-[#012858]">No cutoffs match these filters</h3>
              <button type="button" onClick={() => apply(EMPTY)} className="mt-6 rounded-xl bg-[#E0170F] px-6 py-3 text-sm font-bold text-white hover:bg-[#C90D11]">Clear all filters</button>
            </div>
          ) : (
            <>
              <div className="space-y-3">{shown.map((r) => <CutoffCard key={r.id} r={r} />)}</div>
              {shown.length < matched.length && (
                <div className="mt-6 text-center">
                  <button type="button" onClick={() => setVisible((v) => v + PAGE)} className="rounded-xl bg-[#012858] px-8 py-3 text-sm font-bold text-white hover:bg-[#024692]">Show {Math.min(PAGE, matched.length - shown.length)} more</button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
