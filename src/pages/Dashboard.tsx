import { CalendarCheck, Target, Trophy, Volleyball } from "lucide-react"
import { NextMatchCard } from "@/components/dashboard/NextMatchCard"
import { RecentResults } from "@/components/dashboard/RecentResults"
import { SectionCard } from "@/components/dashboard/SectionCard"
import { SquadPreview } from "@/components/dashboard/SquadPreview"
import { StandingsTable } from "@/components/dashboard/StandingsTable"
import { StatCard } from "@/components/dashboard/StatCard"
import { TEAM_NAME, nextMatch, players, results, standings } from "@/data/mock"
import { buildStandings, getSummary } from "@/lib/stats"

export function Dashboard() {
  const summary = getSummary(results)
  const table = buildStandings(standings)
  const index = table.findIndex((row) => row.team === TEAM_NAME)
  const lastResults = results.slice(-5).reverse()

  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <div>
        <h1 className="text-2xl font-bold md:text-3xl">Dashboard</h1>
        <p className="text-muted-foreground">
          Resumen de la temporada · Datos de ejemplo
        </p>
      </div>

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
          detail={`${Math.round((summary.won / summary.played) * 100)}% de los partidos`}
          icon={Target}
        />
        <StatCard
          label="Goles"
          value={summary.goalsFor}
          detail={`${summary.goalsAgainst} en contra`}
          icon={Volleyball}
        />
      </div>

      <NextMatchCard match={nextMatch} />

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