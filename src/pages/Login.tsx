import { LogIn } from "lucide-react"
import { useEffect, useState } from "react"
import { Navigate } from "react-router"
import { FioreShield } from "@/components/FioreShield"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { supabase } from "@/lib/supabase"
import { signInWithGoogle, useAuthStore } from "@/stores/auth-store"

const ERROR_MESSAGE = "No se pudo iniciar sesión. Inténtalo de nuevo."

export function Login() {
  const session = useAuthStore((state) => state.session)
  const [redirecting, setRedirecting] = useState(false)
  const [error, setError] = useState(() =>
    window.location.href.includes("error=") ? ERROR_MESSAGE : null,
  )

  // Errors when redeeming the Google return code
  useEffect(() => {
    void supabase.auth.initialize().then(({ error }) => {
      if (error) setError(ERROR_MESSAGE)
    })
  }, [])

  if (session) return <Navigate to="/" replace />

  async function handleLogin() {
    setError(null)
    setRedirecting(true)
    const { error } = await signInWithGoogle()
    if (error) {
      setError(ERROR_MESSAGE)
      setRedirecting(false)
    }
  }

  return (
    <main className="flex min-h-svh items-center justify-center bg-radial from-fiore/40 to-background to-70% p-4">
      <Card className="w-full max-w-sm">
        <CardContent className="flex flex-col items-center gap-5 py-6 text-center">
          <FioreShield className="w-32" />
          <div>
            <h1 className="text-2xl font-bold">Bienvenido a La Fiore</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Entra con el correo que tiene registrado el equipo
            </p>
          </div>
          <Button
            className="w-full cursor-pointer"
            size="lg"
            onClick={handleLogin}
            disabled={redirecting}
          >
            <LogIn aria-hidden="true" />
            {redirecting ? "Redirigiendo..." : "Continuar con Google"}
          </Button>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
        </CardContent>
      </Card>
    </main>
  )
}