import { NextRequest, NextResponse } from "next/server"
import { anthropic, counselorSystemPrompt, AI_MODEL_FAST } from "@/lib/anthropic"

export const runtime = "nodejs"


export async function POST(req: NextRequest) {
  try {
    const { messages } = await req.json()

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 })
    }

    const message = await anthropic.messages.create({
      model: AI_MODEL_FAST,
      max_tokens: 600,
      // Same grounded instructions as the chat: answers only from the site's own college data
      system: await counselorSystemPrompt(),
      messages: messages.map((m: { role: string; content: string }) => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      })),
    })

    const text = message.content[0].type === "text" ? message.content[0].text : ""
    return NextResponse.json({ reply: text })
  } catch (error) {
    console.error("Counselor error:", error)
    return NextResponse.json({ error: "Failed to get response" }, { status: 500 })
  }
}
