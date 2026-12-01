"use client"
import LeadModal from "./LeadModal"
import type { LeadIntent } from "./leadStore"

// College enquiry popup. Kept as a thin wrapper so every existing "Enquire" / "Get fee details" button
// opens the shared LeadModal (two-step, saves the lead after step one).
interface EnquiryFormProps {
  collegeName: string
  collegeSlug: string
  courses: string[]
  isOpen: boolean
  onClose: () => void
  intent?: LeadIntent
  brochureUrl?: string
}

export default function EnquiryForm({ collegeName, collegeSlug, courses, isOpen, onClose, intent = "enquire", brochureUrl }: EnquiryFormProps) {
  return (
    <LeadModal
      open={isOpen}
      onClose={() => onClose()}
      context={{ collegeName, collegeSlug, courses, intent, brochureUrl }}
    />
  )
}
