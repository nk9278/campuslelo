"use client"
import { useState } from "react"
import dynamic from "next/dynamic"
import { MessageSquare } from "lucide-react"
import { cn } from "@/lib/utils"

const EnquiryForm = dynamic(() => import("@/components/leads/EnquiryForm"), { ssr: false })

/** Opens the shared enquiry form for an online university (lead goes to /admin/leads like a college enquiry) */
export default function OnlineEnquiryButton({ name, slug, programs, label = "Enquire Now: Free", className }: {
  name: string
  slug: string
  programs: string[]
  label?: string
  className?: string
}) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}
        className={cn("flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#E0170F] to-[#C90D11] px-5 py-3 text-sm font-bold text-white shadow-lg shadow-red-600/25 transition-transform hover:-translate-y-0.5", className)}>
        <MessageSquare className="h-4 w-4" aria-hidden="true" />{label}
      </button>
      {open && <EnquiryForm collegeName={name} collegeSlug={`online/${slug}`} courses={programs} isOpen={open} onClose={() => setOpen(false)} />}
    </>
  )
}
