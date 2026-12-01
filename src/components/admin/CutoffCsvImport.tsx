'use client'
import { useActionState } from 'react'
import { importCutoffsCsvAction } from '@/app/admin/cutoffs/actions'

const HEADER = 'exam,exam_cycle,admission_year,college_name,college_slug,city,state,stream,program,category,round,kind,measure,value,value_text,sectional,source_label,source_url,source_type,accessed,note'
const EXAMPLE = `${HEADER}
cat,CAT 2025,2026,Indian Institute of Management (IIM) Ahmedabad,,Ahmedabad,Gujarat,MBA,PGP 2026-28,General,,minimum,percentile,95,,"VARC:85, DILR:85, QA:85",IIM Ahmedabad admission policy,https://www.iima.ac.in,official,2026-11-30,`

/** Paste CSV to bulk-add cutoffs */
export default function CutoffCsvImport() {
  const [state, action, pending] = useActionState(importCutoffsCsvAction, null)
  return (
    <form action={action} className="bg-white border border-gray-200 rounded-xl p-5 space-y-3">
      <h2 className="font-bold text-gray-800 text-sm uppercase tracking-wider">Bulk import (CSV)</h2>
      <p className="text-xs text-gray-500">First row must be the header. Columns: <code className="break-all">{HEADER}</code>. Sectional as <code>VARC:85, DILR:85, QA:85</code> (quote it). Rows without <code>source_url</code> show as unverified.</p>
      <textarea name="csv" rows={8} defaultValue={EXAMPLE} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-blue-500" />
      <div className="flex items-center gap-3">
        <button type="submit" disabled={pending} className="px-5 py-2 bg-orange-500 text-white rounded-lg text-sm font-semibold hover:bg-orange-600 disabled:opacity-50">{pending ? 'Importing…' : 'Import CSV'}</button>
        {state && <p className="text-xs text-gray-700">Imported {state.ok}{state.failed ? `, failed ${state.failed}` : ''}{state.errors.length ? `: ${state.errors.join('; ')}` : ''}</p>}
      </div>
    </form>
  )
}
