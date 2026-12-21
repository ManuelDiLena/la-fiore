import { useEffect, useRef } from "react"
import { useLocation } from "react-router"
import { navItems } from "@/config/navigation"

// In a SPA the browser doesn't announce page changes: we update the title
// and move the focus to the content so that screen readers and keyboards pick up on it
export function useRouteAnnouncer(mainId: string) {
  const { pathname } = useLocation()
  const first = useRef(true)

  useEffect(() => {
    const item = [...navItems]
      .sort((a, b) => b.path.length - a.path.length)
      .find((i) => (i.path === "/" ? pathname === "/" : pathname.startsWith(i.path)))
    document.title = item && item.path !== "/" ? `${item.label} · La Fiore` : "La Fiore · Fútbol 7"
    if (first.current) {
      first.current = false
      return
    }
    document.getElementById(mainId)?.focus({ preventScroll: true })
  }, [pathname, mainId])
}
