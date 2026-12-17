import type { PlayerStats } from "@/lib/stats"
import type { Ranking } from "@/lib/ranking"

type Props = {
  title: string
  ranking: Ranking
  rows: { position: number; player: PlayerStats }[]
  empty: string
}

export function PlayerRankings({ title, ranking, rows, empty }: Props) {
  const max = rows[0]?.player[ranking] ?? 1

  return (
    <section aria-label={title} className="rounded-xl border border-border bg-card">
      <h2 className="border-b border-border px-4 py-3 font-semibold">{title}</h2>
      {rows.length === 0 ? (
        <p className="px-4 py-3 text-sm text-muted-foreground">{empty}</p>
      ) : (
        <ol className="flex flex-col gap-3 p-4">
          {rows.map(({ position, player }) => (
            <li key={player.player_id} className="grid grid-cols-[1.5rem_1fr_auto] items-center gap-3">
              <span className="text-sm tabular-nums text-muted-foreground">{position}</span>
              <div className="flex flex-col gap-1">
                <span className="text-sm font-medium">
                  {player.jersey_number ? `${player.jersey_number} · ` : ""}
                  {player.fullname}
                </span>
                <div className="h-1.5 rounded-full bg-muted" aria-hidden="true">
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{ width: `${(player[ranking] / max) * 100}%` }}
                  />
                </div>
              </div>
              <span className="text-lg font-bold tabular-nums">{player[ranking]}</span>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}