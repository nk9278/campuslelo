import { Metadata } from "next"
import Link from "next/link"
import { Check, Minus, GitCompare } from "lucide-react"
import { generateMetadata as genMeta } from "@/lib/seo"
import { getOnlineUniversities, feeRange, inr, inrFull, place, displayName, programsOfType, type OnlineUniversity } from "@/lib/onlineUniversities"
import { ONLINE_PROGRAMS, onlineProgramBySlug } from "@/data/onlinePrograms"
import { ONLINE_CONTAINER, UniLogo, DemoBanner, uniHref, programHref } from "@/components/online/OnlineShared"
import OnlineComparePicker from "@/components/online/OnlineComparePicker"
import OnlineEnquiryButton from "@/components/online/OnlineEnquiryButton"
import { CounsellingPromo } from "@/components/promo/PromoBanner"

export const metadata: Metadata = {
  ...genMeta({
    title: "Compare Online Universities in India: Fees, Approvals, EMI",
    description: "Compare up to three online universities side by side: program fees, duration, approvals, NAAC grade, exam mode, EMI and placement support.",
    path: "/online-universities/compare",
    keywords: ["compare online universities", "online mba comparison", "online university comparison india"],
  }),
  robots: { index: true, follow: true },
}

const yes = <Check className="mx-auto h-5 w-5 text-emerald-600" aria-label="Yes" />
const no = <Minus className="mx-auto h-5 w-5 text-gray-300" aria-label="No" />

export default async function CompareOnlinePage({ searchParams }: { searchParams: Promise<{ u?: string; program?: string }> }) {
  const sp = await searchParams
  const all = await getOnlineUniversities()
  const slugs = (sp.u ?? "").split(",").map((s) => s.trim()).filter(Boolean).slice(0, 3)
  const picked = slugs.map((s) => all.find((u) => u.slug === s)).filter((u): u is OnlineUniversity => Boolean(u))
  const program = sp.program ? onlineProgramBySlug(sp.program) : undefined
  const progOf = (u: OnlineUniversity) => (program ? programsOfType(u, program.slug)[0] : undefined)
  const approvals = [...new Set(picked.flatMap((u) => u.approvals))]

  type Row = { label: string; cell: (u: OnlineUniversity) => React.ReactNode }
  const rows: Row[] = [
    ...(program ? [
      { label: `${program.label} fees`, cell: (u: OnlineUniversity) => { const p = progOf(u); return p ? <Link href={programHref(u, p)} className="font-extrabold text-[#012858] hover:text-[#C90D11]">{inrFull(p.total_fees)}</Link> : <span className="text-gray-400">Not offered</span> } },
      { label: "Duration", cell: (u: OnlineUniversity) => progOf(u)?.duration ?? "—" },
      { label: "Per semester", cell: (u: OnlineUniversity) => inrFull(progOf(u)?.fee_per_semester) },
      { label: "EMI from", cell: (u: OnlineUniversity) => (progOf(u)?.emi_from ? `${inrFull(progOf(u)!.emi_from)}/mo` : "—") },
      { label: "Specialisations", cell: (u: OnlineUniversity) => progOf(u)?.specializations.length || "—" },
      { label: "Eligibility", cell: (u: OnlineUniversity) => <span className="text-xs">{progOf(u)?.eligibility ?? "—"}</span> },
    ] : []),
    { label: "Location", cell: (u) => place(u) || "—" },
    { label: "Established", cell: (u) => u.established ?? "—" },
    { label: "NAAC grade", cell: (u) => u.naac_grade ?? "—" },
    { label: "Online programs", cell: (u) => u.programs.length },
    { label: "Fee range (all programs)", cell: (u) => { const r = feeRange(u); return r ? `${inr(r.min)} – ${inr(r.max)}` : "—" } },
    ...approvals.map((a) => ({ label: a, cell: (u: OnlineUniversity) => (u.approvals.includes(a) ? yes : no) })),
    { label: "Exam mode", cell: (u) => u.exam_mode ?? "—" },
    { label: "EMI available", cell: (u) => (u.emi_available ? yes : no) },
    { label: "Placement support", cell: (u) => (u.placement_support || u.placement_partners.length ? yes : no) },
    { label: "Sample certificate", cell: (u) => (u.sample_certificate_url ? <a href={u.sample_certificate_url} target="_blank" rel="noopener noreferrer" className="text-[#024692] hover:underline">View</a> : no) },
    { label: "Programs offered", cell: (u) => <span className="text-xs leading-relaxed">{u.programs.map((p) => p.name).join(", ") || "—"}</span> },
  ]

  return (
    <div className="bg-surface min-h-screen">
      <div className={`${ONLINE_CONTAINER} space-y-6 py-6 sm:py-8`}>
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-50 via-white to-rose-50 px-5 py-7 shadow-sm ring-1 ring-gray-200 sm:px-8">
          <nav aria-label="Breadcrumb" className="mb-3 flex items-center gap-1.5 text-xs text-gray-500">
            <Link href="/" className="hover:text-[#C90D11]">Home</Link><span aria-hidden="true">›</span>
            <Link href="/online-universities" className="hover:text-[#C90D11]">Online universities</Link><span aria-hidden="true">›</span>
            <span className="text-gray-800">Compare</span>
          </nav>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold text-[#012858] sm:text-3xl"><GitCompare className="h-7 w-7 text-[#E0170F]" aria-hidden="true" />Compare online universities</h1>
          <p className="mt-2 max-w-3xl text-sm text-gray-600 sm:text-base">Pick up to three universities and a program. Fees, approvals, EMI and exam mode line up side by side.</p>
          <div className="mt-5">
            <OnlineComparePicker options={all.map((u) => ({ slug: u.slug, name: u.name }))} selected={picked.map((u) => u.slug)} programs={ONLINE_PROGRAMS.map((p) => ({ slug: p.slug, label: p.label }))} program={program?.slug} />
          </div>
        </section>

        <DemoBanner show={picked.some((u) => u.demo) || (!picked.length && all.some((u) => u.demo))} />

        {picked.length === 0 ? (
          <div className="rounded-2xl bg-white px-6 py-12 text-center shadow-sm ring-1 ring-gray-200">
            <p className="font-extrabold text-[#012858]">Choose universities above to start comparing</p>
            <p className="mt-1 text-sm text-gray-600">Or open any university and press Compare.</p>
            <Link href="/online-universities" className="mt-4 inline-block rounded-xl bg-[#012858] px-5 py-2.5 text-sm font-bold text-white">Browse online universities</Link>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl bg-white shadow-sm ring-1 ring-gray-200">
            <table className="w-full min-w-[640px] table-fixed text-sm">
              <colgroup><col className="w-44 sm:w-56" />{picked.map((u) => <col key={u.id} />)}</colgroup>
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="sticky left-0 z-10 bg-white p-4 text-left text-xs font-bold uppercase tracking-wider text-gray-500">{picked.length} selected</th>
                  {picked.map((u) => (
                    <th key={u.id} className="p-4 align-top font-normal">
                      <div className="flex flex-col items-center gap-2 text-center">
                        <UniLogo u={u} />
                        <Link href={uniHref(u)} className="text-sm font-extrabold leading-snug text-[#012858] hover:text-[#C90D11]">{u.name}</Link>
                        <OnlineEnquiryButton name={u.name} slug={u.slug} programs={u.programs.map((p) => p.name)} label="Enquire" className="w-full px-3 py-2 text-xs" />
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {rows.map((r, i) => (
                  <tr key={r.label} className={i % 2 ? "bg-gray-50/60" : ""}>
                    <th scope="row" className="sticky left-0 z-10 bg-inherit p-3.5 text-left text-xs font-bold text-gray-600 sm:text-sm" style={{ background: i % 2 ? "#F9FAFB" : "#fff" }}>{r.label}</th>
                    {picked.map((u) => <td key={u.id} className="p-3.5 text-center text-gray-800">{r.cell(u)}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {picked.length > 0 && picked.length < 3 && (
          <p className="text-sm text-gray-600">Add {3 - picked.length === 1 ? "one more university" : "up to two more universities"} with the selectors above. {displayName(picked[0])} is already in.</p>
        )}

        <CounsellingPromo />
      </div>
    </div>
  )
}
