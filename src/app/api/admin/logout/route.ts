import { createClient } from '@/lib/db/server'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  const client = await createClient()
  await client.auth.signOut()
  return NextResponse.redirect(new URL('/admin/login', request.nextUrl.origin))
}
