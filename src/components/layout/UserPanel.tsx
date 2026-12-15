import { LogIn, LogOut } from "lucide-react"
import { Link } from "react-router"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { logOut, useAuthStore } from "@/stores/auth-store"

const roleNames = {
  admin: "Admin",
  capitan: "Capitán",
  jugador: "Jugador",
} as const

export function UserPanel({ onNavigate }: { onNavigate?: () => void }) {
  const session = useAuthStore((state) => state.session)
  const member = useAuthStore((state) => state.member)
  const error = useAuthStore((state) => state.error)

  if (!session) {
    return (
      <div className="border-t border-sidebar-border p-3">
        <Link
          to="/login"
          onClick={onNavigate}
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-sidebar-accent"
        >
          <LogIn className="size-5" aria-hidden="true" />
          Iniciar sesión
        </Link>
      </div>
    )
  }

  const name: string = session.user.user_metadata.full_name ?? session.user.email ?? "Usuario"

  return (
    <div className="flex flex-col gap-3 border-t border-sidebar-border p-4">
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold">{name}</p>
        <p className="truncate text-xs text-muted-foreground">
          {session.user.email}
        </p>
        <Badge variant="secondary" className="mt-2">
          {member?.active ? roleNames[member.role] : "Sin acceso"}
        </Badge>
        {error && (
          <p role="alert" className="mt-2 text-xs text-destructive">
            {error}
          </p>
        )}
      </div>
      <Button className="cursor-pointer" variant="outline" size="sm" onClick={() => void logOut()}>
        <LogOut aria-hidden="true" />
        Cerrar sesión
      </Button>
    </div>
  )
}