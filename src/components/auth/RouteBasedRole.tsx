import type { ReactNode } from "react"
import { WithoutPermissionPage } from "@/pages/WithoutPermissionPage"
import { useAuthStore, type Role } from "@/stores/auth-store"

type RouteBasedRoleProps = {
  roles: Role[]
  children: ReactNode
}

export function RouteBasedRole({ roles, children }: RouteBasedRoleProps) {
  const role = useAuthStore((state) => state.member?.rol)

  if (!role || !roles.includes(role)) return <WithoutPermissionPage />

  return <>{children}</>
}