'use client'
import { useState } from 'react'
import Link from 'next/link'
import { importBatchAction } from './actions'

const TYPES = [
  { value: 'colleges', label: 'Colleges' },
  { value: 'courses', label: 'Course pages' },
  { value: 'exams', label: 'Exams' },
  { value: 'blogs', label: 'Articles & blogs' },
  { value: 'college_courses', label: 'College courses & fees' },
  { value: 'cutoffs', label: 'Cutoffs' },
] as const
type TypeValue = (typeof TYPES)[number]['value']

// Colleges first so course fees can find their college
const ORDER: TypeValue[] = ['colleges', 'courses', 'exams', 'blogs', 'college_courses', 'cutoffs']
const ALIASES: Record<string, TypeValue> = {
  colleges: 'colleges', college: 'colleges',
  courses: 'courses', course_pages: 'courses', course: 'courses',
  exams: 'exams', exam: 'exams',
  blogs: 'blogs', blog: 'blogs', articles: 'blogs', posts: 'blogs',
  college_courses: 'college_courses', fees: 'college_courses',
  cutoffs: 'cutoffs', cutoff: 'cutoffs',
}
const MAX_ROWS = 100
const MAX_BYTES = 700_000 // stays under the 1 MB request limit

type Totals = { created: number; updated: number; skipped: number; failed: number }
type Progress = { type: TypeValue; done: number; total: number; totals: Totals }

/** Splits rows into batches small enough for one request. */
function batches(rows: unknown[]): unknown[][] {
  const out: unknown[][] = []
  let cur: unknown[] = []
  let size = 0
  for (const r of rows) {
    const n = JSON.stringify(r).length
    if (cur.length && (cur.length >= MAX_ROWS || size + n > MAX_BYTES)) { out.push(cur); cur = []; size = 0 }
    cur.push(r)
    size += n
  }
  if (cur.length) out.push(cur)
  return out
}

/** Turns parsed JSON into rows per type. An array uses the chosen type; an object can hold several types. */
function groupRows(data: unknown, fallback: TypeValue): Map<TypeValue, unknown[]> {
  const groups = new Map<TypeValue, unknown[]>()
  const add = (t: TypeValue, rows: unknown[]) => groups.set(t, [...(groups.get(t) ?? []), ...rows])
  if (Array.isArray(data)) add(fallback, data)
  else if (data && typeof data === 'object') {
    const obj = data as Record<string, unknown>
    const keys = Object.keys(obj).filter((k) => ALIASES[k] && Array.isArray(obj[k]))
    if (keys.length) for (const k of keys) add(ALIASES[k], obj[k] as unknown[])
    else add(fallback, [obj]) // a single record
  }
  return groups
}

export default function BulkImporter({ isSuperAdmin }: { isSuperAdmin: boolean }) {
  const [type, setType] = useState<TypeValue>('colleges')
  const [existing, setExisting] = useState<'skip' | 'update'>('skip')
  const [publishNow, setPublishNow] = useState(false)
  const [files, setFiles] = useState<File[]>([])
  const [pasted, setPasted] = useState('')
  const [running, setRunning] = useState(false)
  const [progress, setProgress] = useState<Progress[]>([])
  const [errors, setErrors] = useState<string[]>([])
  const [message, setMessage] = useState('')

  async function run() {
    setErrors([])
    setMessage('')
    setProgress([])
    // 1. Read and parse every source
    const sources: { name: string; text: string }[] = []
    for (const f of files) sources.push({ name: f.name, text: await f.text() })
    if (pasted.trim()) sources.push({ name: 'pasted JSON', text: pasted })
    if (!sources.length) { setMessage('Choose a JSON file or paste JSON first.'); return }

    const all = new Map<TypeValue, { rows: unknown[]; file: string }[]>()
    for (const s of sources) {
      let data: unknown
      try { data = JSON.parse(s.text.replace(/^﻿/, '')) } catch (e) {
        setMessage(`${s.name} is not valid JSON: ${e instanceof Error ? e.message : e}`)
        return
      }
      for (const [t, rows] of groupRows(data, type)) all.set(t, [...(all.get(t) ?? []), { rows, file: s.name }])
    }
    const plan = ORDER.filter((t) => all.has(t))
    const rowCount = plan.reduce((n, t) => n + all.get(t)!.reduce((m, x) => m + x.rows.length, 0), 0)
    if (!rowCount) { setMessage('No rows found in the JSON.'); return }

    // 2. Send batch by batch
    setRunning(true)
    const prog: Progress[] = plan.map((t) => ({ type: t, done: 0, total: all.get(t)!.reduce((m, x) => m + x.rows.length, 0), totals: { created: 0, updated: 0, skipped: 0, failed: 0 } }))
    setProgress(prog.map((p) => ({ ...p })))
    const errs: string[] = []
    try {
      for (const [pi, t] of plan.entries()) {
        const parts = all.get(t)!
        for (const [fi, part] of parts.entries()) {
          const list = batches(part.rows)
          let offset = 0
          for (const [bi, rows] of list.entries()) {
            const res = await importBatchAction({
              type: t, rows, offset, existing, publishNow,
              last: fi === parts.length - 1 && bi === list.length - 1,
              fileName: part.file,
            })
            if ('error' in res) { errs.push(`${part.file}: ${res.error}`); break }
            const p = prog[pi]
            p.done += rows.length
            p.totals.created += res.created; p.totals.updated += res.updated; p.totals.skipped += res.skipped; p.totals.failed += res.failed
            errs.push(...res.errors.map((e) => `${TYPES.find((x) => x.value === t)?.label} · ${part.file} · ${e}`))
            offset += rows.length
            setProgress(prog.map((x) => ({ ...x, totals: { ...x.totals } })))
            setErrors(errs.slice(0, 500))
          }
        }
      }
      const created = prog.reduce((n, p) => n + p.totals.created, 0)
      setMessage(created && !(publishNow && isSuperAdmin)
        ? `Done. ${created} new item${created === 1 ? '' : 's'} saved as drafts: review and approve them to put them live.`
        : 'Done.')
    } catch (e) {
      setMessage(`Import stopped: ${e instanceof Error ? e.message : e}. Rows before this point were saved; run the file again with "Skip" to continue.`)
    } finally {
      setRunning(false)
    }
  }

  const label = (t: TypeValue) => TYPES.find((x) => x.value === t)?.label ?? t

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5">
      <div className="grid gap-5 md:grid-cols-3">
        <label className="block">
          <span className="text-sm font-semibold text-gray-800">What is in the file?</span>
          <select value={type} onChange={(e) => setType(e.target.value as TypeValue)} disabled={running}
            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm">
            {TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
          <span className="mt-1 block text-xs text-gray-500">Used for a plain list. A file shaped like <code>{'{ "colleges": [...], "exams": [...] }'}</code> is detected on its own.</span>
        </label>
        <fieldset>
          <legend className="text-sm font-semibold text-gray-800">If it already exists</legend>
          <label className="mt-2 flex items-center gap-2 text-sm"><input type="radio" checked={existing === 'skip'} onChange={() => setExisting('skip')} disabled={running} /> Skip it</label>
          <label className="mt-1 flex items-center gap-2 text-sm"><input type="radio" checked={existing === 'update'} onChange={() => setExisting('update')} disabled={running} /> Update it with the file&apos;s values</label>
          <span className="mt-1 block text-xs text-gray-500">Matched by slug. An updated page keeps its current status, so live pages stay live.</span>
        </fieldset>
        <div>
          <span className="text-sm font-semibold text-gray-800">New items</span>
          <p className="mt-2 text-sm text-gray-700">Saved as <b>drafts awaiting review</b>.</p>
          {isSuperAdmin && (
            <label className="mt-2 flex items-start gap-2 text-sm text-gray-700">
              <input type="checkbox" className="mt-0.5" checked={publishNow} onChange={(e) => setPublishNow(e.target.checked)} disabled={running} />
              <span>Publish straight away (skip review)</span>
            </label>
          )}
        </div>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <label className="block rounded-lg border-2 border-dashed border-gray-300 p-5 text-center hover:border-gray-400">
          <span className="block text-sm font-semibold text-gray-800">Choose JSON files</span>
          <span className="block text-xs text-gray-500">Any size, several at once</span>
          <input type="file" accept=".json,application/json" multiple disabled={running} className="mt-3 w-full text-sm"
            onChange={(e) => setFiles(Array.from(e.target.files ?? []))} />
          {files.length > 0 && (
            <span className="mt-2 block text-xs text-gray-600">{files.map((f) => `${f.name} (${(f.size / 1024).toFixed(0)} KB)`).join(', ')}</span>
          )}
        </label>
        <label className="block">
          <span className="text-sm font-semibold text-gray-800">…or paste JSON</span>
          <textarea value={pasted} onChange={(e) => setPasted(e.target.value)} disabled={running} rows={6}
            placeholder='[ { "name": "…", "slug": "…" } ]'
            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 font-mono text-xs" />
        </label>
      </div>

      <div className="mt-4 flex items-center gap-3">
        <button onClick={run} disabled={running}
          className="rounded-lg bg-[#011B40] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0a2a5c] disabled:opacity-60">
          {running ? 'Importing…' : 'Start import'}
        </button>
        {message && <p className="text-sm text-gray-700" role="status">{message}</p>}
      </div>

      {progress.length > 0 && (
        <div className="mt-5 space-y-3">
          {progress.map((p) => (
            <div key={p.type}>
              <div className="flex justify-between text-xs text-gray-600">
                <span className="font-semibold text-gray-800">{label(p.type)}</span>
                <span>{p.done} / {p.total} · {p.totals.created} new · {p.totals.updated} updated · {p.totals.skipped} skipped · <span className={p.totals.failed ? 'text-red-600 font-semibold' : ''}>{p.totals.failed} failed</span></span>
              </div>
              <div className="mt-1 h-2 overflow-hidden rounded-full bg-gray-100">
                <div className="h-full bg-green-600 transition-all" style={{ width: `${p.total ? (p.done / p.total) * 100 : 0}%` }} />
              </div>
            </div>
          ))}
          {!running && progress.some((p) => p.totals.created) && (
            <Link href="/admin/approvals" className="inline-block text-sm font-semibold text-blue-700 hover:underline">Review the new drafts →</Link>
          )}
        </div>
      )}

      {errors.length > 0 && (
        <details className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3" open={errors.length < 10}>
          <summary className="cursor-pointer text-sm font-semibold text-red-700">{errors.length} row{errors.length === 1 ? '' : 's'} not imported</summary>
          <ul className="mt-2 max-h-64 space-y-1 overflow-auto text-xs text-red-800">
            {errors.map((e, i) => <li key={i}>{e}</li>)}
          </ul>
        </details>
      )}
    </div>
  )
}
