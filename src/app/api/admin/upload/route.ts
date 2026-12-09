import { NextRequest, NextResponse } from 'next/server'
import { mkdir, writeFile } from 'fs/promises'
import path from 'path'
import { randomBytes } from 'crypto'
import { createClient } from '@/lib/db/server'
import { UPLOAD_FOLDERS, resolveUpload, uploadUrl } from '@/lib/uploads'
import { createAdminClient } from '@/lib/db/client'

const ALLOWED: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/svg+xml': 'svg', 'image/gif': 'gif' }

export async function POST(request: NextRequest) {
  // Auth guard — must be a logged-in, active admin/agent
  const db = await createClient()
  const { data: { user } } = await db.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { data: profile } = await db.from('profiles').select('is_active').eq('id', user.id).single()
  if (!profile?.is_active) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  try {
    const formData = await request.formData()
    const file = formData.get('file') as File | null
    // Only known folders, so the path cannot be steered elsewhere
    const rawFolder = (formData.get('folder') as string) || 'misc'
    const folder = (UPLOAD_FOLDERS as readonly string[]).includes(rawFolder) ? rawFolder : 'misc'

    if (!file) return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    if (file.size > 5 * 1024 * 1024) return NextResponse.json({ error: 'File too large (max 5 MB)' }, { status: 400 })
    const ext = ALLOWED[file.type]
    if (!ext) return NextResponse.json({ error: 'Only JPG, PNG, WebP, SVG and GIF allowed' }, { status: 400 })

    const rel = path.join(folder, `${Date.now()}-${randomBytes(6).toString('hex')}.${ext}`)
    const full = resolveUpload(rel)
    if (!full) return NextResponse.json({ error: 'Invalid path' }, { status: 400 })
    await mkdir(path.dirname(full), { recursive: true })
    await writeFile(full, Buffer.from(await file.arrayBuffer()))

    const url = uploadUrl(rel)
    // Record it in the media library (skipped quietly if that table is not there yet)
    try {
      await createAdminClient().from('media_files').insert({ url, file_name: file.name.slice(0, 255) || path.basename(rel), folder, mime_type: file.type, size_bytes: file.size, uploaded_by: user.id })
    } catch { /* media library optional */ }
    return NextResponse.json({ url })
  } catch (err) {
    console.error('[POST /api/admin/upload]', err)
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 })
  }
}
