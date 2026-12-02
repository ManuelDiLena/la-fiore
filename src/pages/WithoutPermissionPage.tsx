import { Lock } from "lucide-react"
import { Link } from "react-router"
import { logOut } from "@/stores/auth-store"

export function WithoutPermissionPage() {
  return (
    <section className="flex flex-col items-center gap-4 py-16 text-center">
      <Lock className="size-10 text-lavanda" aria-hidden="true" />
      <h1 className="text-xl font-semibold">No tienes permiso para ver esta sección</h1>
      <Link to="/login" onClick={() => void logOut()} className="text-lavanda underline underline-offset-4">
        Volver al login
      </Link>
    </section>
  )
}