'use server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createAdminClient } from '@/lib/db/client'
import { requireAdmin } from '@/lib/server-auth'

const str = (f: FormData, k: string): string | null => ((f.get(k) as string) || '').trim() || null

/** "VARC:85, DILR:85, QA:85" → [{ name, value }] */
function parseSectional(raw: string | null): { name: string; value: number }[] {
  if (!raw) return []
  return raw.split(/[,;\n]/).map((p) => p.trim()).filter(Boolean).map((p) => {
    const [name, v] = p.split(/[:=]/).map((x) => x.trim())
    return { name, value: Number(v) }
  }).filter((s) => s.name && !Number.isNaN(s.value))
}

function toRow(get: (k: string) => string | null) {
  const value = get('value')
  return {
    exam: (get('exam') ?? '').toLowerCase(),
    exam_cycle: get('exam_cycle'),
    admission_year: Number(get('admission_year')) || new Date().getFullYear(),
    college_name: get('college_name') ?? '',
    college_slug: get('college_slug'),
    city: get('city'),
    state: get('state'),
    stream: get('stream'),
    program: get('program'),
    category: get('category') ?? 'General',
    round: get('round'),
    kind: get('kind') === 'minimum' ? 'minimum' : 'closing',
    measure: ['rank', 'score', 'composite'].includes(get('measure') ?? '') ? get('measure') : 'percentile',
    value: value == null || value === '' || Number.isNaN(Number(value)) ? null : Number(value),
    value_text: get('value_text'),
    sectional: parseSectional(get('sectional')),
    source_label: get('source_label'),
    source_url: get('source_url'),
    source_type: get('source_type') === 'official' ? 'official' : 'secondary',
    accessed: get('accessed'),
    note: get('note'),
    status: get('status') ?? 'published',
    updated_at: new Date().toISOString(),
  }
}

function bust() {
  revalidatePath('/admin/cutoffs')
  revalidatePath('/cutoffs')
  revalidatePath('/cutoff-finder')
}

export async function createCutoffAction(formData: FormData) {
  await requireAdmin()
  const row = toRow((k) => str(formData, k))
  if (!row.exam || !row.college_name) throw new Error('Exam and college name are required')
  const { error } = await createAdminClient().from('cutoffs').insert(row)
  if (error) throw new Error(error.message)
  bust()
  redirect('/admin/cutoffs')
}

export async function updateCutoffAction(id: string, formData: FormData) {
  await requireAdmin()
  const { error } = await createAdminClient().from('cutoffs').update(toRow((k) => str(formData, k))).eq('id', id)
  if (error) throw new Error(error.message)
  bust()
  redirect('/admin/cutoffs')
}

export async function deleteCutoffAction(id: string) {
  await requireAdmin()
  const { error } = await createAdminClient().from('cutoffs').delete().eq('id', id)
  if (error) throw new Error(error.message)
  bust()
}

/** Minimal CSV parser: commas, double-quoted fields, "" escapes */
function parseCsv(text: string): string[][] {
  const rows: string[][] = []
  let row: string[] = [], cell = '', q = false
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (q) {
      if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++ }
      else if (ch === '"') q = false
      else cell += ch
    } else if (ch === '"') q = true
    else if (ch === ',') { row.push(cell); cell = '' }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++
      row.push(cell); cell = ''
      if (row.some((c) => c.trim())) rows.push(row)
      row = []
    } else cell += ch
  }
  row.push(cell)
  if (row.some((c) => c.trim())) rows.push(row)
  return rows
}

/** Paste CSV with a header row using the column names of the cutoffs table. Returns counts for SyncButton-style display. */
export async function importCutoffsCsvAction(_prev: unknown, formData: FormData): Promise<{ ok: number; failed: number; errors: string[] }> {
  await requireAdmin()
  const rows = parseCsv(((formData.get('csv') as string) || '').trim())
  if (rows.length < 2) return { ok: 0, failed: 0, errors: ['Paste a header row and at least one data row.'] }
  const header = rows[0].map((h) => h.trim().toLowerCase())
  const records = rows.slice(1).map((cells) => toRow((k) => {
    const i = header.indexOf(k)
    const v = i >= 0 ? (cells[i] ?? '').trim() : ''
    return v || null
  }))
  const valid = records.filter((r) => r.exam && r.college_name)
  const errors = records.length > valid.length ? [`${records.length - valid.length} rows skipped: exam and college_name are required`] : []
  let ok = 0
  for (let i = 0; i < valid.length; i += 500) {
    const { error } = await createAdminClient().from('cutoffs').insert(valid.slice(i, i + 500))
    if (error) errors.push(error.message)
    else ok += valid.slice(i, i + 500).length
  }
  bust()
  return { ok, failed: records.length - ok, errors }
}
