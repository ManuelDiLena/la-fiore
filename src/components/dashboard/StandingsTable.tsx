import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { TEAM_NAME } from "@/data/mock"
import type { StandingRow } from "@/lib/stats"
import { cn } from "@/lib/utils"

const numberCell = "px-1.5 text-center tabular-nums"

export function StandingsTable({ rows }: { rows: StandingRow[] }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className={numberCell}>#</TableHead>
          <TableHead className="px-1.5">Equipo</TableHead>
          <TableHead className={numberCell}>PJ</TableHead>
          <TableHead className={numberCell}>G</TableHead>
          <TableHead className={numberCell}>E</TableHead>
          <TableHead className={numberCell}>D</TableHead>
          <TableHead className={cn(numberCell, "hidden sm:table-cell")}>GF</TableHead>
          <TableHead className={cn(numberCell, "hidden sm:table-cell")}>GC</TableHead>
          <TableHead className={cn(numberCell, "hidden sm:table-cell")}>DG</TableHead>
          <TableHead className={numberCell}>Pts</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row, index) => (
          <TableRow
            key={row.team}
            className={cn(row.team === TEAM_NAME && "bg-primary/30 font-semibold")}
          >
            <TableCell className={numberCell}>{index + 1}</TableCell>
            <TableCell className="max-w-28 truncate px-1.5 sm:max-w-none">
              {row.team}
            </TableCell>
            <TableCell className={numberCell}>{row.played}</TableCell>
            <TableCell className={numberCell}>{row.won}</TableCell>
            <TableCell className={numberCell}>{row.drawn}</TableCell>
            <TableCell className={numberCell}>{row.lost}</TableCell>
            <TableCell className={cn(numberCell, "hidden sm:table-cell")}>
              {row.goalsFor}
            </TableCell>
            <TableCell className={cn(numberCell, "hidden sm:table-cell")}>
              {row.goalsAgainst}
            </TableCell>
            <TableCell className={cn(numberCell, "hidden sm:table-cell")}>
              {row.goalDifference > 0 && "+"}
              {row.goalDifference}
            </TableCell>
            <TableCell className={cn(numberCell, "font-bold")}>{row.points}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}