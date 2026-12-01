import { Metadata } from "next"
import { generateMetadata as genMeta } from "@/lib/seo"
import AICounselorClient from "@/components/ai/AICounselorClient"
import Link from "next/link"
import { ToolHeader, MoreTools, TOOL_CONTAINER } from "@/components/tools/ToolLayout"

export const metadata: Metadata = genMeta({
  title: "AI Career Counselor for Colleges 2026: Free Instant Advice",
  description: "Chat with Aarav, our AI career counselor, for free instant advice on colleges, courses, entrance exams, career paths, and scholarships. Powered by Claude AI.",
  path: "/ai-counselor",
  keywords: [],
})

export const revalidate = 3600

const STARTER_QUESTIONS = [
  "I scored 92 percentile in CAT. Which IIMs and B-schools should I target?",
  "I got 95 percentile in JEE Main. Which NITs or private colleges can I get?",
  "Which are good MBA colleges in Delhi NCR under 10 lakh?",
  "I want to become a product manager. Which course should I do?",
  "Engineering colleges in Noida or Greater Noida with a hostel?",
  "NEET 550 marks: which medical colleges should I look at?",
]

export default function AICounselorPage() {
  return (
    <div className="bg-surface min-h-screen">
      <div className={`${TOOL_CONTAINER} py-8 space-y-6`}>
        <ToolHeader title={"Meet Aarav: your AI career counsellor"} intro={"Ask anything about colleges, entrance exams, career paths, fees and placements, and get instant answers, free, anytime."} crumbs={[{ label: "Tools", href: "/tools" }, { label: "AI career counsellor" }]} badge={"Powered by Claude AI"} />
        {/* Starter questions */}
        <div>
          <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Popular questions to start with</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {STARTER_QUESTIONS.map((q) => (
              <button key={q}
                className="starter-q flex items-start gap-2 rounded-xl bg-white px-4 py-3 text-left text-sm font-medium text-gray-700 shadow-sm ring-1 ring-gray-200 transition-all hover:-translate-y-0.5 hover:text-[#012858] hover:ring-[#012858]/30"
                data-question={q}>
                <span className="mt-0.5 text-[#C90D11]" aria-hidden="true">→</span>{q}
              </button>
            ))}
          </div>
        </div>

        {/* Chat interface */}
        <AICounselorClient starterQuestions={STARTER_QUESTIONS} />

        {/* Trust indicators */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { icon: "🎓", label: "109+ colleges", sub: "in our database" },
            { icon: "💬", label: "Free chat", sub: "no sign-up needed" },
            { icon: "⚡", label: "Instant replies", sub: "powered by Claude AI" },
            { icon: "📍", label: "India-wide guide", sub: "hyper-local data" },
          ].map(item => (
            <div key={item.label} className="bg-white rounded-2xl border border-gray-100 p-4 text-center">
              <div className="text-2xl mb-1">{item.icon}</div>
              <p className="font-extrabold text-gray-900 text-sm">{item.label}</p>
              <p className="text-xs text-gray-400">{item.sub}</p>
            </div>
          ))}
        </div>

        {/* Also try */}
        <div className="bg-white rounded-2xl border border-gray-100 p-5">
          <h2 className="font-extrabold text-gray-900 mb-3">Also Try These Tools</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { href: "/scholarships", icon: "🎓", label: "Scholarship Finder", sub: "Find scholarships you qualify for" },
              { href: "/ai-finder", icon: "🤖", label: "AI College Finder", sub: "Get college recommendations" },
              { href: "/career-paths", icon: "🗺️", label: "Career Path Mapper", sub: "Explore career trajectories" },
            ].map(item => (
              <Link key={item.href} href={item.href}
                className="flex items-center gap-3 p-3 rounded-xl border border-gray-100 hover:border-orange-200 hover:bg-orange-50 transition-colors">
                <span className="text-xl">{item.icon}</span>
                <div>
                  <p className="font-semibold text-gray-900 text-sm">{item.label}</p>
                  <p className="text-xs text-gray-400">{item.sub}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
      <div className={`${TOOL_CONTAINER} pb-10`}><MoreTools current="/ai-counselor" /></div>
    </div>
  )
}
