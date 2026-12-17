import { useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useMvp } from "@/hooks/useMvp"
import { playerLabel, type BasicPlayer } from "@/lib/matchDetail"
import {
  changeVote,
  mvpTiebreaker,
  removeVote,
  voteForMvp,
} from "@/lib/mvp"
import { useAuthStore } from "@/stores/auth-store"

type Props = {
  matchId: string
  participants: BasicPlayer[]
  isStaff: boolean
}

export function MvpSection({ matchId, participants, isStaff }: Props) {
  const memberId = useAuthStore((state) => state.member?.id)
  const { status, loading, error, reload } = useMvp(matchId, memberId)
  const [taken, setTaken] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [selection, setSelection] = useState<string | null>(null)

  async function execute(action: () => Promise<string | null>) {
    setMessage(null)
    setTaken(true)
    const result = await action()
    setTaken(false)
    if (result) setMessage(result)
    setSelection(null)
    reload()
  }

  const playerName = (id: string) => participants.find((p) => p.id === id)?.fullname ?? "Jugador"

  if (loading) return null
  if (error) {
    return (
      <p role="alert" className="text-sm text-destructive">
        {error}
      </p>
    )
  }
  if (!status) return null

  const { myPlayerId, myVote } = status
  const play = myPlayerId !== null && participants.some((p) => p.id === myPlayerId)
  const candidates = participants.filter((p) => p.id !== myPlayerId)
  const chosen = selection ?? myVote ?? ""

  const results = [...status.results].sort(
    (a, b) => b.votes - a.votes || playerName(a.player_id).localeCompare(playerName(b.player_id), "es"),
  )
  const winner = results.find((r) => r.is_mvp)
  const tied = results.filter((r) => r.pending_tie)

  return (
    <section aria-label="MVP del partido" className="rounded-xl border border-border bg-card">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3">
        <h2 className="font-semibold">MVP del partido</h2>
        <Badge variant="outline">{status.open ? "Votación abierta" : "Votación cerrada"}</Badge>
      </div>

      <div className="flex flex-col gap-3 p-4">
        {status.open ? (
          <>
            <p className="text-sm text-muted-foreground">
              Han votado {status.votes} de {status.voters}. El voto es anónimo y se puede cambiar
              hasta que se cierre la votación, algo que ocurre cuando se abre la convocatoria del
              partido siguiente.
            </p>

            {play ? (
              <div className="flex flex-col gap-2">
                <label htmlFor="voto-mvp" className="text-sm font-medium">
                  {myVote ? "Tu voto" : "Vota al MVP"}
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  <Select value={chosen} onValueChange={setSelection}>
                    <SelectTrigger id="voto-mvp" className="w-64 max-w-full">
                      <SelectValue placeholder="Elige a un compañero" />
                    </SelectTrigger>
                    <SelectContent>
                      {candidates.map((c) => (
                        <SelectItem key={c.id} value={c.id}>
                          {playerLabel(c)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button
                    size="sm"
                    className="cursor-pointer"
                    disabled={taken || chosen === "" || chosen === myVote}
                    onClick={() => void execute(() => voteForMvp(matchId, myPlayerId, chosen))}
                  >
                    {myVote ? "Cambiar voto" : "Votar"}
                  </Button>
                  {myVote && (
                    <Button
                      size="sm"
                      className="cursor-pointer"
                      variant="ghost"
                      disabled={taken}
                      onClick={() => void execute(() => removeVote(matchId, myPlayerId))}
                    >
                      Retirar voto
                    </Button>
                  )}
                </div>
                {myVote && (
                  <p className="text-sm text-muted-foreground">Tu voto está guardado.</p>
                )}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                Solo votan los jugadores que han jugado el partido.
              </p>
            )}

            {isStaff && (
              <div>
                <Button
                  size="sm"
                  className="cursor-pointer"
                  variant="outline"
                  disabled={taken}
                  onClick={() => void execute(() => changeVote(matchId, true))}
                >
                  Cerrar votación ahora
                </Button>
              </div>
            )}
          </>
        ) : (
          <>
            {results.length === 0 && (
              <p className="text-sm text-muted-foreground">No se emitió ningún voto.</p>
            )}

            {winner && (
              <p className="text-lg font-bold">
                MVP: {playerName(winner.player_id)}{" "}
                <span className="text-sm font-normal text-muted-foreground">
                  ({winner.votes} {winner.votes === 1 ? "voto" : "votos"})
                </span>
              </p>
            )}

            {tied.length > 0 && (
              <div className="flex flex-col gap-2">
                <p className="text-sm">
                  Empate a {tied[0].votes} votos entre{" "}
                  {tied.map((r) => playerName(r.player_id)).join(", ")}.{" "}
                  {isStaff
                    ? "Elige al MVP:"
                    : "El capitán decidirá quién se lleva el MVP."}
                </p>
                {isStaff && (
                  <div className="flex flex-wrap gap-2">
                    {tied.map((r) => (
                      <Button
                        key={r.player_id}
                        size="sm"
                        className="cursor-pointer"
                        variant="outline"
                        disabled={taken}
                        onClick={() =>
                          void execute(() => mvpTiebreaker(matchId, r.player_id))
                        }
                      >
                        {playerName(r.player_id)}
                      </Button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {results.length > 0 && (
              <ul className="divide-y divide-border rounded-lg border border-border text-sm">
                {results.map((r) => (
                  <li key={r.player_id} className="flex items-center justify-between px-3 py-2">
                    <span className={r.is_mvp ? "font-semibold" : undefined}>
                      {playerName(r.player_id)}
                    </span>
                    <span className="tabular-nums">
                      {r.votes} {r.votes === 1 ? "voto" : "votos"}
                    </span>
                  </li>
                ))}
              </ul>
            )}

            {isStaff && status.closedByHand && (
              <div>
                <Button
                  size="sm"
                  className="cursor-pointer"
                  variant="outline"
                  disabled={taken}
                  onClick={() => void execute(() => changeVote(matchId, false))}
                >
                  Reabrir votación
                </Button>
              </div>
            )}
          </>
        )}

        {message && (
          <p role="alert" className="text-sm text-destructive">
            {message}
          </p>
        )}
      </div>
    </section>
  )
}