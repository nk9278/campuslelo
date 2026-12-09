"use client"
import { usePathname } from "next/navigation"

const isAdmin = (p: string | null) => Boolean(p && (p === "/admin" || p.startsWith("/admin/")))

/** Renders the public site chrome (header, footer, lead widgets) everywhere except the admin panel. */
export default function PublicOnly({ children }: { children: React.ReactNode }) {
  return isAdmin(usePathname()) ? null : <>{children}</>
}

/** The page's main element: no top padding for the public header inside the admin. */
export function SiteMain({ children }: { children: React.ReactNode }) {
  const admin = isAdmin(usePathname())
  return (
    <main id="main-content" tabIndex={-1} className={`flex-1 outline-none ${admin ? "" : "pt-14"}`} style={admin ? undefined : { marginTop: "var(--leadbar-h, 0px)" }}>
      {children}
    </main>
  )
}
