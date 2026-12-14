import type { ReactNode } from "react"
import { NoPermissionPage } from "@/pages/NoPermissionPage"
import { useAuthStore, type Role } from "@/stores/auth-store"

type RouteByRoleProps = {
  roles: Role[]
  children: ReactNode
}

export function RouteByRole({ roles, children }: RouteByRoleProps) {
  const role = useAuthStore((state) => state.member?.role)

  if (!role || !roles.includes(role)) return <NoPermissionPage />

  return <>{children}</>
}