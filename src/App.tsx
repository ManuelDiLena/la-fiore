import { useEffect } from "react"
import { Route, Routes } from "react-router"
import { AppLayout } from "@/components/layout/AppLayout"
import { navItems } from "@/config/navigation"
import { Dashboard } from "@/pages/Dashboard"
import { Login } from "@/pages/Login"
import { NotFoundPage } from "@/pages/NotFoundPage"
import { TemporaryPage } from "@/pages/TemporaryPage"
import { RouteByRole } from "@/components/auth/RouteByRole"
import { ProtectedRoute } from "@/components/auth/ProtectedRoute"
import { startAuth, useAuthStore } from "@/stores/auth-store"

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
            .map((item) => (
              <Route
                key={item.path}
                path={item.path}
                element={
                  item.roles ? (
                    <RouteByRole roles={item.roles}>
                      <TemporaryPage item={item} />
                    </RouteByRole>
                  ) : (
                    <TemporaryPage item={item} />
                  )
                }
              />
            ))}
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Route>
    </Routes>
  )
}