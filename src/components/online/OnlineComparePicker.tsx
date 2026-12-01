"use client"
import { useRouter } from "next/navigation"
import { useTransition } from "react"

/** Three university slots plus a program selector; every change rewrites the compare URL */
export default function OnlineComparePicker({ options, selected, programs, program }: {
  options: { slug: string; name: string }[]
  selected: string[]
  programs: { slug: string; label: string }[]
  program?: string
}) {
  const router = useRouter()
  const [pending, start] = useTransition()
  const go = (slugs: string[], prog?: string) => {
    const u = slugs.filter(Boolean)
    const qs = new URLSearchParams()
    if (u.length) qs.set("u", u.join(","))
    if (prog) qs.set("program", prog)
    start(() => router.push(`/online-universities/compare${qs.toString() ? `?${qs}` : ""}`, { scroll: false }))
  }
  const slots = [0, 1, 2].map((i) => selected[i] ?? "")
  const sel = "w-full rounded-xl bg-white px-3 py-2.5 text-sm font-semibold text-[#012858] shadow-sm ring-1 ring-gray-200 focus:outline-none focus:ring-2 focus:ring-[#024692]/40"
  return (
    <div className={`grid gap-3 sm:grid-cols-4 ${pending ? "opacity-60" : ""}`}>
      {slots.map((s, i) => (
        <label key={i} className="block">
          <span className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-gray-500">University {i + 1}</span>
          <select className={sel} value={s} onChange={(e) => { const next = [...slots]; next[i] = e.target.value; go(next, program) }}>
            <option value="">Choose a university</option>
            {options.filter((o) => o.slug === s || !slots.includes(o.slug)).map((o) => <option key={o.slug} value={o.slug}>{o.name}</option>)}
          </select>
        </label>
      ))}
      <label className="block">
        <span className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-gray-500">Compare fees for</span>
        <select className={sel} value={program ?? ""} onChange={(e) => go(slots, e.target.value || undefined)}>
          <option value="">All programs</option>
          {programs.map((p) => <option key={p.slug} value={p.slug}>{p.label}</option>)}
        </select>
      </label>
    </div>
  )
}
