"use client"
import { useEffect, useMemo, useState } from "react"
import { ChevronDown } from "lucide-react"
import type { College } from "@/types"
import type { FiltersState } from "@/lib/collegeFacets"
import { candidateKeys, filterParts, generateAutoContent, pageSlugForParts, type FilterContentRecord } from "@/lib/filterContent"
import RichContent from "@/components/colleges/RichContent"
import Link from "next/link"
import { splitSections } from "@/lib/collegeContent"

/**
 * Content block that changes with the selected filters.
 * Resolution: admin record for the exact filter → record for a broader filter → text generated from the data.
 */
export default function FilterContent({ filters, matched }: { filters: FiltersState; matched: College[] }) {
  const parts = useMemo(() => filterParts(filters), [filters])
  const keys = useMemo(() => candidateKeys(parts), [parts])
  const keyStr = keys.join(",")
  const [record, setRecord] = useState<(FilterContentRecord & { exact?: boolean }) | null>(null)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const ctrl = new AbortController()
    setOpen(false)
    fetch(`/api/filter-content?keys=${encodeURIComponent(keyStr)}`, { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : { record: null }))
      .then((d) => setRecord(d.record ?? null))
      .catch(() => { if (!ctrl.signal.aborted) setRecord(null) })
    return () => ctrl.abort()
  }, [keyStr])

  const pageSlug = useMemo(() => { const sl = pageSlugForParts(parts); const local = parts.some((p) => p.facet === "city" || p.facet === "state"); return sl && matched.length >= (local ? 2 : 1) ? sl : null }, [parts, matched.length])
  const auto = useMemo(() => generateAutoContent(parts, matched), [parts, matched])

  // A broader record only supplies copy that doesn't depend on the exact filters; keep our own title and counts
  const exact = !!record?.exact
  const h1 = (exact && record?.h1) || auto.h1
  const intro = (record?.intro as string | null | undefined) || auto.intro
  const body = (record?.body as string | null | undefined) || auto.body
  const faqs = record?.faqs?.length ? record.faqs : auto.faqs
  const updated = record?.updated_on ? new Date(record.updated_on).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : null

  return (
    <section aria-label="About these colleges" className="mb-5 overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-200">
      <div className="border-b border-blue-100 bg-blue-50/70 px-5 py-3.5">
        <h2 className="text-xl font-extrabold text-[#012858]">{h1}</h2>
      </div>
      <div className="px-5 pt-4 pb-3">
        <div className={open ? "" : "max-h-28 overflow-hidden [mask-image:linear-gradient(to_bottom,black_55%,transparent)]"}>
          <RichContent text={intro} />
          {open && body && (() => { const s = splitSections(body); return (<div className="mt-2">{s.intro && <RichContent text={s.intro} />}{s.sections.map((x) => (<div key={x.id}><h3 className="text-base font-bold text-gray-900 mt-5 mb-1">{x.title}</h3><RichContent text={x.body} /></div>))}</div>) })()}
          {open && faqs.length > 0 && (
            <div className="mt-4">
              <h3 className="text-base font-bold text-gray-900 mb-2">Frequently Asked Questions</h3>
              <div className="divide-y divide-gray-100">
                {faqs.map((f, i) => (
                  <details key={i} className="group py-2.5">
                    <summary className="cursor-pointer list-none text-sm font-semibold text-gray-900 flex justify-between gap-4">
                      {f.q}<span className="text-gray-400 group-open:rotate-180 transition-transform">⌄</span>
                    </summary>
                    <p className="text-sm text-gray-600 leading-relaxed mt-1.5">{f.a}</p>
                  </details>
                ))}
              </div>
            </div>
          )}
        </div>
        <div className="flex items-center justify-between gap-3 pt-2">
          <p className="text-xs text-gray-500">
            {record?.updated_by ? <>Updated by <strong className="text-[#024692]">{record.updated_by}</strong>{updated && <> · {updated}</>}</> : <>Figures update with your filters</>}
          </p>
          {pageSlug && <Link href={`/colleges/${pageSlug}`} className="text-sm font-semibold text-[#C90D11] hover:underline">Open full page →</Link>}
          <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:underline">
            {open ? "Read Less" : "Read More..."}
            <ChevronDown className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  )
}
