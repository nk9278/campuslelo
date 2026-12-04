import Link from "next/link"
import { ArrowRight, Megaphone } from "lucide-react"

// Banners managed at Admin → Hero & Banners (table hero_banners). Each type has a fixed place on the homepage:
//   hero   → announcement ribbon above the hero (first active one)
//   banner → wide promo strip after the city section
//   poster → image cards in an "Announcements" row
// With no active rows nothing renders, so the homepage looks the same as before.

export interface HeroBanner {
  id: string
  type: "hero" | "poster" | "banner"
  title: string
  subtitle: string | null
  cta_text: string | null
  cta_link: string | null
  image_url: string | null
  sort_order: number
}

export async function getActiveBanners(): Promise<HeroBanner[]> {
  try {
    const { createAdminClient } = await import("@/lib/db/client")
    const { data, error } = await createAdminClient()
      .from("hero_banners")
      .select("id, type, title, subtitle, cta_text, cta_link, image_url, sort_order")
      .eq("is_active", true)
      .order("sort_order")
      .limit(20)
    return error ? [] : ((data ?? []) as HeroBanner[])
  } catch {
    return []
  }
}

const isExternal = (href: string) => /^https?:\/\//.test(href)

function CtaLink({ href, children, className }: { href: string; children: React.ReactNode; className: string }) {
  return isExternal(href)
    ? <a href={href} target="_blank" rel="noopener noreferrer" className={className}>{children}</a>
    : <Link href={href} className={className}>{children}</Link>
}

const WRAP = "mx-auto max-w-[calc(var(--container-7xl)+6rem)] px-5 sm:px-8 lg:px-12"

export function AnnouncementRibbon({ banner }: { banner?: HeroBanner }) {
  if (!banner) return null
  return (
    <div className="border-b border-amber-200 bg-amber-50">
      <div className={`${WRAP} flex flex-wrap items-center justify-center gap-x-3 gap-y-1 py-2 text-center text-sm text-amber-950`}>
        <Megaphone className="h-4 w-4 shrink-0" aria-hidden="true" />
        <strong className="font-bold">{banner.title}</strong>
        {banner.subtitle && <span className="text-amber-900">{banner.subtitle}</span>}
        {banner.cta_link && (
          <CtaLink href={banner.cta_link} className="inline-flex items-center gap-1 font-bold text-[#C90D11] underline-offset-2 hover:underline">
            {banner.cta_text || "Learn more"} <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </CtaLink>
        )}
      </div>
    </div>
  )
}

export function PromoStrips({ banners }: { banners: HeroBanner[] }) {
  if (!banners.length) return null
  return (
    <div className={`${WRAP} space-y-3 py-6`}>
      {banners.map((b) => (
        <div key={b.id} className="flex flex-col gap-3 overflow-hidden rounded-2xl bg-gradient-to-r from-[#012858] to-[#024692] p-5 text-white shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-4">
            {b.image_url && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={b.image_url} alt="" className="hidden h-14 w-14 shrink-0 rounded-xl object-cover sm:block" loading="lazy" />
            )}
            <div className="min-w-0">
              <p className="font-extrabold">{b.title}</p>
              {b.subtitle && <p className="text-sm text-blue-100">{b.subtitle}</p>}
            </div>
          </div>
          {b.cta_link && (
            <CtaLink href={b.cta_link} className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#E0170F] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#C90D11]">
              {b.cta_text || "Learn more"} <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </CtaLink>
          )}
        </div>
      ))}
    </div>
  )
}

export function PosterRow({ banners }: { banners: HeroBanner[] }) {
  if (!banners.length) return null
  return (
    <section aria-labelledby="announcements-heading" className={`${WRAP} py-8`}>
      <h2 id="announcements-heading" className="mb-4 text-xl font-extrabold text-[#012858] sm:text-2xl">Announcements</h2>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {banners.map((b) => {
          const body = (
            <>
              {b.image_url && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={b.image_url} alt={b.title} className="aspect-[16/9] w-full object-cover" loading="lazy" />
              )}
              <div className="p-4">
                <p className="font-extrabold text-[#012858]">{b.title}</p>
                {b.subtitle && <p className="mt-1 text-sm text-gray-600">{b.subtitle}</p>}
                {b.cta_link && <span className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-[#C90D11]">{b.cta_text || "Learn more"} <ArrowRight className="h-4 w-4" aria-hidden="true" /></span>}
              </div>
            </>
          )
          const cls = "block h-full overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-200 transition-shadow hover:shadow-lg"
          return <li key={b.id}>{b.cta_link ? <CtaLink href={b.cta_link} className={cls}>{body}</CtaLink> : <div className={cls}>{body}</div>}</li>
        })}
      </ul>
    </section>
  )
}
