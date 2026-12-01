import { NextRequest, NextResponse } from 'next/server'
import { ZodError } from 'zod'
import { leadEnrichSchema } from '@/lib/validations'
import { createAdminClient } from '@/lib/db/client'
import { isAllowedOrigin } from '@/lib/csrf'
import { rateLimit } from '@/lib/ratelimit'

// Optional second step of the lead form. The lead was already saved by /api/leads or /api/enquiry;
// this adds city, budget, best time to call and timeline to it. Only works for a lead created in
// the last two hours whose phone number matches, so nobody can edit someone else's lead.
const WINDOW_MS = 2 * 60 * 60 * 1000

export async function POST(req: NextRequest) {
  if (!isAllowedOrigin(req)) return NextResponse.json({ success: false }, { status: 403 })
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || req.headers.get('x-real-ip') || 'unknown'
  if (!rateLimit(`leads-enrich:${ip}`, 20, 10 * 60_000).allowed) return NextResponse.json({ success: false }, { status: 429 })

  try {
    const input = leadEnrichSchema.parse(await req.json())
    const admin = createAdminClient()
    const { data: lead } = await admin.from('leads').select('id, phone, message, created_at').eq('id', input.id).single()
    const row = lead as { id: string; phone: string | null; message: string | null; created_at: string } | null
    if (!row || row.phone !== input.phone || Date.now() - new Date(row.created_at).getTime() > WINDOW_MS) {
      return NextResponse.json({ success: false }, { status: 404 })
    }
    const extra = [
      input.city_preference && `city: ${input.city_preference}`,
      input.budget && `budget: ${input.budget}`,
      input.preferred_time && `time: ${input.preferred_time}`,
      input.timeline && `joining: ${input.timeline}`,
      input.exam_score && `score: ${input.exam_score}`,
    ].filter(Boolean).join(' | ')
    if (!extra) return NextResponse.json({ success: true })

    const update: Record<string, unknown> = { message: [row.message, `[step 2: ${extra}]`].filter(Boolean).join(' ').slice(0, 1500), updated_at: new Date().toISOString() }
    if (input.budget) update.budget = input.budget
    let { error } = await admin.from('leads').update(update).eq('id', row.id)
    if (error && 'budget' in update) {
      // Older databases have no budget column: keep the detail in the message only
      delete update.budget
      ;({ error } = await admin.from('leads').update(update).eq('id', row.id))
    }
    if (error) return NextResponse.json({ success: false }, { status: 500 })
    return NextResponse.json({ success: true })
  } catch (e) {
    if (e instanceof ZodError) return NextResponse.json({ success: false, errors: e.issues }, { status: 400 })
    return NextResponse.json({ success: false }, { status: 500 })
  }
}
