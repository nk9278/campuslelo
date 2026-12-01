import FindNearYouClient, { type City } from "@/components/home/FindNearYouClient"
import { filterPageMap } from "@/lib/filterPages"
import { slugValue } from "@/lib/filterContent"

// Cities we always show. Each tile links to the listing-page filter for that city: the full static page
// (/colleges/colleges-in-<city>) when it exists, otherwise the directory search for that city.
// 9 cities + "Explore all" = exactly two rows of five on desktop
const FEATURED = ["Delhi NCR", "Noida", "Greater Noida", "Gurugram", "Ghaziabad", "Lucknow", "Dehradun", "Bengaluru", "Pune"]
const MAX_TILES = 9

export default async function FindNearYou() {
  const map = await filterPageMap()
  const tile = (name: string): City => {
    const slug = `colleges-in-${slugValue(name)}`
    const def = map.get(slug)
    return def
      ? { name, href: `/colleges/${slug}`, note: `${def.count} colleges` }
      : { name, href: `/colleges?search=${encodeURIComponent(name)}`, note: "Browse colleges" }
  }

  // Other cities that have colleges in the data (database colleges included), biggest first
  const featuredSlugs = new Set(FEATURED.map((n) => slugValue(n)))
  const extra = [...map.values()]
    .filter((d) => d.parts.length === 1 && d.parts[0].facet === "city" && !featuredSlugs.has(d.parts[0].slug))
    .sort((a, b) => b.count - a.count)
    .slice(0, Math.max(0, MAX_TILES - FEATURED.length))
    .map((d) => tile(d.parts[0].value))

  return <FindNearYouClient cities={[...FEATURED.map(tile), ...extra].slice(0, MAX_TILES)} />
}
