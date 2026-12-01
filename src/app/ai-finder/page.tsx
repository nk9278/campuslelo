import { Metadata } from "next"
import NextSteps from "@/components/seo/NextSteps"
import { generateMetadata as genMeta } from "@/lib/seo"
import AIRecommender from "@/components/ai/AIRecommender"
import AIChatWidget from "@/components/ai/AIChatWidget"
import { Sparkles, Brain, MessageCircle, Users } from "lucide-react"
import { ToolHeader, MoreTools, TOOL_CONTAINER } from "@/components/tools/ToolLayout"

export const metadata: Metadata = genMeta({
  title: "AI College Finder across India: Shortlist in Minutes",
  description: "Use our AI-powered college finder to discover the best matching college in India. Tell us your stream, budget, exam score and preferences, our AI analyzes 25+ colleges instantly.",
  path: "/ai-finder",
  keywords: [],
})

export default function AIFinderPage() {
  return (
    <div className="bg-surface min-h-screen">
      <div className={`${TOOL_CONTAINER} py-8`}>
        <ToolHeader title={"AI college finder"} intro={"Tell the AI your stream, budget, exam score and career goals, and get college recommendations with a match score for each."} crumbs={[{ label: "Tools", href: "/tools" }, { label: "AI college finder" }]} />
        <AIRecommender />
      </div>

      {/* Chat Section */}
      <div className="bg-gradient-to-r from-[#011B40] to-[#024692] py-12">
        <div className="max-w-3xl mx-auto px-5 sm:px-8 lg:px-12 text-center">
          <MessageCircle className="w-10 h-10 text-orange-400 mx-auto mb-3" />
          <h2 className="text-2xl font-bold text-white mb-2">Need More Help?</h2>
          <p className="text-gray-400 mb-6">
            Our AI counselor is available 24/7 to answer specific questions about any college, fees, cutoffs, hostel, placements, and more.
          </p>
          <p className="text-orange-300 font-medium">
            💬 Click the chat bubble in the bottom-right corner to start chatting with our AI counselor
          </p>
        </div>
      </div>
      <NextSteps exclude="/ai-finder" />
      <div className={`${TOOL_CONTAINER} pb-10`}><MoreTools current="/ai-finder" /></div>
    </div>
  )
}
