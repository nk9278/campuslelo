import { Quote, Star, MapPin } from "lucide-react"
import TestimonialForm from "./TestimonialForm"

interface Row { id: string; name: string; role: string | null; city: string | null; college: string | null; quote: string; rating: number | null; source: string | null }

async function load(): Promise<Row[]> {
  try {
    const { createAdminClient } = await import("@/lib/db/client")
    const { data } = await createAdminClient()
      .from("testimonials")
      .select("id,name,role,city,college,quote,rating,source")
      .eq("status", "published").eq("consent", true)
      .order("sort_order").order("created_at", { ascending: false })
      .limit(9)
    return (data ?? []) as Row[]
  } catch {
    return []
  }
}

// Design preview only: shown in local development when no real testimonials are published.
// Never shown on the live site, because invented quotes would be fake reviews.
const SAMPLES: Row[] = [
  { id: "s1", name: "Sample Student", role: "MBA aspirant, CAT 2025", city: "Noida", college: null, quote: "Placeholder text to preview the layout. A real student story will appear here once it is submitted and approved.", rating: 5, source: "sample" },
  { id: "s2", name: "Sample Parent", role: "Parent", city: "Lucknow", college: null, quote: "Placeholder text to preview the layout. Approved testimonials from Admin, Testimonials replace these cards.", rating: 5, source: "sample" },
  { id: "s3", name: "Sample Aspirant", role: "B.Tech aspirant, JEE Main 2026", city: "Dehradun", college: null, quote: "Placeholder text to preview the layout. These sample cards are only visible on your local development server.", rating: 4, source: "sample" },
]

const initials = (n: string) => n.split(/\s+/).map((p) => p[0]).filter(Boolean).slice(0, 2).join("").toUpperCase()

/**
 * Homepage testimonials. Only real, moderated testimonials with consent are shown (no invented quotes);
 * with none published yet, the section invites students to share theirs.
 */
export default async function Testimonials() {
  const real = await load()
  const preview = real.length === 0 && process.env.NODE_ENV !== "production"
  const rows = preview ? SAMPLES : real
  if (rows.length === 0) {
    return (
      <section aria-labelledby="share-story-heading" className="bg-[#F6F8FB] py-8 sm:py-10">
        <div className="mx-auto flex max-w-[calc(var(--container-7xl)+6rem)] flex-col items-center gap-4 px-5 text-center sm:px-8 lg:px-12">
          <h2 id="share-story-heading" className="text-lg font-extrabold text-[#012858] sm:text-xl">Used CampusLelo for your admission? Share your story.</h2>
          <TestimonialForm />
        </div>
      </section>
    )
  }
  return (
    <section aria-labelledby="testimonials-heading" className="bg-[#F6F8FB] py-12 sm:py-14">
      <div className="mx-auto max-w-[calc(var(--container-7xl)+6rem)] px-5 sm:px-8 lg:px-12">
        <div className="text-center">
          <h2 id="testimonials-heading" className="text-2xl font-extrabold text-[#012858] sm:text-3xl">What students and parents say</h2>
          <p className="mt-1.5 text-sm text-gray-600">Real stories from people we have helped, shared with their permission.</p>
        </div>

        {rows.length > 0 ? (
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {rows.map((t) => (
              <li key={t.id} className="flex h-full flex-col rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-200">
                <Quote className="h-6 w-6 text-[#E0170F]/70" aria-hidden="true" />
                {t.rating ? (
                  <div className="mt-2 flex gap-0.5" aria-label={`${t.rating} out of 5`}>
                    {Array.from({ length: 5 }, (_, i) => <Star key={i} className={`h-4 w-4 ${i < t.rating! ? "fill-amber-400 text-amber-400" : "text-gray-200"}`} aria-hidden="true" />)}
                  </div>
                ) : null}
                <blockquote className="mt-3 flex-1 text-sm leading-relaxed text-gray-700">“{t.quote}”</blockquote>
                <div className="mt-4 flex items-center gap-3 border-t border-gray-100 pt-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#012858] text-sm font-bold text-white">{initials(t.name)}</span>
                  <div className="min-w-0">
                    <p className="text-sm font-extrabold text-[#012858]">{t.name}{t.source === "sample" && <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold uppercase text-amber-800">Sample</span>}</p>
                    <p className="text-xs text-gray-500">
                      {[t.role, t.college].filter(Boolean).join(" · ")}
                      {t.city && <span className="ml-1 inline-flex items-center gap-0.5"><MapPin className="h-3 w-3" aria-hidden="true" />{t.city}</span>}
                    </p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mx-auto mt-6 max-w-xl text-center text-sm text-gray-600">
            We are collecting stories from students we have helped. Used CampusLelo for your admission? Tell us how it went.
          </p>
        )}

        <div className="mt-8 flex justify-center">
          <TestimonialForm />
        </div>
      </div>
    </section>
  )
}
