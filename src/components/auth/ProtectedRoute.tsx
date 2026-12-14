import { Navigate, Outlet } from "react-router"
import { NoAccessPage } from "@/pages/NoAccessPage"
import { useAuthStore } from "@/stores/auth-store"

export function ProtectedRoute() {
  const session = useAuthStore((state) => state.session)
  const member = useAuthStore((state) => state.member)
  const error = useAuthStore((state) => state.error)

  if (!session) return <Navigate to="/login" replace />
  if (error || !member?.active) return <NoAccessPage />

  return <Outlet />
}