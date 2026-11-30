import { Link } from "react-router"

export function NotFoundPage() {
  return (
    <section className="flex flex-col items-center gap-4 py-16 text-center">
      <p className="text-5xl font-bold text-lavanda">404</p>
      <h1 className="text-xl font-semibold">Esta página no existe</h1>
      <Link to="/" className="text-lavanda underline underline-offset-4">
        Volver al Dashboard
      </Link>
    </section>
  )
}