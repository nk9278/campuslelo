"use client"

import { useState, useRef, useEffect } from "react"
import { CONSENT_VERSION, ConsentCheckbox } from "@/components/leads/LeadFormParts"
import Link from "next/link"

interface Message {
  role: "user" | "assistant"
  content: string
}

const LEAD_GATE_AFTER = 3

export default function AICounselorClient({ starterQuestions }: { starterQuestions: string[] }) {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "Hi! I'm Aarav, your AI career counselor for colleges 👋\n\nI can help you with:\n• College selection based on your scores & budget\n• Entrance exam strategy (JEE, MHT-CET, CAT, NEET)\n• Career path planning and industry trends\n• Scholarship eligibility\n• Honest college comparisons\n\nWhat's on your mind? Tell me your situation and I'll give you straight-up advice.",
    },
  ])
  const [input, setInput] = useState("")
  const [loading, setLoading] = useState(false)
  const [showLeadGate, setShowLeadGate] = useState(false)
  const [userMessageCount, setUserMessageCount] = useState(0)
  const [leadSubmitted, setLeadSubmitted] = useState(false)
  const [leadName, setLeadName] = useState("")
  const [leadPhone, setLeadPhone] = useState("")
  const [leadConsent, setLeadConsent] = useState(false)
  const [leadSubmitting, setLeadSubmitting] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, loading])

  // Listen for starter question clicks (from parent page)
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      const btn = (e.target as HTMLElement).closest("[data-question]")
      if (btn) {
        const q = btn.getAttribute("data-question")
        if (q) sendMessage(q)
      }
    }
    document.addEventListener("click", handler)
    return () => document.removeEventListener("click", handler)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages, userMessageCount])

  const sendMessage = async (text?: string) => {
    const content = (text || input).trim()
    if (!content || loading) return

    // Check lead gate
    if (userMessageCount >= LEAD_GATE_AFTER && !leadSubmitted) {
      setInput("")
      setShowLeadGate(true)
      return
    }

    setInput("")
    setLoading(true)
    const newMessages: Message[] = [...messages, { role: "user", content }]
    setMessages(newMessages)
    setUserMessageCount(c => c + 1)

    try {
      const res = await fetch("/api/counselor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: newMessages }),
      })
      const data = await res.json()
      if (data.reply) {
        setMessages(prev => [...prev, { role: "assistant", content: data.reply }])
      }
    } catch {
      setMessages(prev => [...prev, { role: "assistant", content: "Sorry, I'm having trouble connecting. Please try again in a moment." }])
    } finally {
      setLoading(false)
    }
  }

  const handleLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!leadName || !leadPhone || !leadConsent) return
    setLeadSubmitting(true)
    try {
      await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: leadName, phone: leadPhone, source: "ai_counselor", context: "AI Career Counselor", consent: leadConsent, consent_version: CONSENT_VERSION }),
      })
    } catch { /* silent */ }
    setLeadSubmitted(true)
    setShowLeadGate(false)
    setLeadSubmitting(false)
    setMessages(prev => [...prev, {
      role: "assistant",
      content: `Thanks ${leadName}! I've noted your contact details. Our team will also follow up with personalized college advice.\n\nNow, what else would you like to know? You can continue chatting. I'm here to help!`,
    }])
  }

  const formatMessage = (text: string) => {
    return text.split("\n").map((line, i) => (
      <span key={i}>
        {line}
        {i < text.split("\n").length - 1 && <br />}
      </span>
    ))
  }

  return (
    <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-200">
      {/* Chat header */}
      <div className="flex items-center gap-3 border-b border-gray-100 bg-gradient-to-r from-rose-50 via-white to-blue-50 px-4 py-3.5">
        <div className="relative flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[#012858] to-[#024692] text-sm font-black text-white shadow-md">A
          <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full bg-emerald-500 ring-2 ring-white" aria-hidden="true" />
        </div>
        <div className="flex-1">
          <p className="text-sm font-extrabold text-[#012858]">Aarav, AI career counsellor</p>
          <p className="text-xs text-gray-500">Colleges, exams, cutoffs and careers across India</p>
        </div>
        <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700 ring-1 ring-emerald-100">Online</span>
      </div>

      {/* Messages */}
      <div className="h-[460px] space-y-4 overflow-y-auto bg-[#F6F8FB] p-4 sm:p-5">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex gap-3 ${msg.role === "user" ? "flex-row-reverse" : ""}`}>
            {msg.role === "assistant" && (
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#012858] text-xs font-black text-white">A</div>
            )}
            <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
              msg.role === "user"
                ? "bg-[#012858] text-white rounded-tr-sm shadow-sm"
                : "bg-white text-gray-800 rounded-tl-sm shadow-sm ring-1 ring-gray-200"
            }`}>
              {formatMessage(msg.content)}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#012858] text-xs font-black text-white">A</div>
            <div className="bg-white border border-gray-100 rounded-2xl rounded-tl-sm px-4 py-3">
              <div className="flex gap-1 items-center h-4">
                <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }}></span>
                <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }}></span>
                <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }}></span>
              </div>
            </div>
          </div>
        )}

        {/* Lead gate overlay */}
        {showLeadGate && (
          <div className="rounded-2xl bg-white p-5 shadow-lg ring-1 ring-gray-200">
            <div className="text-center mb-4">
              <span className="text-3xl">🎯</span>
              <h3 className="font-extrabold text-gray-900 mt-2">Loving the advice?</h3>
              <p className="text-xs text-gray-500 mt-1">Enter your details to continue chatting + get a free callback from our counsellors</p>
            </div>
            <form onSubmit={handleLeadSubmit} className="space-y-3">
              <input type="text" placeholder="Your Name" value={leadName} onChange={e => setLeadName(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#024692]/30" required />
              <input type="tel" placeholder="WhatsApp / Phone Number" value={leadPhone} onChange={e => setLeadPhone(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#024692]/30" required />
              <ConsentCheckbox id="aic-consent" checked={leadConsent} onChange={setLeadConsent} purpose="a counselling callback" compact />
              <button type="submit" disabled={leadSubmitting || !leadConsent}
                className="w-full rounded-xl bg-[#E0170F] py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#C90D11] disabled:opacity-50">
                {leadSubmitting ? "Saving…" : "Continue Chatting →"}
              </button>
              <button type="button" onClick={() => { setShowLeadGate(false); setLeadSubmitted(true) }}
                className="w-full text-xs text-gray-400 hover:text-gray-600 py-1">
                Skip for now
              </button>
            </form>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="border-t border-gray-100 p-3 bg-white">
        <div className="flex gap-2 items-end">
          <textarea
            ref={inputRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault()
                sendMessage()
              }
            }}
            placeholder="Ask about colleges, courses, exams, career paths…"
            rows={1}
            className="max-h-28 flex-1 resize-none rounded-xl border border-gray-200 bg-[#F6F8FB] px-3.5 py-2.5 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#024692]/30"
          />
          <button
            onClick={() => sendMessage()}
            disabled={loading || !input.trim()}
            aria-label="Send" className="shrink-0 rounded-xl bg-[#E0170F] p-2.5 text-white transition-colors hover:bg-[#C90D11] disabled:bg-gray-200"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          </button>
        </div>
        <p className="text-xs text-gray-400 text-center mt-2">Press Enter to send · Shift+Enter for new line</p>
      </div>
    </div>
  )
}
