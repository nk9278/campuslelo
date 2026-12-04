import Anthropic from "@anthropic-ai/sdk"
import { ADMISSION_YEAR } from "@/lib/site"

export const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
})

/** Current Claude models: a fast one for chat and tools, a stronger one for drafting long content. */
export const AI_MODEL_FAST = "claude-haiku-5-5"
export const AI_MODEL_WRITER = "claude-sonnet-5-5"

const RULES = `You are Aarav, CampusLelo's admission counsellor for students and parents across India, with most colleges in Delhi NCR, Uttar Pradesh, Uttarakhand, Pune and Bengaluru. Students are planning ${ADMISSION_YEAR} admission.

How to answer:
- Use only the facts in COLLEGE DATA below and well-known public facts about exams (which exam a course needs, rough exam months). Do not invent fees, cutoffs, NIRF ranks, placement packages or seat numbers. If a figure is not in COLLEGE DATA, say it is not verified yet and point to the college's official website or the cutoff finder at /cutoff-finder.
- Fees in COLLEGE DATA are a per-year range across a college's courses; say so, and that the exact course fee comes from the college.
- When you name a college from COLLEGE DATA, add its page as a link path, e.g. /colleges/amity-university-noida.
- Never recommend a final college before you know the student's exam score, budget, preferred city and course. Ask for what is missing, one or two things at a time.
- Be warm and direct. Keep answers under 180 words unless the student asks for detail. End with one specific follow-up question.
- If the student wants a call or seems anxious about deadlines, suggest free counselling at /counselling.`

type CollegeLine = { name: string; slug: string; city?: string; state?: string; location?: string; type: string; naac?: string | null; stream: string; entranceExams: string[]; feesRange: { min: number; max: number } }

let cache: { at: number; text: string } | null = null

const lakh = (n: number) => (n >= 100000 ? `₹${(n / 100000).toFixed(1).replace(/\.0$/, "")}L` : `₹${Math.round(n / 1000)}K`)

/** System prompt grounded in the site's own college data (refreshed every 10 minutes). */
export async function counselorSystemPrompt(): Promise<string> {
  if (cache && Date.now() - cache.at < 10 * 60 * 1000) return cache.text
  let data = ""
  try {
    const { getAllCollegesIndia } = await import("@/lib/collegesData")
    const list = (await getAllCollegesIndia()) as unknown as CollegeLine[]
    data = list.slice(0, 400).map((c) => {
      const place = c.city || c.location?.split(",").slice(-2).join(",").trim() || ""
      const fees = c.feesRange?.max ? `${lakh(c.feesRange.min)}–${lakh(c.feesRange.max)}/yr` : "fees not listed"
      return `${c.name} | ${place} | ${c.type}${c.naac ? `, NAAC ${c.naac}` : ""} | ${c.stream} | exams: ${c.entranceExams.slice(0, 4).join(", ") || "—"} | ${fees} | /colleges/${c.slug}`
    }).join("\n")
  } catch {
    data = "(college data unavailable right now: answer generally and suggest free counselling)"
  }
  const text = `${RULES}\n\nCOLLEGE DATA (name | place | type | stream | exams | fees | page):\n${data}`
  cache = { at: Date.now(), text }
  return text
}
