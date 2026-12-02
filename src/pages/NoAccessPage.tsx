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
  let text = `El correo ${session?.user.email ?? ""} no aparece en la lista de miembros del equipo. Pide al capitán que lo añada y recarga la página.`

  if (error) {
    title = "No se ha podido verificar tu acceso"
    text = error
  } else if (member && !member.active) {
    title = "Tu acceso está deshabilitado"
    text = "Habla con el admin o con el capitán del equipo."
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
            <Button className="w-full" onClick={() => window.location.reload()}>
              Reintentar
            </Button>
          )}
          <Button
            variant="outline"
            className="w-full"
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