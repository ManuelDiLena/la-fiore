import { useState } from "react"
import { SquadSelectionCard } from "@/components/squadSelection/SquadSelectionCard"
import { Button } from "@/components/ui/button"
import { useSquadSelectionData } from "@/hooks/useSquadSelectionData"
import { useLeague } from "@/hooks/useLeague"
import { teamPlay, type Team, type Match } from "@/lib/matches"
import { useAuthStore } from "@/stores/auth-store"

const INITIALS = 3

function List({ matches, teams }: { matches: Match[]; teams: Map<string, Team> }) {
  const memberId = useAuthStore((state) => state.member?.id)
  const role = useAuthStore((state) => state.member?.role)
  const isStaff = role === "admin" || role === "capitan"
  const [showAll, setShowAll] = useState(false)
  const { data, loading, error, reload } = useSquadSelectionData(matches.map((p) => p.id))

  if (loading) {
    return (
      <p role="status" className="text-muted-foreground">
        Cargando...
      </p>
    )
  }

  if (error || !data) {
    return (
      <div className="flex flex-col items-start gap-4">
        <p role="alert" className="text-sm text-destructive">
          {error ?? "No se pudo cargar la convocatoria."}
        </p>
        <Button className="cursor-pointer" variant="outline" onClick={reload}>
          Reintentar
        </Button>
      </div>
    )
  }

  const myPlayer = memberId
    ? data.players.find((p) => p.member_id === memberId)
    : undefined
  const shown = showAll ? matches : matches.slice(0, INITIALS)

  return (
    <div className="flex flex-col gap-4">
      {shown.map((match, indice) => {
        const home = teams.get(match.home_id)?.name ?? "Equipo"
        const away = teams.get(match.away_id)?.name ?? "Equipo"
        return (
          <SquadSelectionCard
            key={match.id}
            match={match}
            title={`${home} contra ${away}`}
            homeName={home}
            awayName={away}
            players={data.players}
            availabilities={data.availabilities.filter((d) => d.match_id === match.id)}
            closed={data.closed.includes(match.id)}
            open={data.open.includes(match.id)}
            myPlayer={myPlayer}
            isStaff={isStaff}
            featured={indice === 0}
            onChange={reload}
          />
        )
      })}

      {matches.length > INITIALS && (
        <Button variant="outline" className="self-start cursor-pointer" onClick={() => setShowAll(!showAll)}>
          {showAll ? "Ver menos" : `Ver los ${matches.length - INITIALS} partidos siguientes`}
        </Button>
      )}
    </div>
  )
}

export function SquadSelection() {
  const { league, loading, error, reload } = useLeague()
  const [now] = useState(() => new Date())

  const header = (
    <div>
      <h1 className="text-2xl font-bold md:text-3xl">Convocatorias</h1>
      <p className="text-muted-foreground">Indica si vas a cada partido de La Fiore</p>
    </div>
  )

  if (loading) {
    return (
      <div className="flex flex-col gap-4">
        {header}
        <p role="status" className="text-muted-foreground">
          Cargando...
        </p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex flex-col items-start gap-4">
        {header}
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
        <Button className="cursor-pointer" variant="outline" onClick={() => void reload()}>
          Reintentar
        </Button>
      </div>
    )
  }

  const own = league?.teams.find((e) => e.our_own)
  if (!league || !own) {
    return (
      <div className="flex flex-col gap-4">
        {header}
        <p className="text-muted-foreground">
          Todavía no hay una temporada actual con el equipo configurado.
        </p>
      </div>
    )
  }

  const upcoming = league.matches
    .filter(
      (m) =>
        teamPlay(m, own.id) &&
        m.status === "programado" &&
        m.date !== null &&
        new Date(m.date) >= now,
    )
    .sort((a, b) => (a.date ?? "").localeCompare(b.date ?? ""))
  const teams = new Map(league.teams.map((e) => [e.id, e]))

  return (
    <div className="flex flex-col gap-4 md:gap-6">
      {header}
      {upcoming.length === 0 ? (
        <p className="text-muted-foreground">No quedan partidos por jugar.</p>
      ) : (
        <List matches={upcoming} teams={teams} />
      )}
    </div>
  )
}