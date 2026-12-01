import Link from "next/link"
import { Headphones } from "lucide-react"
import type { ToolEntry } from "@/data/tools"
import { ToolIcon } from "@/components/tools/ToolLayout"

/** Wide navy banner (same style as the cutoff finder banner) promoting one tool or free counselling */
export function PromoBanner({ title, desc, href, cta, icon, className = "" }: {
  title: string
  desc: string
  href: string
  cta: string
  icon: React.ReactNode
  className?: string
}) {
  return (
    <Link href={href} className={`flex items-center justify-between gap-4 rounded-2xl bg-gradient-to-r from-[#012858] to-[#024692] px-5 py-4 text-white shadow-sm transition-opacity hover:opacity-95 ${className}`}>
      <span className="flex min-w-0 items-center gap-3">
        <span className="shrink-0 text-[#FFB59E]">{icon}</span>
        <span className="min-w-0">
          <strong className="block text-sm">{title}</strong>
          <span className="block text-xs text-blue-100">{desc}</span>
        </span>
      </span>
      <span className="shrink-0 whitespace-nowrap rounded-xl bg-[#E0170F] px-4 py-2 text-xs font-bold">{cta} →</span>
    </Link>
  )
}

export function ToolPromo({ tool, className }: { tool: ToolEntry; className?: string }) {
  return <PromoBanner title={tool.label} desc={tool.desc} href={tool.href} cta="Try it free" icon={<ToolIcon name={tool.icon} className="h-6 w-6" />} className={className} />
}

export function CounsellingPromo({ className }: { className?: string }) {
  return (
    <PromoBanner
      title="Free admission counselling"
      desc="Talk to a counsellor about colleges, exams, cutoffs and fees that fit your score and budget"
      href="/counselling"
      cta="Book a free call"
      icon={<Headphones className="h-6 w-6" aria-hidden="true" />}
      className={className}
    />
  )
}
