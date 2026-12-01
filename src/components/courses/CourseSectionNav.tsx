"use client"
import { useEffect, useState } from "react"

/** Sticky anchor nav with scroll-spy. Sections must carry data-course-section + a matching id. */
export default function CourseSectionNav({ items }: { items: { id: string; label: string }[] }) {
  const [active, setActive] = useState(items[0]?.id ?? "")

  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-course-section]"))
    if (!els.length || typeof IntersectionObserver === "undefined") return
    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (vis[0]) setActive(vis[0].target.id)
      },
      { rootMargin: "-120px 0px -60% 0px", threshold: 0 },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  return (
    <div className="sticky z-40 bg-white border-b border-gray-200 shadow-sm" style={{ top: "calc(3.5rem + var(--leadbar-h, 0px))" }}>
      <nav aria-label="Course sections" className="max-w-[calc(var(--container-7xl)+3rem)] mx-auto px-4 sm:px-6 flex overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {items.map((it) => (
          <a
            key={it.id}
            href={`#${it.id}`}
            aria-current={active === it.id ? "true" : undefined}
            onClick={(e) => {
              e.preventDefault()
              document.getElementById(it.id)?.scrollIntoView({ behavior: "smooth" })
              history.replaceState(null, "", `#${it.id}`)
              setActive(it.id)
            }}
            className={`flex-shrink-0 min-h-11 px-4 flex items-center text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
              active === it.id ? "border-orange-500 text-orange-600" : "border-transparent text-gray-600 hover:text-gray-900"
            }`}
          >
            {it.label}
          </a>
        ))}
      </nav>
    </div>
  )
}
