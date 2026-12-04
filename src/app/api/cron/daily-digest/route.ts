import { NextRequest, NextResponse } from "next/server"
import { timingSafeEqual } from "node:crypto"
import nodemailer from "nodemailer"
import { createAdminClient } from "@/lib/db/client"
import { scoreLead } from "@/lib/leadsServer"
import { sourceLabel } from "@/lib/leadMeta"

// Morning lead digest, emailed to LEAD_EMAIL once a day (Hostinger cron: `npm run cron daily-digest`).
// Sends "Authorization: Bearer <CRON_SECRET>". ?dry=1 returns the numbers without sending.
export const dynamic = "force-dynamic"
export const maxDuration = 60

function authorised(req: NextRequest) {
  const secret = process.env.CRON_SECRET
  if (!secret) return false
  const given = req.headers.get("authorization") ?? ""
  const want = `Bearer ${secret}`
  return given.length === want.length && timingSafeEqual(Buffer.from(given), Buffer.from(want))
}

type Lead = { id: string; name: string | null; phone: string | null; source: string | null; status: string | null; created_at: string; course_interest?: string | null; college_interest?: string | null; city?: string | null; email?: string | null; budget?: string | null; message?: string | null; stream?: string | null }

const esc = (v: unknown) => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")

export async function GET(req: NextRequest) {
  if (!authorised(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  try {
    const db = createAdminClient()
    const since = new Date(Date.now() - 24 * 3600 * 1000).toISOString()
    const { data: dayRaw } = await db.from("leads").select("*").gte("created_at", since).order("created_at", { ascending: false }).limit(500)
    const { data: openRaw } = await db.from("leads").select("*").eq("status", "new").order("created_at", { ascending: false }).limit(500)
    const { count: converted } = await db.from("leads").select("id", { count: "exact", head: true }).eq("status", "converted").gte("created_at", new Date(Date.now() - 30 * 86400000).toISOString())
    const day = (dayRaw ?? []) as Lead[]
    const open = (openRaw ?? []) as Lead[]

    const bySource = new Map<string, number>()
    for (const l of day) bySource.set(sourceLabel(l.source), (bySource.get(sourceLabel(l.source)) ?? 0) + 1)
    const hottest = open.map((l) => ({ l, s: scoreLead(l as never) })).sort((a, b) => b.s.score - a.s.score).slice(0, 10)

    const summary = { last24h: day.length, waitingForCall: open.length, converted30d: converted ?? 0, bySource: Object.fromEntries(bySource), hottest: hottest.map(({ l, s }) => ({ name: l.name, source: l.source, score: s.score, band: s.band })) }
    if (req.nextUrl.searchParams.get("dry") === "1") return NextResponse.json({ dry: true, ...summary })

    const to = process.env.LEAD_EMAIL || process.env.SMTP_USER
    if (!to || !process.env.SMTP_USER) return NextResponse.json({ sent: false, reason: "SMTP_USER / LEAD_EMAIL not set", ...summary })

    const base = (process.env.NEXT_PUBLIC_BASE_URL || "https://campuslelo.com").replace(/\/$/, "")
    const rows = hottest.map(({ l, s }) => `<tr><td style="padding:6px 8px">${esc(l.name)}</td><td style="padding:6px 8px">${esc(l.phone)}</td><td style="padding:6px 8px">${esc(sourceLabel(l.source))}</td><td style="padding:6px 8px">${esc(l.course_interest || l.college_interest || l.stream || "")}</td><td style="padding:6px 8px"><b>${s.score}</b> ${s.band}</td></tr>`).join("")
    const sources = [...bySource].sort((a, b) => b[1] - a[1]).map(([k, v]) => `<li>${esc(k)}: ${v}</li>`).join("") || "<li>No new leads</li>"
    const html = `<div style="font-family:Arial,sans-serif;max-width:640px">
<h2 style="margin:0 0 8px">CampusLelo: your morning lead digest</h2>
<p><b>${day.length}</b> new leads in the last 24 hours · <b>${open.length}</b> still waiting for a call · <b>${converted ?? 0}</b> converted (leads from the last 30 days)</p>
<h3>Where leads came from</h3><ul>${sources}</ul>
<h3>Call these first</h3>
${rows ? `<table style="border-collapse:collapse;font-size:14px" border="1" bordercolor="#e5e7eb"><tr style="background:#f3f4f6"><th style="padding:6px 8px">Name</th><th style="padding:6px 8px">Phone</th><th style="padding:6px 8px">Source</th><th style="padding:6px 8px">Interest</th><th style="padding:6px 8px">Score</th></tr>${rows}</table>` : "<p>No open leads. Nice work.</p>"}
<p><a href="${base}/admin/leads?status=new">Open the leads page</a></p></div>`

    const transporter = nodemailer.createTransport({ host: process.env.SMTP_HOST || "smtp.gmail.com", port: Number(process.env.SMTP_PORT || 587), secure: false, auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } })
    await transporter.sendMail({ from: `"CampusLelo" <${process.env.SMTP_USER}>`, to, subject: `Leads: ${day.length} new, ${open.length} waiting for a call`, html })
    return NextResponse.json({ sent: true, ...summary })
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Digest failed" }, { status: 500 })
  }
}
