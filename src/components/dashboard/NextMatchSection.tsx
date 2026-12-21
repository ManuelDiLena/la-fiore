import { NextMatchCard } from "@/components/dashboard/NextMatchCard"
import { useSquadSelectionData } from "@/hooks/useSquadSelectionData"
import { buildNextMatch, summarizeAvailability } from "@/lib/dashboard"
import type { Match, Team } from "@/lib/matches"
import { useAuthStore } from "@/stores/auth-store"

type Props = { match: Match; own: Team; teams: Team[] }

// Loads the availability of the next match; if that fails, the card is displayed without it
export function NextMatchSection({ match, own, teams }: Props) {
  const memberId = useAuthStore((state) => state.member?.id)
  const { data } = useSquadSelectionData([match.id])

  const myPlayer = memberId ? data?.players.find((p) => p.member_id === memberId) : undefined
  const availability = data
    ? summarizeAvailability(
        data.players,
        data.availabilities.filter((a) => a.match_id === match.id),
        data.open.includes(match.id),
        data.closed.includes(match.id),
        myPlayer?.id,
      )
    : undefined

  const next = buildNextMatch(match, own, teams, availability)
  return next ? <NextMatchCard match={next} /> : null
}
