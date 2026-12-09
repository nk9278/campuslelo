'use client'
import { useState } from 'react'
import Link from 'next/link'
import { importLinkAction } from './actions'

const TYPES = [
  { value: 'colleges', label: 'College', edit: '/admin/colleges/' },
  { value: 'courses', label: 'Course page', edit: '/admin/course-pages/' },
  { value: 'exams', label: 'Exam', edit: '/admin/exams/' },
  { value: 'blogs', label: 'Article / blog', edit: '/admin/blogs/' },
] as const

type Row = { url: string; state: 'waiting' | 'working' | 'done' | 'failed'; note?: string; editHref?: string }

export default function LinkImporter({ disabled }: { disabled: boolean }) {
  const [type, setType] = useState<(typeof TYPES)[number]['value']>('colleges')
  const [urls, setUrls] = useState('')
  const [notes, setNotes] = useState('')
  const [existing, setExisting] = useState<'skip' | 'update'>('skip')
  const [rows, setRows] = useState<Row[]>([])
  const [running, setRunning] = useState(false)

  async function run() {
    const list = [...new Set(urls.split(/\s+/).map((u) => u.trim()).filter((u) => /^https?:\/\//i.test(u)))]
    if (!list.length) { setRows([{ url: '(none)', state: 'failed', note: 'Paste at least one link starting with http:// or https://' }]); return }
    const state: Row[] = list.map((url) => ({ url, state: 'waiting' }))
    setRows([...state])
    setRunning(true)
    const t = TYPES.find((x) => x.value === type)!
    for (let i = 0; i < state.length; i++) {
      state[i] = { ...state[i], state: 'working' }
      setRows([...state])
      try {
        const res = await importLinkAction({ type, url: state[i].url, notes, existing })
        state[i] = res.ok
          ? {
              url: state[i].url, state: 'done',
              note: `${res.title} · ${res.status === 'created' ? 'saved as draft' : res.status === 'updated' ? 'existing page updated' : 'already exists, skipped'}`,
              editHref: res.id ? `${t.edit}${res.id}` : undefined,
            }
          : { url: state[i].url, state: 'failed', note: res.error }
      } catch (e) {
        state[i] = { url: state[i].url, state: 'failed', note: e instanceof Error ? e.message : String(e) }
      }
      setRows([...state])
    }
    setRunning(false)
  }

  const done = rows.filter((r) => r.state === 'done').length
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5">
      <div className="grid gap-5 md:grid-cols-3">
        <label className="block">
          <span className="text-sm font-semibold text-gray-800">The links are about a</span>
          <select value={type} onChange={(e) => setType(e.target.value as typeof type)} disabled={running || disabled}
            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm">
            {TYPES.map((x) => <option key={x.value} value={x.value}>{x.label}</option>)}
          </select>
        </label>
        <fieldset>
          <legend className="text-sm font-semibold text-gray-800">If the page already exists</legend>
          <label className="mt-2 flex items-center gap-2 text-sm"><input type="radio" checked={existing === 'skip'} onChange={() => setExisting('skip')} disabled={running} /> Skip it</label>
          <label className="mt-1 flex items-center gap-2 text-sm"><input type="radio" checked={existing === 'update'} onChange={() => setExisting('update')} disabled={running} /> Update it</label>
        </fieldset>
        <label className="block">
          <span className="text-sm font-semibold text-gray-800">Notes for the writer (optional)</span>
          <input value={notes} onChange={(e) => setNotes(e.target.value)} disabled={running || disabled} maxLength={500}
            placeholder="e.g. focus on MBA admissions in Pune"
            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" />
        </label>
      </div>
      <label className="mt-4 block">
        <span className="text-sm font-semibold text-gray-800">Links, one per line</span>
        <textarea value={urls} onChange={(e) => setUrls(e.target.value)} disabled={running || disabled} rows={6}
          placeholder={'https://www.example-college.ac.in/about\nhttps://www.example-college.ac.in/admissions'}
          className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 font-mono text-xs" />
      </label>
      <div className="mt-3 flex items-center gap-3">
        <button onClick={run} disabled={running || disabled}
          className="rounded-lg bg-[#011B40] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0a2a5c] disabled:opacity-60">
          {running ? `Drafting ${done + 1} of ${rows.length}…` : 'Fetch and draft'}
        </button>
        {!running && done > 0 && <Link href="/admin/approvals" className="text-sm font-semibold text-blue-700 hover:underline">Review {done} draft{done === 1 ? '' : 's'} →</Link>}
      </div>
      {rows.length > 0 && (
        <ul className="mt-4 divide-y divide-gray-100 rounded-lg border border-gray-100">
          {rows.map((r, i) => (
            <li key={i} className="flex items-start justify-between gap-3 p-3 text-sm">
              <div className="min-w-0">
                <div className="truncate font-mono text-xs text-gray-500">{r.url}</div>
                {r.note && <div className={r.state === 'failed' ? 'text-red-700' : 'text-gray-800'}>{r.note}</div>}
              </div>
              <div className="shrink-0 text-xs font-semibold">
                {r.state === 'waiting' && <span className="text-gray-400">Waiting</span>}
                {r.state === 'working' && <span className="text-blue-700">Reading and writing…</span>}
                {r.state === 'failed' && <span className="text-red-700">Failed</span>}
                {r.state === 'done' && (r.editHref ? <Link href={r.editHref} className="text-green-700 hover:underline">Open draft</Link> : <span className="text-green-700">Done</span>)}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
