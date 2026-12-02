import { useEffect } from "react"
import { Route, Routes } from "react-router"
import { AppLayout } from "@/components/layout/AppLayout"
import { navItems } from "@/config/navigation"
import { Dashboard } from "@/pages/Dashboard"
import { Login } from "@/pages/Login"
import { NotFoundPage } from "@/pages/NotFoundPage"
import { ProvisionalPage } from "@/pages/ProvisionalPage"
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
      <Route element={<AppLayout />}>
        <Route index element={<Dashboard />} />
        {navItems
          .filter((item) => item.path !== "/")
          .map((item) => (
            <Route
              key={item.path}
              path={item.path}
              element={<ProvisionalPage item={item} />}
            />
          ))}
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}