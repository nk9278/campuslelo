"use client"

import { useEffect, useRef, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowRight, BadgeCheck, Check, Clock, Download, FileCheck2, Loader2, Lock, PhoneCall, ShieldCheck, User, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { CONSENT_VERSION, ChipGroup, ConsentCheckbox, Honeypot } from "./LeadFormParts"
import { BUDGET_YEARLY, COURSES, LOCATIONS, utmFromLocation } from "./leadOptions"
import { getSavedLead, saveLead, trackLead, type LeadContext, type LeadIntent } from "./leadStore"

// The one lead form used across the site: college "Enquire / Get fees / Brochure" buttons, the
// smart popup, the mobile bar. Step 1 asks only for name, mobile and course and saves the lead at
// once (most people stop after one screen). Step 2 is optional and adds city, budget and timing to
// the same lead. On phones it opens as a bottom sheet.

const COPY: Record<LeadIntent, { title: string; cta: string; points: string[] }> = {
  enquire: { title: "Get free admission details", cta: "Get admission details", points: ["Fees, eligibility and admission dates", "Seat and scholarship guidance", "A counsellor who knows this college"] },
  fees: { title: "Get the 2026 fee structure", cta: "Get fee details", points: ["Course-wise fees from official sources", "Hostel, exam and other charges", "Scholarship and EMI options"] },
  brochure: { title: "Download the 2026 brochure", cta: "Download brochure", points: ["Official brochure, instantly", "Courses, fees and placements", "Help from a counsellor if you want it"] },
  apply: { title: "Start your application", cta: "Apply with free help", points: ["Eligibility checked before you pay", "Deadlines and documents list", "Help with forms and counselling rounds"] },
  counselling: { title: "Talk to a counsellor, free", cta: "Request a free call", points: ["A shortlist for your score and budget", "Cut-offs and fees from official sources", "Free for students, no pressure"] },
  shortlist: { title: "Get your free college shortlist", cta: "Get my shortlist", points: ["Colleges matched to your score and budget", "Fees and cut-offs from official sources", "A counsellor to answer your questions"] },
}

const TIMES = [{ value: "morning", label: "Morning" }, { value: "afternoon", label: "Afternoon" }, { value: "evening", label: "Evening" }]
const TIMELINE = [{ value: "2026 session", label: "This year (2026)" }, { value: "2027 session", label: "Next year (2027)" }, { value: "Just exploring", label: "Just exploring" }]

const initials = (name: string) => name.replace(/[^A-Za-z\s]/g, "").split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase() || "CL"

export default function LeadModal({ open, onClose, context = {} }: { open: boolean; onClose: (submitted: boolean) => void; context?: LeadContext }) {
  const intent: LeadIntent = context.intent ?? (context.collegeName ? "enquire" : "shortlist")
  const copy = COPY[intent]
  const courseOptions = context.courses?.length ? context.courses.map((c) => ({ value: c, label: c })) : COURSES

  const [step, setStep] = useState<1 | 2 | 3>(1)
  const [form, setForm] = useState({ name: "", phone: "", course: context.stream ?? "", mode: context.studyMode ?? "Regular", consent: false, website: "" })
  const [extra, setExtra] = useState({ city: "", budget: "", time: "", timeline: "" })
  const [errors, setErrors] = useState<{ name?: string; phone?: string; consent?: string; form?: string }>({})
  const [busy, setBusy] = useState(false)
  const [leadId, setLeadId] = useState<string | null>(null)
  const [ref, setRef] = useState<string | null>(null)
  const [returning, setReturning] = useState(false)
  const panel = useRef<HTMLDivElement>(null)
  const submitted = useRef(false)

  // Reset and prefill each time it opens
  useEffect(() => {
    if (!open) return
    const saved = getSavedLead()
    submitted.current = false
    setStep(1); setErrors({}); setLeadId(null); setRef(null)
    setExtra({ city: "", budget: "", time: "", timeline: "" })
    setForm({ name: saved?.name ?? "", phone: saved?.phone ?? "", course: context.stream ?? "", mode: context.studyMode ?? "Regular", consent: false, website: "" })
    setReturning(Boolean(saved))
  }, [open, context.stream, context.studyMode])

  // Scroll lock, Escape, focus
  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = "hidden"
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(submitted.current) }
    window.addEventListener("keydown", esc)
    const t = setTimeout(() => panel.current?.querySelector<HTMLInputElement>("input:not([tabindex='-1'])")?.focus(), 50)
    return () => { document.body.style.overflow = prev; window.removeEventListener("keydown", esc); clearTimeout(t) }
  }, [open, onClose])

  if (!open) return null
  const first = form.name.trim().split(" ")[0]

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    const errs: typeof errors = {}
    if (form.name.trim().length < 2) errs.name = "Please enter your name"
    if (!/^[6-9]\d{9}$/.test(form.phone)) errs.phone = "Enter a valid 10-digit mobile number"
    if (!form.consent) errs.consent = "Please tick the box so we can contact you"
    setErrors(errs)
    if (Object.keys(errs).length) return
    setBusy(true)
    try {
      const isCollege = Boolean(context.collegeName && context.collegeName.length >= 2)
      const res = await fetch(isCollege ? "/api/enquiry" : "/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(isCollege
          ? { name: form.name.trim(), phone: form.phone, college_name: context.collegeName, college_slug: context.collegeSlug, course: form.course || undefined, intent, study_mode: form.mode, preferred_contact: "whatsapp", consent: true, consent_version: CONSENT_VERSION, website: form.website }
          : { name: form.name.trim(), phone: form.phone, stream: form.course || undefined, source: context.source ?? "lead_popup", message: `${copy.title} (${intent}, ${form.mode})`, ...utmFromLocation(), consent: true, consent_version: CONSENT_VERSION, website: form.website }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || data.success === false) throw new Error(data.message || "failed")
      submitted.current = true
      saveLead(form.name.trim(), form.phone)
      setLeadId(data.leadId ?? null)
      setRef(data.bookingRef ?? null)
      trackLead({ lead_source: isCollege ? "college_enquiry" : context.source ?? "lead_popup", lead_intent: intent, course: form.course || "none", college: context.collegeSlug ?? "none" })
      setStep(data.leadId ? 2 : 3)
    } catch (err) {
      setErrors({ form: err instanceof Error && err.message !== "failed" ? err.message : "Something went wrong. Please try again or WhatsApp us." })
    } finally {
      setBusy(false)
    }
  }

  async function saveExtra(skip: boolean) {
    if (!skip && leadId && (extra.city || extra.budget || extra.time || extra.timeline)) {
      setBusy(true)
      await fetch("/api/leads/enrich", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: leadId, phone: form.phone, city_preference: extra.city || undefined, budget: extra.budget || undefined, preferred_time: extra.time || undefined, timeline: extra.timeline || undefined }),
      }).catch(() => {})
      setBusy(false)
    }
    setStep(3)
  }

  const wa = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "917753831118"
  const waText = encodeURIComponent(`Hi CampusLelo, I'm ${first || "a student"}. ${context.collegeName ? `I want details about ${context.collegeName}.` : "I need admission guidance."}${form.course ? ` Course: ${form.course}.` : ""}`)

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="lead-modal-title" className="fixed inset-0 z-[500] flex items-end justify-center md:items-center md:p-4">
      <div className="fade-in absolute inset-0 bg-[#011B40]/70 backdrop-blur-sm" onClick={() => onClose(submitted.current)} />

      <div ref={panel} className="lead-sheet relative z-10 grid max-h-[94vh] w-full overflow-hidden rounded-t-3xl bg-white shadow-2xl md:max-w-[52rem] md:grid-cols-[0.95fr_1.05fr] md:rounded-3xl">
        <button type="button" onClick={() => onClose(submitted.current)} aria-label="Close" className="absolute right-3 top-3 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 text-gray-700 transition hover:bg-gray-200 md:bg-white/90 md:shadow md:ring-1 md:ring-gray-200">
          <X className="h-5 w-5" aria-hidden="true" />
        </button>

        {/* Brand panel (desktop) */}
        <aside className="relative hidden overflow-hidden bg-gradient-to-br from-[#011B40] via-[#012858] to-[#024692] p-7 text-white md:flex md:flex-col">
          <Image src="/hero-students.webp" alt="" fill sizes="420px" className="object-cover object-[62%_20%] opacity-25 mix-blend-luminosity" />
          <div aria-hidden="true" className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[#E0170F]/30 blur-3xl" />
          <div className="relative flex items-center gap-2 text-sm font-extrabold tracking-tight">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-[#E0170F]">C</span>CampusLelo
          </div>
          <div className="relative mt-8">
            {context.collegeName ? (
              <div className="mb-4 flex items-center gap-3">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white text-sm font-black text-[#012858] shadow-lg">{initials(context.collegeName)}</span>
                <p className="text-sm font-semibold leading-snug text-blue-100">{context.collegeName}</p>
              </div>
            ) : null}
            <p className="text-2xl font-extrabold leading-tight">{copy.title}</p>
            <ul className="mt-5 space-y-3">
              {copy.points.map((p) => (
                <li key={p} className="flex items-start gap-2.5 text-sm text-blue-50">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-400 text-[#011B40]"><Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" /></span>{p}
                </li>
              ))}
            </ul>
          </div>
          <div className="relative mt-auto grid grid-cols-3 gap-2 pt-8 text-center">
            {[{ icon: PhoneCall, a: "Free", b: "for students" }, { icon: Clock, a: "2 hrs", b: "usual reply" }, { icon: FileCheck2, a: "Official", b: "fee sources" }].map(({ icon: I, a, b }) => (
              <div key={a} className="rounded-xl bg-white/10 px-2 py-3 ring-1 ring-white/15 backdrop-blur-sm">
                <I className="mx-auto h-4 w-4 text-[#FFB59E]" aria-hidden="true" />
                <p className="mt-1 text-sm font-extrabold">{a}</p>
                <p className="text-[10px] text-blue-200">{b}</p>
              </div>
            ))}
          </div>
        </aside>

        {/* Form panel */}
        <div className="relative max-h-[94vh] overflow-y-auto px-5 pb-6 pt-5 sm:px-8 sm:pt-7">
          <div aria-hidden="true" className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-gray-200 md:hidden" />

          {step === 3 ? (
            <div className="flex min-h-[22rem] flex-col items-center justify-center py-4 text-center" role="status">
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 ring-8 ring-emerald-50/60"><Check className="h-8 w-8" strokeWidth={3} aria-hidden="true" /></span>
              <h2 id="lead-modal-title" className="mt-5 text-2xl font-extrabold text-[#012858]">Thanks{first ? `, ${first}` : ""}!</h2>
              <p className="mt-2 max-w-xs text-sm text-gray-600">A CampusLelo counsellor will WhatsApp or call you{context.collegeName ? ` about ${context.collegeName}` : ""}, usually within 2 hours.</p>
              {ref && ref !== "ENQ-OK" && <p className="mt-2 rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-700">Reference: {ref}</p>}
              <div className="mt-6 flex w-full max-w-xs flex-col gap-2.5">
                {context.brochureUrl && (
                  <a href={context.brochureUrl} target="_blank" rel="noopener noreferrer nofollow" className="flex items-center justify-center gap-2 rounded-xl bg-[#012858] py-3 text-sm font-bold text-white hover:bg-[#024692]">
                    <Download className="h-4 w-4" aria-hidden="true" />Download the brochure
                  </a>
                )}
                <a href={`https://wa.me/${wa}?text=${waText}`} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 rounded-xl bg-[#25D366] py-3 text-sm font-bold text-white">Chat on WhatsApp now</a>
                <button type="button" onClick={() => onClose(true)} className="py-2 text-sm font-semibold text-gray-600 hover:text-[#012858]">Continue browsing</button>
              </div>
            </div>
          ) : step === 2 ? (
            <div className="space-y-5">
              <div>
                <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700"><BadgeCheck className="h-4 w-4" aria-hidden="true" />Request received</p>
                <h2 id="lead-modal-title" className="mt-1 text-xl font-extrabold leading-tight text-[#012858]">Help us guide you better</h2>
                <p className="mt-1 text-sm text-gray-600">Optional. Takes 10 seconds and gets you better options on the call.</p>
              </div>
              <ChipGroup legend="Preferred city" options={LOCATIONS} value={extra.city} onChange={(v) => setExtra((x) => ({ ...x, city: v }))} />
              <ChipGroup legend="Budget" hint="per year" options={BUDGET_YEARLY} value={extra.budget} onChange={(v) => setExtra((x) => ({ ...x, budget: v }))} />
              <ChipGroup legend="When do you want to join?" options={TIMELINE} value={extra.timeline} onChange={(v) => setExtra((x) => ({ ...x, timeline: v }))} />
              <ChipGroup legend="Best time to call" options={TIMES} value={extra.time} onChange={(v) => setExtra((x) => ({ ...x, time: v }))} />
              <div className="flex gap-2 pt-1">
                <button type="button" onClick={() => saveExtra(true)} className="rounded-xl px-5 py-3.5 text-sm font-bold text-gray-600 ring-1 ring-gray-200 hover:bg-gray-50">Skip</button>
                <button type="button" disabled={busy} onClick={() => saveExtra(false)} className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#E0170F] py-3.5 text-sm font-bold text-white hover:bg-[#C90D11] disabled:opacity-60">
                  {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}{context.brochureUrl ? "Save & get brochure" : "Save details"}
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={submit} noValidate className="space-y-4">
              <Honeypot id="lead-website" value={form.website} onChange={(v) => setForm((f) => ({ ...f, website: v }))} />
              <div className="pr-10">
                {context.collegeName && (
                  <div className="mb-3 flex items-center gap-2.5 md:hidden">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-rose-50 to-blue-50 text-xs font-black text-[#012858] ring-1 ring-gray-200">{initials(context.collegeName)}</span>
                    <p className="text-sm font-semibold leading-snug text-gray-700">{context.collegeName}</p>
                  </div>
                )}
                <h2 id="lead-modal-title" className="text-xl font-extrabold leading-tight text-[#012858] sm:text-2xl">{context.collegeName ? copy.title : copy.title}</h2>
                <p className="mt-1 text-sm text-gray-600">{returning ? `Welcome back${first ? `, ${first}` : ""}. Your details are filled in.` : "Takes 20 seconds. Free for students."}</p>
              </div>

              <div>
                <label htmlFor="lead-name" className="sr-only">Full name</label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" aria-hidden="true" />
                  <input id="lead-name" autoComplete="name" maxLength={50} value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="Full name *" aria-invalid={!!errors.name}
                    className={cn("w-full rounded-xl border bg-gray-50/60 py-3.5 pl-10 pr-3 text-sm text-gray-900 placeholder:text-gray-500 transition focus:bg-white focus:outline-none focus:ring-4", errors.name ? "border-red-400 focus:ring-red-100" : "border-gray-200 focus:border-[#024692] focus:ring-[#024692]/10")} />
                </div>
                {errors.name && <p className="mt-1 text-xs font-medium text-red-700" role="alert">{errors.name}</p>}
              </div>

              <div>
                <label htmlFor="lead-phone" className="sr-only">Mobile number</label>
                <div className={cn("flex overflow-hidden rounded-xl border bg-gray-50/60 transition focus-within:bg-white focus-within:ring-4", errors.phone ? "border-red-400 focus-within:ring-red-100" : "border-gray-200 focus-within:border-[#024692] focus-within:ring-[#024692]/10")}>
                  <span className="flex items-center gap-1.5 border-r border-gray-200 px-3 text-sm font-semibold text-gray-700"><span aria-hidden="true" className="flex h-3 w-4 flex-col overflow-hidden rounded-[2px] ring-1 ring-gray-200"><span className="flex-1 bg-[#FF9933]" /><span className="flex flex-1 items-center justify-center bg-white"><span className="h-1 w-1 rounded-full bg-[#000080]" /></span><span className="flex-1 bg-[#138808]" /></span>+91</span>
                  <input id="lead-phone" type="tel" inputMode="numeric" autoComplete="tel-national" maxLength={10} value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value.replace(/\D/g, "").slice(0, 10) }))} placeholder="WhatsApp number *" aria-invalid={!!errors.phone}
                    className="min-w-0 flex-1 bg-transparent px-3 py-3.5 text-sm text-gray-900 placeholder:text-gray-500 focus:outline-none" />
                  {/^[6-9]\d{9}$/.test(form.phone) && <span className="flex items-center pr-3 text-emerald-600"><Check className="h-4 w-4" strokeWidth={3} aria-label="Valid number" /></span>}
                </div>
                {errors.phone && <p className="mt-1 text-xs font-medium text-red-700" role="alert">{errors.phone}</p>}
              </div>

              <div>
                <label htmlFor="lead-course" className="sr-only">Course</label>
                <select id="lead-course" value={form.course} onChange={(e) => setForm((f) => ({ ...f, course: e.target.value }))}
                  className="w-full rounded-xl border border-gray-200 bg-gray-50/60 px-3.5 py-3.5 text-sm text-gray-900 transition focus:border-[#024692] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#024692]/10">
                  <option value="">Course you&apos;re interested in</option>
                  {courseOptions.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
                </select>
              </div>

              {!context.collegeName && (
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-bold uppercase tracking-wide text-gray-600">Study mode</span>
                  <div role="radiogroup" aria-label="Study mode" className="inline-flex rounded-full bg-gray-100 p-1">
                    {(["Regular", "Online"] as const).map((m) => (
                      <button key={m} type="button" role="radio" aria-checked={form.mode === m} onClick={() => setForm((f) => ({ ...f, mode: m }))}
                        className={cn("rounded-full px-4 py-1.5 text-xs font-bold transition", form.mode === m ? "bg-[#E0170F] text-white shadow" : "text-gray-600 hover:text-[#012858]")}>{m}</button>
                    ))}
                  </div>
                </div>
              )}

              <ConsentCheckbox id="lead-consent" checked={form.consent} onChange={(v) => { setForm((f) => ({ ...f, consent: v })); setErrors((x) => ({ ...x, consent: undefined })) }} error={errors.consent} purpose={context.collegeName ? `my enquiry about ${context.collegeName}` : "counselling and admission guidance"} compact />

              {errors.form && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-700" role="alert">{errors.form}</p>}

              <button type="submit" disabled={busy} className="group flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#E0170F] to-[#C90D11] py-3.5 text-sm font-bold text-white shadow-lg shadow-red-600/25 transition hover:-translate-y-0.5 disabled:opacity-60">
                {busy ? <><Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />Sending…</> : <>{copy.cta}<ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" /></>}
              </button>

              <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[11px] text-gray-500">
                <span className="inline-flex items-center gap-1"><Lock className="h-3 w-3" aria-hidden="true" />Your details are never sold</span>
                <span className="inline-flex items-center gap-1"><ShieldCheck className="h-3 w-3 text-emerald-600" aria-hidden="true" />No spam calls</span>
                <Link href="/privacy" className="underline hover:text-[#012858]">Privacy</Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
