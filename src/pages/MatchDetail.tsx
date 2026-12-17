import { ArrowLeft, Pencil, Plus } from "lucide-react"
import { useState } from "react"
import { Link, useParams } from "react-router"
import { GoalModal } from "@/components/matches/GoalModal"
import { ParticipantsModal } from "@/components/matches/ParticipantsModal"
import { MvpSection } from "@/components/matches/MvpSection"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useMatchDetail } from "@/hooks/useMatchDetail"
import { goalsFor, type Goal } from "@/lib/matchDetail"
import { formatDateLongMatch, formatTimeMatch } from "@/lib/format"
import { useAuthStore } from "@/stores/auth-store"

function BackToCalendar() {
  return (
    <Button variant="ghost" size="sm" asChild className="self-start">
      <Link to="/calendario">
        <ArrowLeft aria-hidden="true" />
        Calendario
      </Link>
    </Button>
  )
}

export function MatchDetail() {
  const { id } = useParams()
  const { detail, loading, error, reload } = useMatchDetail(id)
  const role = useAuthStore((state) => state.member?.role)
  const [editingPlayers, setEditingPlayers] = useState(false)
  const [editingGoal, setEditingGoal] = useState<Goal | null | undefined>(undefined)

  const isStaff = role === "admin" || role === "capitan"

  if (loading) {
    return (
      <div className="flex flex-col gap-4">
        <BackToCalendar />
        <p role="status" className="text-muted-foreground">
          Cargando...
        </p>
      </div>
    )
  }

  if (error || !detail) {
    return (
      <div className="flex flex-col items-start gap-4">
        <BackToCalendar />
        <p role={error ? "alert" : undefined} className="text-muted-foreground">
          {error ?? "No existe este partido."}
        </p>
        {error && (
          <Button className="cursor-pointer" variant="outline" onClick={reload}>
            Reintentar
          </Button>
        )}
      </div>
    )
  }

  const { match, home, away, players, participants, goals } = detail
  const played = match.status === "jugado"
  const ourOwn = home.our_own || away.our_own
  const ourScore = home.our_own ? match.goals_home : match.goals_away
  const map = new Map(players.map((p) => [p.id, p]))
  const playerName = (playerId: string | null) => (playerId && map.get(playerId)?.fullname) || "Jugador"
  const whoPlayed = participants
    .map((playerId) => map.get(playerId))
    .filter((p) => p !== undefined)
    .sort((a, b) => a.fullname.localeCompare(b.fullname, "es"))

  const header = (
    <div className="flex flex-col gap-1">
      <h1 className="text-2xl font-bold md:text-3xl">
        {home.name}
        <span className="mx-3 tabular-nums">
          {played ? `${match.goals_home} - ${match.goals_away}` : "vs"}
        </span>
        {away.name}
      </h1>
      <p className="text-muted-foreground">
        Jornada {match.round}
        {match.date &&
          ` · ${formatDateLongMatch(match.date)}, ${formatTimeMatch(match.date)}`}
        {match.pitch && ` · Campo ${match.pitch}`}
      </p>
    </div>
  )

  if (!played || !ourOwn) {
    return (
      <div className="flex flex-col gap-4">
        <BackToCalendar />
        {header}
        <p className="text-muted-foreground">
          {!ourOwn
            ? "Solo se registra el detalle de los partidos de La Fiore."
            : "El detalle estará disponible cuando se registre el resultado."}
        </p>
      </div>
    )
  }

  const registered = goalsFor(goals)
  const warning =
    ourScore === null || registered === ourScore
      ? null
      : registered < ourScore
        ? `Faltan ${ourScore - registered} goles por registrar.`
        : "Hay más goles registrados que en el marcador. Revisa el resultado o los goles."

  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <BackToCalendar />
      {header}

      <section aria-label="Quién jugó" className="rounded-xl border border-border bg-card">
        <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
          <h2 className="font-semibold">Quién jugó ({whoPlayed.length})</h2>
          {isStaff && (
            <Button className="cursor-pointer" size="sm" variant="outline" onClick={() => setEditingPlayers(true)}>
              <Pencil aria-hidden="true" />
              Editar
            </Button>
          )}
        </div>
        {whoPlayed.length === 0 ? (
          <p className="px-4 py-3 text-sm text-muted-foreground">
            Todavía no se ha indicado quién jugó.
          </p>
        ) : (
          <ul className="flex flex-wrap gap-2 p-4">
            {whoPlayed.map((p) => (
              <li key={p.id} className="rounded-full bg-muted px-3 py-1 text-sm">
                {p.jersey_number ? `${p.jersey_number} · ` : ""}
                {p.fullname}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-label="Goles" className="rounded-xl border border-border bg-card">
        <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
          <div>
            <h2 className="font-semibold">Goles de La Fiore</h2>
            {ourScore !== null && (
              <p className="text-xs text-muted-foreground">
                Registrados {registered} de {ourScore}
              </p>
            )}
          </div>
          {isStaff && (
            <Button className="cursor-pointer" size="sm" onClick={() => setEditingGoal(null)}>
              <Plus aria-hidden="true" />
              Añadir gol
            </Button>
          )}
        </div>

        {warning && (
          <p className="border-b border-border px-4 py-2 text-sm text-empate">{warning}</p>
        )}

        {goals.length === 0 ? (
          <p className="px-4 py-3 text-sm text-muted-foreground">
            Todavía no se ha registrado ningún gol.
          </p>
        ) : (
          <ul className="divide-y divide-border p-1">
            {goals.map((gol) => (
              <li key={gol.id} className="flex items-center justify-between gap-3 px-3 py-3">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
                  {!gol.own_goal && (
                    <>
                      <span className="font-medium">{playerName(gol.player_id)}</span>
                      {gol.assistant_id && (
                        <span className="text-muted-foreground">
                          · Asistencia de {playerName(gol.assistant_id)}
                        </span>
                      )}
                    </>
                  )}
                  {gol.own_goal && gol.player_id && (
                    <>
                      <span className="font-medium">
                        Propia puerta de {playerName(gol.player_id)}
                      </span>
                      <Badge variant="outline">Gol del rival</Badge>
                    </>
                  )}
                  {gol.own_goal && !gol.player_id && (
                    <>
                      <span className="font-medium">Propia puerta del rival</span>
                      <Badge variant="outline">Gol de La Fiore</Badge>
                    </>
                  )}
                </div>
                {isStaff && (
                  <Button
                    className="cursor-pointer"
                    size="icon"
                    variant="ghost"
                    aria-label="Editar el gol"
                    onClick={() => setEditingGoal(gol)}
                  >
                    <Pencil aria-hidden="true" />
                  </Button>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      <MvpSection matchId={match.id} participants={whoPlayed} isStaff={isStaff} />

      {editingPlayers && (
        <ParticipantsModal
          matchId={match.id}
          players={players}
          current={participants}
          onClose={() => setEditingPlayers(false)}
          onSave={() => {
            setEditingPlayers(false)
            reload()
          }}
        />
      )}

      {editingGoal !== undefined && (
        <GoalModal
          matchId={match.id}
          goal={editingGoal}
          participants={whoPlayed}
          onClose={() => setEditingGoal(undefined)}
          onSave={() => {
            setEditingGoal(undefined)
            reload()
          }}
        />
      )}
    </div>
  )
}