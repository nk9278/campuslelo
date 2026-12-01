"use client"
import dynamic from "next/dynamic"

const WhatsAppCTA         = dynamic(() => import("./WhatsAppCTA"),         { ssr: false })
const SmartLeadPopup      = dynamic(() => import("./SmartLeadPopup"),      { ssr: false })
const MobileActionBar     = dynamic(() => import("./MobileActionBar"),     { ssr: false })

export default function LeadWidgets() {
  return (
    <>
      <WhatsAppCTA />
      <SmartLeadPopup />
      <MobileActionBar />
    </>
  )
}
