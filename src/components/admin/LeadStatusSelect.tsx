'use client'
import { useTransition } from 'react'
import { LEAD_STATUSES, statusStyle } from '@/lib/leadMeta'
import { setLeadStatusAction } from '@/app/admin/leads/actions'

/** Status menu for one lead; saves as soon as a new status is picked. */
export default function LeadStatusSelect({ id, status }: { id: string; status: string }) {
  const [pending, start] = useTransition()
  return (
    <select
      aria-label="Lead status"
      defaultValue={status}
      disabled={pending}
      onChange={(e) => { const v = e.target.value; start(() => setLeadStatusAction(id, v)) }}
      className={`cursor-pointer rounded-full border-0 py-1 pl-2.5 pr-7 text-xs font-semibold focus:ring-2 focus:ring-blue-400 disabled:opacity-60 ${statusStyle(status)}`}
    >
      {LEAD_STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
    </select>
  )
}
