import { positions } from "@/config/positions"
import type { Player } from "@/types"

export function SquadPreview({ players }: { players: Player[] }) {
  return (
    <ul className="divide-y divide-border">
      {players.map((player) => (
        <li key={player.id} className="flex items-center gap-3 py-2.5">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground tabular-nums">
            {player.number ?? "–"}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">{player.name}</p>
            <p className="text-xs text-muted-foreground">{positions.find((p) => p.value === player.position)?.name}</p>
          </div>
        </li>
      ))}
    </ul>
  )
}