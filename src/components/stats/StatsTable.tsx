import { useState } from "react"
import { Button } from "@/components/ui/button"
import type { PlayerStats } from "@/lib/stats"
import { sortTable, type Criterion } from "@/lib/ranking"

const criteria: { value: Criterion; text: string }[] = [
  { value: "goals", text: "Goles" },
  { value: "assists", text: "Asistencias" },
  { value: "ga", text: "G+A" },
  { value: "mvps", text: "MVP" },
  { value: "matches", text: "Partidos" },
]

export function StatsTable({ players }: { players: PlayerStats[] }) {
  const [criterion, setCriterion] = useState<Criterion>("goals")
  const rows = sortTable(players, criterion)

  return (
    <section aria-label="Todos los jugadores" className="rounded-xl border border-border bg-card">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3">
        <h2 className="font-semibold">Todos los jugadores</h2>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Ordenar por">
          {criteria.map((c) => (
            <Button
              className="cursor-pointer"
              key={c.value}
              size="sm"
              variant={criterion === c.value ? "default" : "outline"}
              aria-pressed={criterion === c.value}
              onClick={() => setCriterion(c.value)}
            >
              {c.text}
            </Button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <caption className="sr-only">Estadísticas de cada jugador en la temporada</caption>
          <thead>
            <tr className="border-b border-border text-xs text-muted-foreground">
              <th scope="col" className="px-4 py-3 text-left font-medium">
                Jugador
              </th>
              <th scope="col" className="px-2 py-3 text-center font-medium" title="Partidos jugados">
                PJ
              </th>
              <th scope="col" className="px-2 py-3 text-center font-medium" title="Goles">
                G
              </th>
              <th scope="col" className="px-2 py-3 text-center font-medium" title="Asistencias">
                A
              </th>
              <th scope="col" className="px-2 py-3 text-center font-medium" title="Goles + asistencias">
                G+A
              </th>
              <th scope="col" className="px-2 py-3 text-center font-medium" title="Veces MVP del partido">
                MVP
              </th>
              <th scope="col" className="px-4 py-3 text-center font-medium" title="Propias puertas">
                PP
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => (
              <tr key={p.player_id} className="border-b border-border last:border-b-0">
                <td className="px-4 py-2.5">
                  {p.jersey_number ? `${p.jersey_number} · ` : ""}
                  {p.fullname}
                  {!p.active && (
                    <span className="ml-2 text-xs text-muted-foreground">(fuera del equipo)</span>
                  )}
                </td>
                <td className="px-2 py-2.5 text-center tabular-nums">{p.matches}</td>
                <td className="px-2 py-2.5 text-center font-semibold tabular-nums">{p.goals}</td>
                <td className="px-2 py-2.5 text-center font-semibold tabular-nums">{p.assists}</td>
                <td className="px-2 py-2.5 text-center tabular-nums">{p.goals + p.assists}</td>
                <td className="px-2 py-2.5 text-center font-semibold tabular-nums">{p.mvps}</td>
                <td className="px-4 py-2.5 text-center tabular-nums text-muted-foreground">
                  {p.own_goals}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="px-4 py-3 text-xs text-muted-foreground">
        PJ: partidos jugados · G: goles · A: asistencias · MVP: veces elegido mejor jugador del partido · PP: propias puertas (no cuentan como gol)
      </p>
    </section>
  )
}