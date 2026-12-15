import { LogOut, ShieldAlert } from "lucide-react"
import { FioreShield } from "@/components/FioreShield"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { logOut, useAuthStore } from "@/stores/auth-store"

export function NoAccessPage() {
  const session = useAuthStore((state) => state.session)
  const member = useAuthStore((state) => state.member)
  const error = useAuthStore((state) => state.error)

  let title = "Tu cuenta no tiene acceso"
  let text = `El correo ${session?.user.email ?? ""} no figura entre los miembros del equipo. Pide al administrador que lo añada y recarga la página.`

  if (error) {
    title = "No se pudo comprobar tu acceso"
    text = error
  } else if (member && !member.active) {
    title = "Tu acceso está desactivado"
    text = "Habla con el administrador o el capitán del equipo."
  }

  return (
    <main className="flex min-h-svh items-center justify-center p-4">
      <Card className="w-full max-w-sm">
        <CardContent className="flex flex-col items-center gap-4 py-6 text-center">
          <FioreShield className="w-24" withName={false} />
          <ShieldAlert className="size-8 text-lavanda" aria-hidden="true" />
          <h1 className="text-xl font-bold">{title}</h1>
          <p className="text-sm text-muted-foreground">{text}</p>
          {error && (
            <Button className="w-full cursor-pointer" onClick={() => window.location.reload()}>
              Reintentar
            </Button>
          )}
          <Button
            variant="outline"
            className="w-full cursor-pointer"
            onClick={() => void logOut()}
          >
            <LogOut aria-hidden="true" />
            Cerrar sesión
          </Button>
        </CardContent>
      </Card>
    </main>
  )
}