import { NextRequest, NextResponse } from 'next/server'
import type { College } from '@/types'
import { builtInColleges, fetchPublishedColleges } from '@/lib/collegesData'

const CACHE = { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=120' }

/** Region of a college: its state, else the last part of its location */
const regionOf = (c: College) => (c.state || (c.location || '').split(',').map((s) => s.trim()).filter(Boolean).pop() || '').toLowerCase()

/**
 * Round-robin across regions so short lists (menus, "top colleges" blocks) are pan-India
 * instead of whichever city happens to have the most rows. Order within a region is kept.
 */
function mixRegions(list: College[]): College[] {
  const groups = new Map<string, College[]>()
  for (const c of list) {
    const r = regionOf(c)
    if (!groups.has(r)) groups.set(r, [])
    groups.get(r)!.push(c)
  }
  const queues = [...groups.values()]
  const out: College[] = []
  for (let i = 0; out.length < list.length; i++) for (const q of queues) if (q[i]) out.push(q[i])
  return out
}

/**
 * GET /api/colleges[?stream=&city=&state=&limit=]
 * All published colleges from the database (every city and state in India, fetched in pages),
 * falling back to the built-in colleges (all regions) when the database has none.
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl
    const stream = searchParams.get('stream')?.toLowerCase()
    const city   = searchParams.get('city')?.toLowerCase()
    const state  = searchParams.get('state')?.toLowerCase()
    const limit  = Math.min(Number(searchParams.get('limit') ?? '20000'), 20000)

    const db = await fetchPublishedColleges()
    const source = db.length ? 'database' : 'static'
    const list = (db.length ? db : builtInColleges()).filter((c) =>
      (!stream || c.stream?.toLowerCase() === stream) &&
      (!city || (c.city ?? c.location ?? '').toLowerCase().includes(city)) &&
      (!state || (c.state ?? '').toLowerCase() === state)
    )
    const colleges = mixRegions(list).slice(0, limit)
    return NextResponse.json({ colleges, total: colleges.length, source }, { headers: CACHE })
  } catch (err) {
    console.error('[GET /api/colleges]', err)
    return NextResponse.json({ colleges: [], total: 0 })
  }
}
