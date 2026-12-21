import type { Tiebreaker, SortRow } from "@/lib/sortStandings"
import { TeamShield } from "@/components/shields/TeamShield"
import { cn } from "@/lib/utils"

const notes: Record<Tiebreaker, string> = {
  directo: "Desempate por enfrentamiento directo",
  dg: "Desempate por diferencia de goles",
  gf: "Desempate por goles a favor",
  igualdad: "Igualdad total: por orden alfabético",
}

function sign(value: number) {
  return value > 0 ? `+${value}` : String(value)
}

export function StandingsTable({ rows }: { rows: SortRow[] }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-card">
      <table className="w-full text-sm">
        <caption className="sr-only">Clasificación de la liga</caption>
        <thead>
          <tr className="border-b border-border text-xs text-muted-foreground">
            <th scope="col" className="w-10 px-3 py-3 text-left font-medium">
              #
            </th>
            <th scope="col" className="px-2 py-3 text-left font-medium">
              Equipo
            </th>
            <th scope="col" className="px-2 py-3 text-center font-medium">
              PJ
            </th>
            <th scope="col" className="hidden px-2 py-3 text-center font-medium sm:table-cell">
              G
            </th>
            <th scope="col" className="hidden px-2 py-3 text-center font-medium sm:table-cell">
              E
            </th>
            <th scope="col" className="hidden px-2 py-3 text-center font-medium sm:table-cell">
              P
            </th>
            <th scope="col" className="hidden px-2 py-3 text-center font-medium sm:table-cell">
              GF
            </th>
            <th scope="col" className="hidden px-2 py-3 text-center font-medium sm:table-cell">
              GC
            </th>
            <th scope="col" className="px-2 py-3 text-center font-medium">
              DG
            </th>
            <th scope="col" className="px-3 py-3 text-center font-medium">
              Pts
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr
              key={row.team_id}
              className={cn(
                "border-b border-border last:border-b-0",
                row.our_own && "bg-primary/15",
              )}
            >
              <td className="px-3 py-2.5 tabular-nums text-muted-foreground">{row.position}</td>
              <td className="px-2 py-2.5">
                <span className="flex items-center gap-2">
                  <TeamShield name={row.name} className="h-6" decorative />
                  <span className={cn(row.our_own && "font-bold")}>{row.name}</span>
                </span>
                {row.tiebreaker && row.pj > 0 && (
                  <span className="block pl-[calc(1.3rem+0.5rem)] text-xs text-muted-foreground">
                    {notes[row.tiebreaker]}
                  </span>
                )}
              </td>
              <td className="px-2 py-2.5 text-center tabular-nums">{row.pj}</td>
              <td className="hidden px-2 py-2.5 text-center tabular-nums sm:table-cell">
                {row.g}
              </td>
              <td className="hidden px-2 py-2.5 text-center tabular-nums sm:table-cell">
                {row.e}
              </td>
              <td className="hidden px-2 py-2.5 text-center tabular-nums sm:table-cell">
                {row.d}
              </td>
              <td className="hidden px-2 py-2.5 text-center tabular-nums sm:table-cell">
                {row.gf}
              </td>
              <td className="hidden px-2 py-2.5 text-center tabular-nums sm:table-cell">
                {row.gc}
              </td>
              <td className="px-2 py-2.5 text-center tabular-nums">{sign(row.dg)}</td>
              <td className="px-3 py-2.5 text-center font-bold tabular-nums">{row.pts}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}