import { createAdminClient } from '@/lib/db/client'
import { addTestimonialAction, deleteTestimonialAction, setTestimonialStatusAction } from './actions'
import DeleteButton from '@/components/admin/DeleteButton'

export const revalidate = 0

type Row = { id: string; name: string; role: string | null; city: string | null; college: string | null; quote: string; rating: number | null; source: string | null; status: string; created_at: string }
const field = 'w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'

export default async function AdminTestimonialsPage() {
  let rows: Row[] = []
  let missing = false
  try {
    const { data, error } = await createAdminClient().from('testimonials').select('*').order('created_at', { ascending: false }).limit(500)
    if (error) missing = true
    else rows = (data ?? []) as Row[]
  } catch { missing = true }
  const pending = rows.filter((r) => r.status === 'pending').length

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="text-2xl font-extrabold text-gray-900">Testimonials</h1>
        <p className="text-gray-500 text-sm mt-1">
          Shown on the homepage after the blog section. Visitors submit from the homepage as <strong>pending</strong>; publish only real stories from people who agreed to be shown.
          {pending > 0 && <span className="ml-1 text-amber-700 font-semibold">{pending} waiting for review.</span>}
        </p>
      </div>

      {missing && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 text-sm text-amber-800">
          The <code>testimonials</code> table doesn&apos;t exist yet. Import <code>database/mysql/campuslelo.sql</code> into the MySQL database, then reload.
        </div>
      )}

      {!missing && (
        <form action={addTestimonialAction} className="bg-white border border-gray-200 rounded-xl p-5 space-y-3">
          <h2 className="font-bold text-gray-800 text-sm uppercase tracking-wider">Add a testimonial you received</h2>
          <div className="grid gap-3 md:grid-cols-4">
            <input name="name" required placeholder="Name *" className={field} />
            <input name="role" placeholder="Role, e.g. MBA aspirant" className={field} />
            <input name="city" placeholder="City" className={field} />
            <input name="college" placeholder="College joined" className={field} />
          </div>
          <textarea name="quote" required rows={3} placeholder="Their words *" className={field} />
          <div className="grid gap-3 md:grid-cols-3">
            <select name="rating" defaultValue="5" className={field}>{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} ★</option>)}</select>
            <select name="source" defaultValue="counselling call" className={field}>
              <option>counselling call</option><option>whatsapp</option><option>google review</option><option>email</option>
            </select>
            <input name="sort_order" type="number" placeholder="Order (lower = first)" className={field} />
          </div>
          <label className="flex items-center gap-2 text-sm text-gray-700"><input type="checkbox" name="consent" className="h-4 w-4" /> The person agreed to their name and words being shown</label>
          <button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700">Add &amp; publish</button>
        </form>
      )}

      <div className="space-y-3">
        {rows.length === 0 && !missing && <p className="bg-white border border-gray-200 rounded-xl p-8 text-center text-gray-400">No testimonials yet.</p>}
        {rows.map((r) => (
          <div key={r.id} className="bg-white border border-gray-200 rounded-xl p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-semibold text-gray-900">{r.name} <span className="text-xs text-gray-500">{[r.role, r.college, r.city].filter(Boolean).join(' · ')}</span></p>
                <p className="text-xs text-gray-400 mt-0.5">{r.rating ? `${r.rating}★ · ` : ''}{r.source} · {new Date(r.created_at).toLocaleDateString('en-IN')}</p>
              </div>
              <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${r.status === 'published' ? 'bg-green-100 text-green-700' : r.status === 'pending' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-600'}`}>{r.status}</span>
            </div>
            <p className="text-sm text-gray-700 mt-3 leading-relaxed">“{r.quote}”</p>
            <div className="flex gap-2 mt-3">
              {r.status !== 'published' && <form action={setTestimonialStatusAction.bind(null, r.id, 'published')}><button className="px-3 py-1.5 bg-green-600 text-white text-xs font-semibold rounded-lg hover:bg-green-700">Publish</button></form>}
              {r.status !== 'rejected' && <form action={setTestimonialStatusAction.bind(null, r.id, 'rejected')}><button className="px-3 py-1.5 bg-red-50 text-red-600 border border-red-200 text-xs font-semibold rounded-lg hover:bg-red-100">Reject</button></form>}
              <DeleteButton action={deleteTestimonialAction.bind(null, r.id)} />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
