"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { usePathname } from "next/navigation"
import LeadModal from "./LeadModal"
import { getSavedLead, markPopupDismissed, popupDismissedRecently, type LeadContext } from "./leadStore"

// Site-wide lead popup.
// 1. Opens on demand from anywhere via openLead() (mobile bar, buttons, banners).
// 2. Opens by itself once per visit, only for engaged visitors who have not already sent a request:
//    desktop: leaving the page (exit intent) after a few seconds, 45 s on a page, or reading deep on a 2nd page;
//    phones: only from the 2nd page, after real scrolling and time (never on the landing page, so it is not an
//    intrusive interstitial for search visitors). A dismissed popup stays quiet for 3 days.
// It reads the page to tailor itself: a college or online university page passes its name (data-lead-college),
// and the URL picks the course (MBA pages → MBA, online pages → Online mode).

const SESSION_SHOWN = "cl_popup_shown"
const SESSION_PV = "cl_pv"
const NEVER_ON = [/^\/admin/, /^\/counselling/, /^\/embed/, /^\/privacy/, /^\/terms/]

function contextFromPage(pathname: string): LeadContext {
  const el = document.querySelector<HTMLElement>("[data-lead-college]")
  const p = pathname.toLowerCase()
  const stream = /mba|pgdm|\/cat\b|cutoffs\/cat|xat|cmat/.test(p) ? "MBA"
    : /engineering|btech|b-tech|jee/.test(p) ? "BTech"
    : /medical|mbbs|neet/.test(p) ? "MBBS"
    : /law|clat|llb/.test(p) ? "Law"
    : /bba/.test(p) ? "BBA"
    : /bcom|b-com/.test(p) ? "BCom"
    : undefined
  const online = /online/.test(p)
  if (el?.dataset.leadCollege) {
    return { collegeName: el.dataset.leadCollege, collegeSlug: el.dataset.leadSlug, intent: "enquire", courses: el.dataset.leadCourses ? el.dataset.leadCourses.split("|").filter(Boolean) : undefined, studyMode: online ? "Online" : undefined }
  }
  return { intent: "shortlist", source: "lead_popup", stream: online ? undefined : stream, studyMode: online ? "Online" : "Regular" }
}

export default function SmartLeadPopup() {
  const pathname = usePathname() ?? "/"
  const [open, setOpen] = useState(false)
  const [ctx, setCtx] = useState<LeadContext>({})
  const auto = useRef(false)

  // On-demand opening from anywhere
  useEffect(() => {
    const onOpen = (e: Event) => {
      auto.current = false
      setCtx({ ...contextFromPage(window.location.pathname), ...((e as CustomEvent<LeadContext>).detail ?? {}) })
      setOpen(true)
    }
    window.addEventListener("cl:open-lead", onOpen)
    return () => window.removeEventListener("cl:open-lead", onOpen)
  }, [])

  const tryAuto = useCallback(() => {
    if (open) return
    if (sessionStorage.getItem(SESSION_SHOWN)) return
    if (getSavedLead() || popupDismissedRecently()) return
    if (document.body.style.overflow === "hidden") return // another dialog is open
    sessionStorage.setItem(SESSION_SHOWN, "1")
    auto.current = true
    setCtx(contextFromPage(window.location.pathname))
    setOpen(true)
  }, [open])

  // Automatic triggers, re-armed on every page
  useEffect(() => {
    if (NEVER_ON.some((r) => r.test(pathname))) return
    let pv = 1
    try { pv = Number(sessionStorage.getItem(SESSION_PV) ?? 0) + 1; sessionStorage.setItem(SESSION_PV, String(pv)) } catch {}
    if (sessionStorage.getItem(SESSION_SHOWN) || getSavedLead() || popupDismissedRecently()) return

    const desktop = window.matchMedia("(hover: hover) and (pointer: fine)").matches
    const start = Date.now()
    let maxScroll = 0
    const onScroll = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight
      maxScroll = Math.max(maxScroll, h > 0 ? window.scrollY / h : 0)
      const secs = (Date.now() - start) / 1000
      if (desktop && pv >= 2 && maxScroll > 0.55 && secs > 15) tryAuto()
      if (!desktop && pv >= 2 && maxScroll > 0.5 && secs > 20) tryAuto()
    }
    const onLeave = (e: MouseEvent) => { if (e.clientY <= 0 && Date.now() - start > 6000) tryAuto() }
    window.addEventListener("scroll", onScroll, { passive: true })
    if (desktop) document.addEventListener("mouseleave", onLeave)
    const timer = desktop ? setTimeout(tryAuto, 45000) : undefined
    return () => {
      window.removeEventListener("scroll", onScroll)
      document.removeEventListener("mouseleave", onLeave)
      if (timer) clearTimeout(timer)
    }
  }, [pathname, tryAuto])

  const close = useCallback((submitted: boolean) => {
    setOpen(false)
    if (!submitted && auto.current) markPopupDismissed()
  }, [])

  return <LeadModal open={open} onClose={close} context={ctx} />
}
