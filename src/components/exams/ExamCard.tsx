import Link from "next/link"
import { Calendar, Clock, ExternalLink } from "lucide-react"
import type { Exam } from "@/types"
import { cn } from "@/lib/utils"

const levelColors: Record<string, string> = {
  National: "bg-blue-100 text-blue-700",
  State: "bg-green-100 text-green-700",
  University: "bg-purple-100 text-purple-700",
}

export const examSlug = (name: string) => name.toLowerCase().replace(/\s+/g, "-")

/** Exam card used on the /exams list and the static exam filter pages */
export default function ExamCard({ exam }: { exam: Exam }) {
  return (
    <article className="bg-white rounded-2xl ring-1 ring-gray-200 hover:ring-[#012858]/25 hover:shadow-xl hover:shadow-blue-950/10 transition-all p-5">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h3 className="text-xl font-bold text-gray-900">{exam.name}</h3>
            <span className={cn("text-xs font-medium px-2 py-0.5 rounded-full", levelColors[exam.level])}>{exam.level}</span>
          </div>
          <p className="text-sm text-gray-500">{exam.fullName}</p>
        </div>
        <a href={exam.website} target="_blank" rel="noopener noreferrer" className="flex-shrink-0 bg-[#E0170F] hover:bg-[#C90D11] text-white text-xs font-semibold px-3 py-1.5 rounded-lg flex items-center gap-1 transition-colors">
          Apply <ExternalLink className="w-3 h-3" />
        </a>
      </div>

      <p className="text-sm text-gray-600 mb-4 leading-relaxed line-clamp-3">{exam.description}</p>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-3">
        <div className="bg-gray-50 rounded-xl p-3">
          <p className="text-xs text-gray-500 mb-1 flex items-center gap-1"><Calendar className="w-3 h-3" /> Application</p>
          <p className="text-xs font-semibold text-gray-800">{exam.applicationDate}</p>
        </div>
        <div className="bg-orange-50 rounded-xl p-3">
          <p className="text-xs text-orange-600 mb-1 flex items-center gap-1"><Clock className="w-3 h-3" /> Exam Date</p>
          <p className="text-xs font-semibold text-gray-800">{exam.examDate}</p>
        </div>
        <div className="bg-green-50 rounded-xl p-3">
          <p className="text-xs text-green-600 mb-1">Result</p>
          <p className="text-xs font-semibold text-gray-800">{exam.resultDate}</p>
        </div>
      </div>

      <div>
        <p className="text-xs font-semibold text-gray-500 mb-1.5">For Programs:</p>
        <div className="flex flex-wrap gap-1">
          {exam.streams.map((s) => <span key={s} className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full">{s}</span>)}
        </div>
      </div>

      <div className="mt-3 pt-3 border-t border-gray-100 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-gray-500"><span className="font-medium text-gray-700">Eligibility:</span> {exam.eligibility}</p>
        <Link href={`/exams/${examSlug(exam.name)}`} className="text-xs font-semibold text-[#C90D11] hover:underline whitespace-nowrap">{exam.name} full guide →</Link>
      </div>
    </article>
  )
}
