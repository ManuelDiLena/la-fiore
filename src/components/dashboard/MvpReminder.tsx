import { Trophy } from "lucide-react"
import { Link } from "react-router"
import { Button } from "@/components/ui/button"
import { usePendingVotes } from "@/hooks/usePendingVotes"
import { formatDateShortMatch } from "@/lib/format"
import { useAuthStore } from "@/stores/auth-store"

export function MvpReminder() {
  const memberId = useAuthStore((state) => state.member?.id)
  const pending = usePendingVotes(memberId)

  if (pending.length === 0) return null

  return (
    <section
      aria-label="Votaciones pendientes"
      className="flex flex-col gap-3 rounded-xl border border-primary bg-primary/10 p-4"
    >
      <h2 className="flex items-center gap-2 font-semibold">
        <Trophy aria-hidden="true" className="size-4" />
        {pending.length === 1
          ? "Tienes pendiente votar al MVP"
          : "Tienes pendiente votar al MVP de varios partidos"}
      </h2>
      <ul className="flex flex-col gap-2">
        {pending.map((p) => (
          <li key={p.match_id} className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm">
              Jornada {p.round} · {p.home} vs {p.away}
              {p.date && (
                <span className="text-muted-foreground"> · {formatDateShortMatch(p.date)}</span>
              )}
            </span>
            <Button size="sm" asChild>
              <Link to={`/partidos/${p.match_id}`}>Votar</Link>
            </Button>
          </li>
        ))}
      </ul>
    </section>
  )
}