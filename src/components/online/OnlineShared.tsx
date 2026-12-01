import Link from "next/link"
import { ArrowUpRight, BadgeCheck, GitCompare, IndianRupee, Layers, MapPin, TriangleAlert } from "lucide-react"
import { type OnlineUniversity, type OnlineProgram, feeRange, inr, initials, place } from "@/lib/onlineUniversities"
import { cn } from "@/lib/utils"

export const ONLINE_CONTAINER = "mx-auto max-w-[calc(var(--container-7xl)+6rem)] px-5 sm:px-8 lg:px-12"
export const uniHref = (u: { slug: string }) => `/online-universities/${u.slug}`
export const programHref = (u: { slug: string }, p: { slug: string }) => `/online-universities/${u.slug}/${p.slug}`
export const compareHref = (slugs: string[], program?: string) => `/online-universities/compare?u=${slugs.join(",")}${program ? `&program=${program}` : ""}`

export function UniLogo({ u, size = "md" }: { u: OnlineUniversity; size?: "md" | "lg" }) {
  const box = size === "lg" ? "h-20 w-20 sm:h-24 sm:w-24 rounded-2xl p-2" : "h-14 w-14 rounded-xl p-1.5"
  return (
    <span className={cn("flex shrink-0 items-center justify-center overflow-hidden bg-white shadow-sm ring-1 ring-gray-200", box)}>
      {u.logo_url
        // eslint-disable-next-line @next/next/no-img-element
        ? <img src={u.logo_url} alt={`${u.name} logo`} className="h-full w-full object-contain" />
        : <span className={cn("bg-gradient-to-br from-[#E0170F] to-[#024692] bg-clip-text text-center font-black leading-tight text-transparent", size === "lg" ? "text-lg" : "text-xs")}>{initials(u)}</span>}
    </span>
  )
}

export function ApprovalChips({ approvals, max = 99, className }: { approvals: string[]; max?: number; className?: string }) {
  if (!approvals.length) return null
  return (
    <div className={cn("flex flex-wrap gap-1", className)}>
      {approvals.slice(0, max).map((a) => (
        <span key={a} className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
          <BadgeCheck className="h-3 w-3" aria-hidden="true" />{a}
        </span>
      ))}
      {approvals.length > max && <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-semibold text-gray-600">+{approvals.length - max} more</span>}
    </div>
  )
}

/** Shown on every online page while it is rendering the built-in demo rows (development only) */
export function DemoBanner({ show }: { show: boolean }) {
  if (!show) return null
  return (
    <div className="flex items-start gap-2 rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-900 ring-1 ring-amber-200">
      <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <span><strong>Demo data (development only).</strong> These universities are made up so you can preview the layout. Add real ones at Admin → Online Universities; the demo rows never appear on the live site.</span>
    </div>
  )
}

/** Listing card: one university, with its matching programs */
export function UniversityCard({ u, matches, program }: { u: OnlineUniversity; matches?: OnlineProgram[]; program?: string }) {
  const shown = matches && matches.length ? matches : u.programs
  const range = feeRange(u)
  return (
    <article className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-200 transition-all hover:shadow-xl hover:shadow-blue-950/10 hover:ring-[#012858]/25">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <div className="flex min-w-0 flex-1 gap-4">
          <UniLogo u={u} />
          <div className="min-w-0 flex-1">
            <h3 className="text-base font-extrabold leading-snug text-[#012858] sm:text-lg">
              <Link href={uniHref(u)} className="hover:text-[#C90D11]">{u.name}</Link>
            </h3>
            <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-gray-500">
              {place(u) && <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" aria-hidden="true" />{place(u)}</span>}
              {u.naac_grade && <span>NAAC {u.naac_grade}</span>}
              {u.established && <span>Est. {u.established}</span>}
            </p>
            <ApprovalChips approvals={u.approvals} max={4} className="mt-2" />
          </div>
        </div>
        <div className="flex shrink-0 gap-4 rounded-xl bg-gray-50 px-4 py-3 sm:flex-col sm:gap-1 sm:text-right">
          <div>
            <p className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-gray-500 sm:justify-end"><IndianRupee className="h-3 w-3" aria-hidden="true" />Total fees</p>
            <p className="text-sm font-extrabold text-[#012858]">{range ? (range.min === range.max ? inr(range.min) : `${inr(range.min)} – ${inr(range.max)}`) : "On request"}</p>
          </div>
          <div>
            <p className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-gray-500 sm:justify-end"><Layers className="h-3 w-3" aria-hidden="true" />Programs</p>
            <p className="text-sm font-extrabold text-[#012858]">{u.programs.length}</p>
          </div>
        </div>
      </div>

      {shown.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-1.5 border-t border-gray-100 pt-3">
          {shown.slice(0, 6).map((p) => (
            <Link key={p.id} href={programHref(u, p)} className="rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-semibold text-[#024692] transition-colors hover:bg-[#012858] hover:text-white">
              {p.name}{p.total_fees ? <span className="font-medium opacity-75"> · {inr(p.total_fees)}</span> : null}
            </Link>
          ))}
          {shown.length > 6 && <Link href={`${uniHref(u)}#courses`} className="rounded-lg px-2 py-1 text-xs font-semibold text-gray-500 hover:text-[#C90D11]">+{shown.length - 6} more</Link>}
        </div>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
        <Link href={uniHref(u)} className="flex flex-1 items-center justify-center rounded-xl bg-[#012858] px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#024692] sm:flex-none">View university</Link>
        <Link href={compareHref([u.slug], program)} className="flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-semibold text-[#012858] ring-1 ring-gray-200 hover:ring-[#012858]/40">
          <GitCompare className="h-4 w-4" aria-hidden="true" />Compare
        </Link>
        {u.brochure_url && (
          <a href={u.brochure_url} target="_blank" rel="noopener noreferrer nofollow" className="flex items-center justify-center gap-1 rounded-xl px-4 py-2.5 text-sm font-semibold text-[#C90D11] ring-1 ring-rose-200 hover:bg-rose-50">
            Brochure <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        )}
      </div>
    </article>
  )
}
