import { NextRequest, NextResponse } from 'next/server'
import { readFile, stat } from 'fs/promises'
import { MIME, resolveUpload } from '@/lib/uploads'

// Serves files uploaded from the admin panel (see /api/admin/upload).
export async function GET(_req: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const { path: parts } = await params
  const rel = (parts ?? []).join('/')
  const full = resolveUpload(rel)
  const ext = rel.split('.').pop()?.toLowerCase() ?? ''
  if (!full || !MIME[ext]) return new NextResponse('Not found', { status: 404 })
  try {
    const info = await stat(full)
    if (!info.isFile()) return new NextResponse('Not found', { status: 404 })
    const body = await readFile(full)
    return new NextResponse(new Uint8Array(body), {
      headers: {
        'Content-Type': MIME[ext],
        'Content-Length': String(info.size),
        // File names are unique per upload, so they can be cached for a long time
        'Cache-Control': 'public, max-age=31536000, immutable',
        // An uploaded SVG must not run scripts in the site's origin
        ...(ext === 'svg' ? { 'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; sandbox" } : {}),
        'X-Content-Type-Options': 'nosniff',
      },
    })
  } catch {
    return new NextResponse('Not found', { status: 404 })
  }
}
