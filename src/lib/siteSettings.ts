// Editable site settings (contact details, social links, footer text), stored in the site_settings table
// and edited in Admin → Site Settings. Every key has a default, so the site works before anything is saved
// and keeps working if the table does not exist yet.
import { cache } from "react"
import { createAdminClient } from "@/lib/db/client"

export type SettingField = {
  key: string
  label: string
  group: "Brand & contact" | "Social links" | "Footer"
  type?: "text" | "textarea" | "url" | "email"
  placeholder?: string
  hint?: string
}

export const SETTING_FIELDS: SettingField[] = [
  { key: "site_name", label: "Site name", group: "Brand & contact" },
  { key: "phone", label: "Phone number", group: "Brand & contact", hint: "As you want it shown, e.g. +91 77538 31118" },
  { key: "whatsapp", label: "WhatsApp number", group: "Brand & contact", hint: "Digits only with country code, e.g. 917753831118" },
  { key: "support_email", label: "Support email", group: "Brand & contact", type: "email" },
  { key: "address", label: "Address", group: "Brand & contact" },
  { key: "facebook", label: "Facebook page", group: "Social links", type: "url", placeholder: "https://www.facebook.com/..." },
  { key: "instagram", label: "Instagram", group: "Social links", type: "url", placeholder: "https://www.instagram.com/..." },
  { key: "youtube", label: "YouTube channel", group: "Social links", type: "url", placeholder: "https://www.youtube.com/@..." },
  { key: "linkedin", label: "LinkedIn", group: "Social links", type: "url", placeholder: "https://www.linkedin.com/company/..." },
  { key: "footer_about", label: "Footer description", group: "Footer", type: "textarea" },
  { key: "footer_copyright", label: "Footer copyright line", group: "Footer" },
]

export const SETTING_DEFAULTS: Record<string, string> = {
  site_name: "CampusLelo",
  phone: "+91 77538 31118",
  whatsapp: "917753831118",
  support_email: "support@campuslelo.com",
  address: "Undri, Pune, Maharashtra 411060",
  facebook: "https://www.facebook.com/campuslelo",
  instagram: "https://www.instagram.com/campuslelo",
  youtube: "https://www.youtube.com/@campuslelo",
  linkedin: "",
  footer_about:
    "College discovery for students across India, with a focus on Delhi NCR, Uttar Pradesh, Uttarakhand, Pune and Bengaluru. Compare colleges, courses, exams and cutoffs, each figure with its source.",
  footer_copyright: "CampusLelo.com · All rights reserved · College discovery across India",
}

export type SiteSettings = Record<string, string>

/** Saved values over defaults. Never throws: a missing table or database gives the defaults. */
export const getSiteSettings = cache(async (): Promise<SiteSettings> => {
  const out: SiteSettings = { ...SETTING_DEFAULTS }
  try {
    const { data } = await createAdminClient().from("site_settings").select("setting_key, setting_value")
    for (const row of (data ?? []) as { setting_key: string; setting_value: string | null }[]) {
      if (row.setting_key in SETTING_DEFAULTS && row.setting_value !== null && row.setting_value.trim() !== "") out[row.setting_key] = row.setting_value.trim()
    }
  } catch {
    /* defaults */
  }
  return out
})

/** "+91 77538 31118" → "+917753831118" for tel: links. */
export const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, "")}`
