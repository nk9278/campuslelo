'use client'
import { useRef, useState } from 'react'
import { useRouter } from 'next/navigation'

const FOLDERS = ['misc', 'gallery', 'covers', 'logos', 'blogs'] as const

export default function MediaUploader() {
  const router = useRouter()
  const ref = useRef<HTMLInputElement>(null)
  const [folder, setFolder] = useState<string>('misc')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  const [drag, setDrag] = useState(false)

  async function upload(files: FileList | File[]) {
    const list = Array.from(files)
    if (!list.length) return
    setBusy(true)
    let ok = 0
    const errors: string[] = []
    for (const file of list) {
      const fd = new FormData()
      fd.append('file', file)
      fd.append('folder', folder)
      try {
        const res = await fetch('/api/admin/upload', { method: 'POST', body: fd })
        const json = await res.json()
        if (res.ok && json.url) ok++
        else errors.push(`${file.name}: ${json.error || 'failed'}`)
      } catch {
        errors.push(`${file.name}: network error`)
      }
    }
    setBusy(false)
    setMsg(`${ok} uploaded${errors.length ? `, ${errors.length} failed: ${errors.join('; ')}` : ''}`)
    if (ref.current) ref.current.value = ''
    router.refresh()
  }

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDrag(true) }}
      onDragLeave={() => setDrag(false)}
      onDrop={(e) => { e.preventDefault(); setDrag(false); upload(e.dataTransfer.files) }}
      className={`rounded-xl border-2 border-dashed p-6 text-center transition-colors ${drag ? 'border-blue-500 bg-blue-50' : 'border-gray-300 bg-white'}`}
    >
      <p className="text-sm font-semibold text-gray-800">Drag images here, or choose files</p>
      <p className="text-xs text-gray-400 mt-1">JPG, PNG, WebP, SVG or GIF · up to 5 MB each · several at once</p>
      <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
        <select value={folder} onChange={(e) => setFolder(e.target.value)} className="border border-gray-300 rounded-lg px-3 py-2 text-sm" aria-label="Folder">
          {FOLDERS.map((f) => <option key={f} value={f}>{f}</option>)}
        </select>
        <button type="button" disabled={busy} onClick={() => ref.current?.click()} className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 disabled:opacity-60">
          {busy ? 'Uploading…' : 'Choose files'}
        </button>
        <input ref={ref} type="file" multiple accept="image/jpeg,image/png,image/webp,image/svg+xml,image/gif" className="hidden" onChange={(e) => e.target.files && upload(e.target.files)} />
      </div>
      {msg && <p className="text-xs text-gray-600 mt-3">{msg}</p>}
    </div>
  )
}
