import { Lock } from "lucide-react"
import { Link } from "react-router"

export function NoPermissionPage() {
  return (
    <section className="flex flex-col items-center gap-4 py-16 text-center">
      <Lock className="size-10 text-lavanda" aria-hidden="true" />
      <h1 className="text-xl font-semibold">No tienes permiso para ver esta sección</h1>
      <Link to="/" className="text-lavanda underline underline-offset-4">
        Volver al Dashboard
      </Link>
    </section>
  )
}