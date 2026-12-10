import { useEffect } from "react"
import { Route, Routes } from "react-router"
import { AppLayout } from "@/components/layout/AppLayout"
import { navItems } from "@/config/navigation"
import { Dashboard } from "@/pages/Dashboard"
import { Login } from "@/pages/Login"
import { Admin } from "@/pages/Admin"
import { Squad } from "@/pages/Squad"
import { Calendar } from "@/pages/Calendar"
import { MatchDetail } from "@/pages/MatchDetail"
import { PlayerProfile } from "@/pages/PlayerProfile"
import { CallUps } from "@/pages/CallUps"
import { NotFoundPage } from "@/pages/NotFoundPage"
import { ProvisionalPage } from "@/pages/ProvisionalPage"
import { RouteBasedRole } from "@/components/auth/RouteBasedRole"
import { ProtectedRoute } from "@/components/auth/ProtectedRoute"
import { startAuth, useAuthStore } from "@/stores/auth-store"

import type { ReactElement } from "react"

// Actual pages; those not listed here use the temporary page.
const realPages: Record<string, ReactElement> = {
  "/administracion": <Admin />,
  "/plantilla": <Squad />,
  "/calendario": <Calendar />,
  "/convocatorias": <CallUps />,
}

export default function App() {
  const loading = useAuthStore((state) => state.loading)

  useEffect(() => startAuth(), [])

  if (loading) {
    return (
      <p
        role="status"
        className="flex min-h-svh items-center justify-center text-muted-foreground"
      >
        Cargando...
      </p>
    )
  }

    return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route index element={<Dashboard />} />
          {navItems
            .filter((item) => item.path !== "/")
            .map((item) => {
              const page = realPages[item.path] ?? (
                <ProvisionalPage item={item} />
              )
              return (
                <Route
                  key={item.path}
                  path={item.path}
                  element={
                    item.roles ? (
                      <RouteBasedRole roles={item.roles}>{page}</RouteBasedRole>
                    ) : (
                      page
                    )
                  }
                />
              )
            })}
          <Route path="/plantilla/:id" element={<PlayerProfile />} />
          <Route path="/partidos/:id" element={<MatchDetail />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Route>
    </Routes>
  )
}