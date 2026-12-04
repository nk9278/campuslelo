import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/db/client'
import { saveOrMergeLead } from '@/lib/leadsServer'
import { sendLeadEmail } from '@/lib/mailer'
import { isAllowedOrigin } from '@/lib/csrf'
import { rateLimit } from '@/lib/ratelimit'

const phoneRegex = /^[6-9]\d{9}$/

export async function POST(req: NextRequest) {
  if (!isAllowedOrigin(req)) return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 })
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || req.headers.get('x-real-ip') || 'unknown'
  if (!rateLimit(`alert:${ip}`, 10, 10 * 60_000).allowed) return NextResponse.json({ success: false, message: 'Too many requests. Please try again in a few minutes.' }, { status: 429 })
  try {
    const body = await req.json()
    const { phone, exam_name, utm_source, utm_medium, utm_campaign, utm_content, consent, consent_version } = body

    if (consent !== true) {
      return NextResponse.json({ success: false, message: 'Please tick the consent box to subscribe' }, { status: 400 })
    }

    if (!phone || !phoneRegex.test(phone)) {
      return NextResponse.json({ success: false, message: 'Enter a valid 10-digit Indian mobile number' }, { status: 400 })
    }

    const referer = req.headers.get('referer') ?? ''
    const admin = createAdminClient()

    const utmNote = [utm_source, utm_medium, utm_campaign, utm_content].filter(Boolean).join(' | ')
    const messageText = [
      exam_name ? `${exam_name} merit list & cutoff alert subscription` : 'WhatsApp alert subscription',
      utmNote ? `UTM: ${utmNote}` : null,
      `Consent (DPDP): yes v${String(consent_version ?? "-").slice(0, 20)} ${new Date().toISOString()}`,
    ].filter(Boolean).join('\n')

    const _lead = await saveOrMergeLead({
      name:     'Alert Subscriber',
      phone,
      source:   'news_alert',
      message:  messageText,
      page_url: referer || null,
      status:   'new',
    })
    const error = _lead.error ? { message: _lead.error } : null

    if (error) console.error('[alert-subscribe] database insert failed:', error.message)
    const saved = !error

    let emailed = false
    try {
      emailed = await sendLeadEmail({
        name:    'Alert Subscriber',
        phone,
        source:  'news_alert',
        message: exam_name ? `${exam_name} merit list & cutoff alert subscription` : 'WhatsApp alert subscription',
        page_url: referer,
      })
    } catch (emailErr) {
      console.error('[alert-subscribe] email failed:', emailErr)
    }

    if (!saved && !emailed) return NextResponse.json({ success: false, message: 'We could not save your request. Please try again, or WhatsApp us.' }, { status: 503 })

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('[alert-subscribe] error:', err)
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 })
  }
}
