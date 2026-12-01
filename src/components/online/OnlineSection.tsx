import RichContent from "@/components/colleges/RichContent"
import { splitSections } from "@/lib/collegeContent"

/** White section card with an anchor id, used on the online university and program pages */
export function OnlineSection({ id, title, icon: Icon, children }: { id?: string; title: string; icon?: React.ElementType; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-32 overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-200">
      <div className="flex items-center gap-3 border-b border-gray-100 bg-gradient-to-r from-gray-50/80 to-white px-4 py-3.5 sm:px-6">
        {Icon && <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-rose-50 text-[#E0170F] ring-1 ring-rose-100"><Icon className="h-4 w-4" aria-hidden="true" /></span>}
        <h2 className="text-base font-extrabold text-[#012858] sm:text-lg">{title}</h2>
      </div>
      <div className="p-4 sm:p-6">{children}</div>
    </section>
  )
}

/** Markdown-lite text where "## Heading" lines become sub-headings */
export function Markdown({ text }: { text: string }) {
  const { intro, sections } = splitSections(text)
  return (
    <div className="space-y-5">
      {intro && <RichContent text={intro} />}
      {sections.map((s) => (
        <div key={s.id}>
          <h3 className="mb-2 text-base font-extrabold text-[#012858]">{s.title}</h3>
          <RichContent text={s.body} />
        </div>
      ))}
    </div>
  )
}

/** Horizontal anchor nav that sticks under the header */
export function OnlineSectionNav({ items }: { items: { id: string; label: string }[] }) {
  return (
    <div className="sticky z-30 -mx-5 border-y border-gray-200 bg-white/95 backdrop-blur sm:-mx-8 lg:-mx-12" style={{ top: "calc(3.5rem + var(--leadbar-h, 0px))" }}>
      <nav aria-label="Page sections" className="flex gap-1 overflow-x-auto px-5 py-2 [scrollbar-width:none] sm:px-8 lg:px-12 [&::-webkit-scrollbar]:hidden">
        {items.map((i) => (
          <a key={i.id} href={`#${i.id}`} className="flex min-h-9 shrink-0 items-center whitespace-nowrap rounded-full px-4 text-sm font-semibold text-gray-600 transition-colors hover:bg-gray-100 hover:text-[#012858]">{i.label}</a>
        ))}
      </nav>
    </div>
  )
}
