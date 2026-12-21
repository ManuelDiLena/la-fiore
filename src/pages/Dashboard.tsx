import { useState, type ReactNode } from "react"
import { CalendarCheck, Target, Trophy, Volleyball } from "lucide-react"
import { MvpReminder } from "@/components/dashboard/MvpReminder"
import { NextMatchSection } from "@/components/dashboard/NextMatchSection"
import { RecentResults } from "@/components/dashboard/RecentResults"
import { SectionCard } from "@/components/dashboard/SectionCard"
import { SquadPreview } from "@/components/dashboard/SquadPreview"
import { StandingsTable } from "@/components/dashboard/StandingsTable"
import { StatCard } from "@/components/dashboard/StatCard"
import { useLeague } from "@/hooks/useLeague"
import { usePlayers } from "@/hooks/usePlayers"
import { useStandings } from "@/hooks/useStandings"
import { latestResults, squadPreview, winPercentage } from "@/lib/dashboard"
import { nextMatch } from "@/lib/matches"
import { cn } from "@/lib/utils"

const SQUAD_SHOWN = 8

function Message({ children, alert = false }: { children: ReactNode; alert?: boolean }) {
  return (
    <p
      role={alert ? "alert" : "status"}
      className={cn("py-2 text-sm", alert ? "text-destructive" : "text-muted-foreground")}
    >
      {children}
    </p>
  )
}

export function Dashboard() {
  const league = useLeague()
  const table = useStandings()
  const squad = usePlayers()
  const [now] = useState(() => new Date())

  const own = league.league?.teams.find((t) => t.our_own)
  const ownRow = table.standings?.rows.find((r) => r.our_own)
  const next = league.league && own ? nextMatch(league.league.matches, own.id, now) : undefined
  const results =
    league.league && own
      ? latestResults(league.league.matches, league.league.teams, own.id)
      : []
  const players = squadPreview(squad.players)

  // Without matches played, a position or a percentage would mean nothing
  const played = ownRow?.pj ?? 0
  const percentage = ownRow ? winPercentage(ownRow.g, played) : null
  const dash = "–"

  const noSeason = !league.loading && !league.error && !league.league
  const seasonName = league.league?.season.name ?? table.standings?.season.name

  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <div>
        <h1 className="text-2xl font-bold md:text-3xl">Dashboard</h1>
        <p className="text-muted-foreground">
          {seasonName ? `Resumen de la temporada · ${seasonName}` : "Resumen de la temporada"}
        </p>
      </div>

      <MvpReminder />

      <div className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
        <StatCard
          label="Posición"
          value={ownRow && played > 0 ? `${ownRow.position}º` : dash}
          detail={ownRow ? `${ownRow.pts} puntos` : "Sin clasificación"}
          icon={Trophy}
        />
        <StatCard
          label="Partidos"
          value={ownRow ? played : dash}
          detail={ownRow ? `${ownRow.e} E · ${ownRow.d} D` : "Sin datos"}
          icon={CalendarCheck}
        />
        <StatCard
          label="Victorias"
          value={ownRow ? ownRow.g : dash}
          detail={
            percentage === null ? "Aún sin partidos jugados" : `${percentage}% de los partidos`
          }
          icon={Target}
        />
        <StatCard
          label="Goles"
          value={ownRow ? ownRow.gf : dash}
          detail={ownRow ? `${ownRow.gc} en contra` : "Sin datos"}
          icon={Volleyball}
        />
      </div>

      {league.league && own && next ? (
        <NextMatchSection match={next} own={own} teams={league.league.teams} />
      ) : (
        <section className="rounded-2xl border border-lavanda/30 bg-card p-6 text-center text-muted-foreground">
          {league.loading
            ? "Cargando el próximo partido..."
            : league.error
              ? league.error
              : noSeason
                ? "Todavía no hay una temporada actual configurada."
                : "No hay próximos partidos programados."}
        </section>
      )}

      <div className="grid gap-4 md:gap-6 lg:grid-cols-2">
        <SectionCard title="Últimos resultados" to="/partidos" linkLabel="Ver todos">
          {league.loading ? (
            <Message>Cargando...</Message>
          ) : league.error ? (
            <Message alert>{league.error}</Message>
          ) : results.length === 0 ? (
            <Message>Todavía no se ha jugado ningún partido.</Message>
          ) : (
            <RecentResults results={results} />
          )}
        </SectionCard>

        <SectionCard
          title="Plantilla"
          to="/plantilla"
          linkLabel={players.length > SQUAD_SHOWN ? `Ver completa (${players.length})` : "Ver completa"}
        >
          {squad.loading ? (
            <Message>Cargando...</Message>
          ) : squad.error ? (
            <Message alert>{squad.error}</Message>
          ) : players.length === 0 ? (
            <Message>Todavía no hay jugadores en la plantilla.</Message>
          ) : (
            <SquadPreview players={players.slice(0, SQUAD_SHOWN)} />
          )}
        </SectionCard>

        <SectionCard
          title="Clasificación"
          to="/clasificacion"
          linkLabel="Ver tabla"
          className="lg:col-span-2"
        >
          {table.loading ? (
            <Message>Cargando...</Message>
          ) : table.error ? (
            <Message alert>{table.error}</Message>
          ) : !table.standings || table.standings.rows.length === 0 ? (
            <Message>Todavía no hay equipos en la clasificación.</Message>
          ) : (
            <StandingsTable rows={table.standings.rows} />
          )}
        </SectionCard>
      </div>
    </div>
  )
}
