import type { Metadata } from "next"
import { createAdminClient } from "@/lib/db/client"
import { getSiteSettings } from "@/lib/siteSettings"

export const revalidate = 3600

export const metadata: Metadata = {
  title: "Photo Gallery",
  description: "Photos from CampusLelo events, campus visits and student sessions.",
  alternates: { canonical: "/gallery" },
}

type Item = { id: string; title: string; caption: string | null; image_url: string; category: string | null }

export default async function GalleryPage() {
  const settings = await getSiteSettings()
  let items: Item[] = []
  try {
    const { data } = await createAdminClient().from("gallery_items").select("id,title,caption,image_url,category").eq("is_active", true).order("sort_order").order("created_at", { ascending: false })
    items = (data ?? []) as Item[]
  } catch {
    /* empty gallery */
  }
  const categories = [...new Set(items.map((i) => i.category).filter(Boolean))] as string[]

  return (
    <main className="max-w-7xl mx-auto px-5 sm:px-8 py-10">
      <h1 className="text-3xl font-extrabold text-gray-900">{settings.site_name} Gallery</h1>
      <p className="text-gray-600 mt-2 mb-6 max-w-2xl">Moments from our events, campus visits and student sessions.</p>
      {categories.length > 0 && (
        <p className="text-sm text-gray-500 mb-6">Categories: {categories.join(" · ")}</p>
      )}
      {items.length === 0 ? (
        <p className="text-gray-500">Photos will appear here soon.</p>
      ) : (
        <div className="columns-1 sm:columns-2 lg:columns-3 gap-4 [&>figure]:mb-4">
          {items.map((it) => (
            <figure key={it.id} className="break-inside-avoid rounded-xl overflow-hidden border border-gray-200 bg-white">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={it.image_url} alt={it.title} loading="lazy" className="w-full h-auto" />
              <figcaption className="p-3">
                <p className="font-semibold text-sm text-gray-900">{it.title}</p>
                {it.caption && <p className="text-xs text-gray-500 mt-0.5">{it.caption}</p>}
              </figcaption>
            </figure>
          ))}
        </div>
      )}
    </main>
  )
}
