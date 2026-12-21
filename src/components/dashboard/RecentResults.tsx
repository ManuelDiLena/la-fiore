import { TeamShield } from "@/components/shields/TeamShield"
import { formatShortDate } from "@/lib/format"
import { getOutcome, type Outcome } from "@/lib/dashboard"
import { cn } from "@/lib/utils"
import type { MatchResult } from "@/types"

const outcomes: Record<Outcome, { label: string; className: string }> = {
  G: { label: "Victoria", className: "bg-victory" },
  E: { label: "Empate", className: "bg-draw" },
  D: { label: "Derrota", className: "bg-defeat" },
}

export function RecentResults({ results }: { results: MatchResult[] }) {
  return (
    <ul className="divide-y divide-border">
      {results.map((result) => {
        const outcome = getOutcome(result)

        return (
          <li key={result.id} className="flex items-center gap-3 py-2.5">
            <span
              className={cn(
                "flex size-7 shrink-0 items-center justify-center rounded-md text-xs font-bold text-black",
                outcomes[outcome].className,
              )}
              title={outcomes[outcome].label}
            >
              <span aria-hidden="true">{outcome}</span>
              <span className="sr-only">{outcomes[outcome].label}</span>
            </span>
            <TeamShield name={result.rival} className="h-8" decorative />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{result.rival}</p>
              <p className="text-xs text-muted-foreground">
                {formatShortDate(result.date)}
              </p>
            </div>
            <p className="font-bold tabular-nums">
              {result.goalsFor} - {result.goalsAgainst}
            </p>
          </li>
        )
      })}
    </ul>
  )
}