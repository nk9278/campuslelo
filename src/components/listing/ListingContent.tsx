"use client"
import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { ChevronDown } from "lucide-react"
import type { FilterContentRecord } from "@/lib/filterContent"
import { splitSections } from "@/lib/collegeContent"
import RichContent from "@/components/colleges/RichContent"

export interface ListingAuto { h1: string; intro: string; body: string; faqs: { q: string; a: string }[] }

/**
 * Full-width content box for a filtered listing (courses, exams, ...).
 * Shows the admin record for the exact filter, else a broader record, else the generated text.
 */
export default function ListingContent({ candidateKeys, auto, pageHref, label }: {
  candidateKeys: string[]
  auto: ListingAuto
  pageHref?: string | null   // static page for this filter, shown as "Open full page →"
  label: string
}) {
  const keyStr = candidateKeys.join(",")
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

  const h1 = (record?.exact && record.h1) || auto.h1
  const intro = (record?.intro as string | null | undefined) || auto.intro
  const body = (record?.body as string | null | undefined) || auto.body
  const faqs = record?.faqs?.length ? record.faqs : auto.faqs
  const sections = useMemo(() => splitSections(body), [body])
  const updated = record?.updated_on ? new Date(record.updated_on).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : null

  return (
    <section aria-label={label} className="mb-6 overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-200">
      <div className="border-b border-blue-100 bg-blue-50/70 px-5 py-3.5"><h2 className="text-xl font-extrabold text-[#012858]">{h1}</h2></div>
      <div className="px-5 pt-4 pb-3">
        <div className={open ? "" : "max-h-28 overflow-hidden [mask-image:linear-gradient(to_bottom,black_55%,transparent)]"}>
          <RichContent text={intro} />
          {open && (
            <>
              {sections.intro && <RichContent text={sections.intro} />}
              {sections.sections.map((s) => (
                <div key={s.id}><h3 className="text-base font-bold text-gray-900 mt-5 mb-1">{s.title}</h3><RichContent text={s.body} /></div>
              ))}
              {faqs.length > 0 && (
                <div className="mt-4">
                  <h3 className="text-base font-bold text-gray-900 mb-2">Frequently Asked Questions</h3>
                  <div className="divide-y divide-gray-100">
                    {faqs.map((f, i) => (
                      <details key={i} className="group py-2.5">
                        <summary className="cursor-pointer list-none text-sm font-semibold text-gray-900 flex justify-between gap-4">{f.q}<span className="text-gray-400 group-open:rotate-180 transition-transform">⌄</span></summary>
                        <p className="text-sm text-gray-600 leading-relaxed mt-1.5">{f.a}</p>
                      </details>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
        <div className="flex items-center justify-between gap-3 pt-2">
          <p className="text-xs text-gray-500">{record?.updated_by ? <>Updated by <strong className="text-[#024692]">{record.updated_by}</strong>{updated && <> · {updated}</>}</> : "Figures update with your filters"}</p>
          <div className="flex items-center gap-4">
            {pageHref && <Link href={pageHref} className="text-sm font-semibold text-[#C90D11] hover:underline">Open full page →</Link>}
            <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:underline">
              {open ? "Read Less" : "Read More..."}<ChevronDown className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
