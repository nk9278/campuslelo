import { NextRequest, NextResponse } from 'next/server'
import { ZodError } from 'zod'
import { enquirySchema } from '@/lib/validations'
import { createAdminClient } from '@/lib/db/client'
import { saveOrMergeLead } from '@/lib/leadsServer'
import { sendLeadEmail } from '@/lib/mailer'
import { isAllowedOrigin } from '@/lib/csrf'

export async function POST(req: NextRequest) {
  if (!isAllowedOrigin(req)) {
    return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 })
  }
  try {
    const body = await req.json()
    const validated = enquirySchema.parse(body)
    const referer = req.headers.get('referer') ?? ''
    // Honeypot filled → bot. Pretend success; store nothing.
    if (validated.website && validated.website.trim()) {
      return NextResponse.json({ success: true, bookingRef: 'ENQ-OK', leadId: null })
    }
    const context = [validated.intent && `intent: ${validated.intent}`, validated.study_mode && `mode: ${validated.study_mode}`, validated.preferred_time && `time: ${validated.preferred_time}`, `contact: ${validated.preferred_contact}`].filter(Boolean).join(' | ')

    const admin = createAdminClient()
    const _lead = await saveOrMergeLead({
      name:            validated.name,
      phone:           validated.phone,
      email:           validated.email || null,
      college_interest: validated.college_name,
      course_interest: validated.course ?? null,
      message:         [validated.message, `[${context}]`, `[consent: yes v${validated.consent_version ?? "-"} ${new Date().toISOString()}]`].filter(Boolean).join(" "),
      source:          validated.intent === 'brochure' ? 'brochure' : 'enquiry_form',
      page_url:        referer || null,
      status:          'new',
    })
    const data = _lead.id ? { id: _lead.id } : null
    const error = _lead.error ? { message: _lead.error } : null

    if (error) console.error('[enquiry] database insert failed:', error.message)
    const saved = !error

    const ref = data?.id ? `ENQ-${data.id.slice(-6).toUpperCase()}` : `ENQ-${Date.now().toString(36).toUpperCase()}`

    // Send notification email
    let emailed = false
    try {
      emailed = await sendLeadEmail({
        name:             validated.name,
        phone:            validated.phone,
        email:            validated.email,
        college_interest: validated.college_name,
        source:           'enquiry_form',
        page_url:         referer,
      })
    } catch (emailErr) {
      console.error('[enquiry] email failed:', emailErr)
    }

    // Never tell a student it worked when the request reached neither the database nor an inbox
    if (!saved && !emailed) return NextResponse.json({ success: false, message: 'We could not save your request. Please try again, or WhatsApp us.' }, { status: 503 })

    return NextResponse.json({
      success: true,
      enquiryId: data?.id ?? ref,
      leadId:    data?.id ?? null,
      message:   'Enquiry received! Our team will WhatsApp you within 2 hours.',
      bookingRef: ref,
    })
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json({ success: false, errors: error.issues }, { status: 400 })
    }
    console.error('Enquiry error:', error)
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 })
  }
}

export async function GET(req: NextRequest) {
  const adminKey = req.headers.get('x-admin-key')
  if (adminKey !== process.env.ADMIN_PASSWORD) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const admin = createAdminClient()
  const { data } = await admin
    .from('leads')
    .select('*')
    .eq('source', 'enquiry_form')
    .order('created_at', { ascending: false })
  return NextResponse.json({ leads: data ?? [], total: data?.length ?? 0 })
}
