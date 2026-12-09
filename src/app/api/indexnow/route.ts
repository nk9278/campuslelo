import { NextRequest, NextResponse } from "next/server"
import { pingIndexNow, INDEXNOW_KEY } from "@/lib/indexnow"
import { createClient } from "@/lib/db/server"

// POST { urls?: string[] }: submit URLs to IndexNow (Bing and partners). Admins only, or a scheduled job with
// "Authorization: Bearer <CRON_SECRET>". With no urls it submits the sitemap. Does nothing outside the live site.
async function allowed(req: NextRequest): Promise<boolean> {
  const secret = process.env.CRON_SECRET
  if (secret && req.headers.get("authorization") === `Bearer ${secret}`) return true
  const db = await createClient()
  const { data: { user } } = await db.auth.getUser()
  return Boolean(user)
}

export async function POST(req: NextRequest) {
  if (!(await allowed(req))) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 })
  try {
    const { urls } = (await req.json().catch(() => ({}))) as { urls?: string[] }
    const out = await pingIndexNow(urls?.length ? urls : ["/sitemap.xml"])
    return NextResponse.json({ ok: true, ...out })
  } catch (err) {
    return NextResponse.json({ ok: false, error: String(err) }, { status: 500 })
  }
}

// GET returns the IndexNow key (ownership check)
export async function GET() {
  return new NextResponse(INDEXNOW_KEY, { headers: { "Content-Type": "text/plain" } })
}
