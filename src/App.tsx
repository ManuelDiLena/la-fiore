import type { ReactElement } from "react"
import { useEffect } from "react"
import { Route, Routes } from "react-router"
import { navItems } from "@/config/navigation"
import { AppLayout } from "@/components/layout/AppLayout"
import { RouteByRole } from "@/components/auth/RouteByRole"
import { ProtectedRoute } from "@/components/auth/ProtectedRoute"
import { Login } from "@/pages/Login"
import { Dashboard } from "@/pages/Dashboard"
import { Management } from "@/pages/Management"
import { Squad } from "@/pages/Squad"
import { Calendar } from "@/pages/Calendar"
import { SquadSelection } from "@/pages/SquadSelection"
import { Standings } from "@/pages/Standings"
import { Stats } from "@/pages/Stats"
import { Matches } from "@/pages/Matches"
import { Seasons } from "@/pages/Seasons"
import { PlayerProfile } from "@/pages/PlayerProfile"
import { MatchDetail } from "@/pages/MatchDetail"
import { NotFoundPage } from "@/pages/NotFoundPage"
import { TemporaryPage } from "@/pages/TemporaryPage"
import { startAuth, useAuthStore } from "@/stores/auth-store"

// Actual pages; any that aren't listed here use the temporary page
const actualPages: Record<string, ReactElement> = {
  "/administracion": <Management />,
  "/plantilla": <Squad />,
  "/calendario": <Calendar />,
  "/convocatorias": <SquadSelection />,
  "/clasificacion": <Standings />,
  "/estadisticas": <Stats />,
  "/partidos": <Matches />,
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
              const page = actualPages[item.path] ?? (
                <TemporaryPage item={item} />
              )
              return (
                <Route
                  key={item.path}
                  path={item.path}
                  element={
                    item.roles ? (
                      <RouteByRole roles={item.roles}>{page}</RouteByRole>
                    ) : (
                      page
                    )
                  }
                />
              )
            })}
          <Route path="/plantilla/:id" element={<PlayerProfile />} />
          <Route path="/partidos/:id" element={<MatchDetail />} />
          <Route
            path="/administracion/temporadas"
            element={
              <RouteByRole roles={["admin"]}>
                <Seasons />
              </RouteByRole>
            }
          />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Route>
    </Routes>
  )
}