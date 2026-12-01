import type { Scholarship } from "@/data/scholarships"

/** Scholarship card used on the /scholarships list and the static filter pages */
export default function ScholarshipCard({ s }: { s: Scholarship }) {
  return (
    <div className="bg-white rounded-2xl ring-1 ring-gray-200 shadow-sm p-5 hover:shadow-md hover:ring-[#012858]/25 transition-all">
      <div className="flex flex-wrap items-start gap-3 mb-3">
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <h3 className="font-extrabold text-gray-900 text-base">{s.name}</h3>
            <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${s.badgeColor}`}>{s.badge}</span>
            <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${s.priority === "High" ? "bg-red-50 text-red-600" : "bg-gray-100 text-gray-600"}`}>{s.priority} Priority</span>
          </div>
          <p className="text-xs text-orange-600 font-semibold">{s.category}</p>
        </div>
        <a href={s.link} target="_blank" rel="noopener noreferrer" className="shrink-0 text-xs font-bold bg-[#E0170F] hover:bg-[#C90D11] text-white px-4 py-2 rounded-xl transition-colors">Apply →</a>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs text-gray-600">
        <div><span className="font-semibold text-gray-900 block">Amount</span><span className="text-green-700 font-semibold">{s.amount}</span></div>
        <div><span className="font-semibold text-gray-900 block">Income Limit</span>{s.income}</div>
        <div><span className="font-semibold text-gray-900 block">Deadline</span><span className="text-red-600 font-semibold">{s.deadline}</span></div>
        <div><span className="font-semibold text-gray-900 block">Streams</span>{s.stream.slice(0, 3).join(", ")}{s.stream.length > 3 ? "…" : ""}</div>
      </div>
      <p className="text-xs text-gray-500 mt-3 leading-relaxed"><span className="font-semibold">Eligibility:</span> {s.eligibility}</p>
    </div>
  )
}
