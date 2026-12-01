"use client"
import { useActionState, useState } from "react"
import { submitTestimonialAction } from "@/app/testimonial-actions"

const field = "w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm text-gray-900 focus:border-[#024692] focus:outline-none focus:ring-2 focus:ring-[#024692]/20"

/** "Share your experience" form; submissions are moderated before they appear */
export default function TestimonialForm() {
  const [state, action, pending] = useActionState(submitTestimonialAction, null)
  const [open, setOpen] = useState(false)

  if (state?.ok) return <p className="rounded-2xl bg-emerald-50 p-5 text-sm font-semibold text-emerald-800 ring-1 ring-emerald-100">{state.message}</p>

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="rounded-xl bg-[#E0170F] px-6 py-3 text-sm font-bold text-white hover:bg-[#C90D11]">
        Share your experience
      </button>
    )
  }

  return (
    <form action={action} className="w-full max-w-2xl space-y-3 rounded-2xl bg-white p-5 text-left shadow-sm ring-1 ring-gray-200">
      <div className="grid gap-3 sm:grid-cols-2">
        <input name="name" required placeholder="Your name *" className={field} maxLength={80} />
        <input name="role" placeholder="e.g. MBA aspirant, CAT 2025 / Parent" className={field} maxLength={80} />
        <input name="city" placeholder="City" className={field} maxLength={60} />
        <input name="college" placeholder="College you joined (optional)" className={field} maxLength={120} />
      </div>
      <textarea name="quote" required minLength={20} maxLength={600} rows={4} placeholder="How did CampusLelo help you? *" className={field} />
      <label className="flex items-center gap-2 text-sm text-gray-700">
        Rating
        <select name="rating" defaultValue="5" className="rounded-lg border border-gray-200 px-2 py-1 text-sm">
          {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} ★</option>)}
        </select>
      </label>
      {/* honeypot */}
      <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <label className="flex items-start gap-2 text-xs text-gray-600">
        <input type="checkbox" name="consent" className="mt-0.5 h-4 w-4" />
        I agree that CampusLelo may show my name, city and these words on its website.
      </label>
      {state && !state.ok && <p className="text-sm text-red-600">{state.message}</p>}
      <button type="submit" disabled={pending} className="rounded-xl bg-[#E0170F] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#C90D11] disabled:opacity-50">
        {pending ? "Sending…" : "Submit"}
      </button>
    </form>
  )
}
