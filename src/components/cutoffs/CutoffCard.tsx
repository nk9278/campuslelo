import Link from "next/link"
import { BadgeCheck, AlertTriangle, ExternalLink, MapPin } from "lucide-react"
import type { CutoffRow } from "@/lib/cutoffData"
import { formatCutoff } from "@/lib/cutoffData"
import { collegeHref } from "@/lib/collegeHref"

/** One cutoff figure with its type, sectionals and source */
export default function CutoffCard({ r }: { r: CutoffRow }) {
  return (
    <article className="rounded-2xl bg-white p-4 ring-1 ring-gray-200 transition-all hover:shadow-md hover:ring-[#012858]/25 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="text-base font-extrabold leading-snug text-gray-900">
            {r.collegeSlug ? <Link href={collegeHref(r.collegeSlug)} className="hover:text-[#C90D11]">{r.collegeName}</Link> : r.collegeName}
          </h3>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-xs text-gray-600">
            {(r.city || r.state) && <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5 text-[#C90D11]" aria-hidden="true" />{[r.city, r.state].filter(Boolean).join(", ")}</span>}
            <span className="rounded-full bg-indigo-50 px-2 py-0.5 font-semibold text-indigo-700">{r.examCycle}</span>
            <span className="rounded-full bg-gray-100 px-2 py-0.5 font-semibold text-gray-700">{r.category}</span>
            {r.program && <span className="text-gray-500">{r.program}</span>}
            {r.round && <span className="text-gray-500">{r.round}</span>}
          </div>
        </div>
        <div className="text-right">
          <p className="text-xl font-extrabold text-[#012858]">{formatCutoff(r)}</p>
          <p className={r.kind === "minimum" ? "text-[11px] font-bold uppercase tracking-wider text-amber-700" : "text-[11px] font-bold uppercase tracking-wider text-emerald-700"}>
            {r.kind === "minimum" ? "Minimum for shortlist" : "Closing cutoff"}
          </p>
        </div>
      </div>

      {r.sectional.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {r.sectional.map((s) => (
            <span key={s.name} className="rounded-lg bg-gray-50 px-2.5 py-1 text-xs ring-1 ring-gray-100"><span className="text-gray-500">{s.name}</span> <strong className="text-gray-900">{s.value}</strong></span>
          ))}
        </div>
      )}

      {r.note && <p className="mt-3 text-xs leading-relaxed text-gray-500">{r.note}</p>}

      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-gray-100 pt-3 text-xs">
        {r.verified ? (
          <span className="inline-flex items-center gap-1 font-semibold text-emerald-700"><BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />Sourced</span>
        ) : (
          <span className="inline-flex items-center gap-1 font-semibold text-amber-700"><AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />Unverified, no source attached</span>
        )}
        {r.sources.slice(0, 3).map((s) => (
          <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer nofollow" className="inline-flex items-center gap-1 text-[#024692] hover:underline">
            {s.label}<ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
        ))}
      </div>
    </article>
  )
}
