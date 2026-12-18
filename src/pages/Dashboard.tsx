import { useState } from "react"
import { CalendarCheck, Target, Trophy, Volleyball } from "lucide-react"
import { NextMatchCard } from "@/components/dashboard/NextMatchCard"
import { MvpReminder } from "@/components/dashboard/MvpReminder"
import { RecentResults } from "@/components/dashboard/RecentResults"
import { SectionCard } from "@/components/dashboard/SectionCard"
import { SquadPreview } from "@/components/dashboard/SquadPreview"
import { StandingsTable } from "@/components/dashboard/StandingsTable"
import { StatCard } from "@/components/dashboard/StatCard"
import { TEAM_NAME, players, results, standings } from "@/data/mock"
import { buildStandings, getSummary } from "@/lib/stats"
import { useLeague } from "@/hooks/useLeague"
import { nextMatch } from "@/lib/matches"
import type { NextMatch } from "@/types"

export function Dashboard() {
  const summary = getSummary(results)
  const table = buildStandings(standings)
  const index = table.findIndex((row) => row.team === TEAM_NAME)
  const lastResults = results.slice(-5).reverse()

  const { league, loading } = useLeague()
  const [now] = useState(() => new Date())
  const own = league?.teams.find((t) => t.our_own)
  const next = league && own ? nextMatch(league.matches, own.id, now) : undefined

  let isNext: NextMatch | null = null
  if (league && own && next?.date) {
    const rivalId = next.home_id === own.id ? next.away_id : next.home_id
    isNext = {
      rival: league.teams.find((t) => t.id === rivalId)?.name ?? "Rival",
      date: next.date,
      venue: next.pitch ? `Campo ${next.pitch}` : "Campo por confirmar",
      round: next.round,
      isHome: next.home_id === own.id,
    }
  }

  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <div>
        <h1 className="text-2xl font-bold md:text-3xl">Dashboard</h1>
        <p className="text-muted-foreground">
          Resumen de la temporada · Datos de ejemplo
        </p>
      </div>

      <MvpReminder />

      <div className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
        <StatCard
          label="Posición"
          value={`${index + 1}º`}
          detail={`${table[index].points} puntos`}
          icon={Trophy}
        />
        <StatCard
          label="Partidos"
          value={summary.played}
          detail={`${summary.drawn} E · ${summary.lost} D`}
          icon={CalendarCheck}
        />
        <StatCard
          label="Victorias"
          value={summary.won}
          detail={`${Math.round((summary.won / summary.played) * 100)}% de los matches`}
          icon={Target}
        />
        <StatCard
          label="Goles"
          value={summary.goalsFor}
          detail={`${summary.goalsAgainst} en contra`}
          icon={Volleyball}
        />
      </div>

      {isNext ? (
        <NextMatchCard match={isNext} />
      ) : (
        <section className="rounded-2xl border border-lavanda/30 bg-card p-6 text-center text-muted-foreground">
          {loading
            ? "Cargando el próximo partido..."
            : "No hay próximos partidos programados."}
        </section>
      )}

      <div className="grid gap-4 md:gap-6 lg:grid-cols-2">
        <SectionCard title="Últimos resultados" to="/partidos" linkLabel="Ver todos">
          <RecentResults results={lastResults} />
        </SectionCard>

        <SectionCard title="Plantilla" to="/plantilla" linkLabel="Ver completa">
          <SquadPreview players={players} />
        </SectionCard>

        <SectionCard
          title="Clasificación"
          to="/clasificacion"
          linkLabel="Ver tabla"
          className="lg:col-span-2"
        >
          <StandingsTable rows={table} />
        </SectionCard>
      </div>
    </div>
  )
}