"use client"
import { usePathname } from "next/navigation"
import { TOOLS } from "@/data/tools"
import { ToolPromo } from "./PromoBanner"

// Pages that already carry their own banners, or where a promo does not belong
const SKIP = [/^\/$/, /^\/admin/, /^\/embed/, /^\/counselling/]

/** Same string → same number, so server and browser pick the same tool (no hydration mismatch) */
function hash(s: string) {
  let h = 0
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0
  return Math.abs(h)
}

/**
 * One tool banner above the footer on every page. Each page gets a different tool (picked from its
 * path), never the tool the visitor is already on, and the counselling page is excluded.
 */
export default function SiteToolBanner() {
  const path = usePathname() || "/"
  if (SKIP.some((re) => re.test(path))) return null
  const pool = TOOLS.filter((t) => t.href !== "/counselling" && !path.startsWith(t.href))
  if (!pool.length) return null
  const tool = pool[hash(path) % pool.length]
  return (
    <div className="mx-auto max-w-[calc(var(--container-7xl)+6rem)] px-5 pb-8 pt-2 sm:px-8 lg:px-12 print:hidden">
      <ToolPromo tool={tool} />
    </div>
  )
}
