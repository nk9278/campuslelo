import { NextResponse, type NextRequest } from 'next/server'
import { SESSION_COOKIE, verifySessionToken } from '@/lib/auth/session'

// Guards /admin/*: no valid signed session cookie → /admin/login.
// The account's role and is_active flag are checked against the database by the admin layout and
// requireAdmin(), so a disabled account loses access on its next request.
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  if (pathname.startsWith('/admin') && !pathname.startsWith('/admin/login')) {
    const user = await verifySessionToken(request.cookies.get(SESSION_COOKIE)?.value)
    if (!user) {
      const url = request.nextUrl.clone()
      url.pathname = '/admin/login'
      url.search = ''
      return NextResponse.redirect(url)
    }
    const res = NextResponse.next()
    res.headers.set('x-user-id', user.id)
    return res
  }
  return NextResponse.next()
}

export const config = {
  matcher: ['/admin/:path*'],
}
