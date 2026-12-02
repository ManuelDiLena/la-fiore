import { LogOut, ShieldAlert } from "lucide-react"
import { FioreShield } from "@/components/FioreShield"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { logOut, useAuthStore } from "@/stores/auth-store"

export function NoAccessPage() {
  const session = useAuthStore((state) => state.session)
  const member = useAuthStore((state) => state.member)
  const error = useAuthStore((state) => state.error)

  let title = "Your account does not have access"
  let text = `The email ${session?.user.email ?? ""} is not listed among the team members. Ask the administrator to add him and reload the page.`

  if (error) {
    title = "Your access could not be verified"
    text = error
  } else if (member && !member.active) {
    title = "Your access is disabled"
    text = "Speak with the administrator or the team captain."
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