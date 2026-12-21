import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { TeamShield } from "@/components/shields/TeamShield"
import type { SortRow } from "@/lib/sortStandings"
import { cn } from "@/lib/utils"

const numberCell = "px-1.5 text-center tabular-nums"

export function StandingsTable({ rows }: { rows: SortRow[] }) {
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
        {rows.map((row) => (
          <TableRow
            key={row.team_id}
            className={cn(row.our_own && "bg-primary/30 font-semibold")}
          >
            <TableCell className={numberCell}>{row.position}</TableCell>
            <TableCell className="max-w-36 truncate px-1.5 sm:max-w-none" title={row.name}>
              <span className="flex min-w-0 items-center gap-2">
                <TeamShield name={row.name} className="h-5" decorative />
                <span className="truncate">{row.name}</span>
              </span>
            </TableCell>
            <TableCell className={numberCell}>{row.pj}</TableCell>
            <TableCell className={numberCell}>{row.g}</TableCell>
            <TableCell className={numberCell}>{row.e}</TableCell>
            <TableCell className={numberCell}>{row.d}</TableCell>
            <TableCell className={cn(numberCell, "hidden sm:table-cell")}>
              {row.gf}
            </TableCell>
            <TableCell className={cn(numberCell, "hidden sm:table-cell")}>
              {row.gc}
            </TableCell>
            <TableCell className={cn(numberCell, "hidden sm:table-cell")}>
              {row.dg > 0 && "+"}
              {row.dg}
            </TableCell>
            <TableCell className={cn(numberCell, "font-bold")}>{row.pts}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}