"use client"
import { useRouter, useSearchParams, usePathname } from "next/navigation"
import { useState, useTransition } from "react"
import { Search, SlidersHorizontal, X } from "lucide-react"
import { cn } from "@/lib/utils"

type Opt = { value: string; label?: string; n: number }
export interface OnlineFacetData {
  program: Opt[]
  level: Opt[]
  approval: Opt[]
  state: Opt[]
  naac: Opt[]
  fees: Opt[]
  emi: number
}

const GROUPS: { key: keyof Omit<OnlineFacetData, "emi">; title: string }[] = [
  { key: "program", title: "Program" },
  { key: "level", title: "Level" },
  { key: "fees", title: "Total fees" },
  { key: "approval", title: "Approvals" },
  { key: "naac", title: "NAAC grade" },
  { key: "state", title: "University location" },
]

/** Filter sidebar for /online-universities. Writes selections to the URL; the page re-renders on the server. */
export default function OnlineFiltersSidebar({ facets }: { facets: OnlineFacetData }) {
  const router = useRouter()
  const pathname = usePathname()
  const sp = useSearchParams()
  const [pending, start] = useTransition()
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState(sp.get("q") ?? "")

  const selected = (k: string) => (sp.get(k) ?? "").split(",").filter(Boolean)
  const push = (next: URLSearchParams) => start(() => router.push(`${pathname}${next.toString() ? `?${next}` : ""}`, { scroll: false }))
  const toggle = (k: string, v: string) => {
    const cur = selected(k)
    const nextVals = cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v]
    const next = new URLSearchParams(sp.toString())
    if (nextVals.length) next.set(k, nextVals.join(","))
    else next.delete(k)
    push(next)
  }
  const setEmi = (on: boolean) => { const next = new URLSearchParams(sp.toString()); if (on) next.set("emi", "1"); else next.delete("emi"); push(next) }
  const submitQ = (e: React.FormEvent) => { e.preventDefault(); const next = new URLSearchParams(sp.toString()); if (q.trim()) next.set("q", q.trim()); else next.delete("q"); push(next) }
  const active = GROUPS.reduce((n, g) => n + selected(g.key).length, 0) + (sp.get("emi") ? 1 : 0) + (sp.get("q") ? 1 : 0)

  const body = (
    <div className={cn("space-y-5", pending && "opacity-60")}>
      <form onSubmit={submitQ} className="flex items-center rounded-xl bg-gray-50 pl-3 ring-1 ring-gray-200 focus-within:ring-[#024692]/40">
        <Search className="h-4 w-4 text-gray-400" aria-hidden="true" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search university or program" aria-label="Search online universities" className="min-w-0 flex-1 bg-transparent px-2 py-2.5 text-sm outline-none" />
      </form>
      {GROUPS.map((g) => {
        const opts = facets[g.key]
        if (!opts.length) return null
        const sel = selected(g.key)
        return (
          <fieldset key={g.key}>
            <legend className="mb-2 text-xs font-bold uppercase tracking-wider text-gray-500">{g.title}</legend>
            <div className="max-h-56 space-y-0.5 overflow-y-auto pr-1">
              {opts.map((o) => (
                <label key={o.value} className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm text-gray-700 hover:bg-gray-50">
                  <input type="checkbox" checked={sel.includes(o.value)} onChange={() => toggle(g.key, o.value)} className="h-4 w-4 accent-[#012858]" />
                  <span className="flex-1">{o.label ?? o.value}</span>
                  <span className="text-xs text-gray-400">{o.n}</span>
                </label>
              ))}
            </div>
          </fieldset>
        )
      })}
      {facets.emi > 0 && (
        <label className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50">
          <input type="checkbox" checked={sp.get("emi") === "1"} onChange={(e) => setEmi(e.target.checked)} className="h-4 w-4 accent-[#012858]" />
          <span className="flex-1">EMI available</span><span className="text-xs text-gray-400">{facets.emi}</span>
        </label>
      )}
    </div>
  )

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="flex w-full items-center justify-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-bold text-[#012858] shadow-sm ring-1 ring-gray-200 lg:hidden">
        <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />Filters{active ? ` (${active})` : ""}
      </button>
      <aside className="hidden lg:sticky lg:top-[calc(var(--leadbar-h,0px)+5rem)] lg:block lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-200">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-extrabold text-[#012858]">Filters</h2>
          {active > 0 && <button type="button" onClick={() => push(new URLSearchParams())} className="text-xs font-semibold text-[#C90D11] hover:underline">Reset all</button>}
        </div>
        {body}
      </aside>
      {open && (
        <div className="fixed inset-0 z-[150] lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 right-0 flex w-[min(360px,100%)] flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
              <h2 className="font-extrabold text-[#012858]">Filters</h2>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close filters" className="rounded-lg p-1.5 hover:bg-gray-100"><X className="h-5 w-5" /></button>
            </div>
            <div className="flex-1 overflow-y-auto p-5">{body}</div>
            <div className="grid grid-cols-2 gap-2 border-t border-gray-100 p-4">
              <button type="button" onClick={() => push(new URLSearchParams())} className="rounded-xl py-2.5 text-sm font-bold text-gray-700 ring-1 ring-gray-200">Reset</button>
              <button type="button" onClick={() => setOpen(false)} className="rounded-xl bg-[#012858] py-2.5 text-sm font-bold text-white">Show results</button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
