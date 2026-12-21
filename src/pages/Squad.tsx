import { Link } from "react-router"
import { Pencil, UserPlus } from "lucide-react"
import { useState } from "react"
import { NicknameModal } from "@/components/squad/NicknameModal"
import { PlayerModal } from "@/components/squad/PlayerModal"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { playerStates } from "@/config/states"
import { positions, type Position } from "@/config/positions"
import { usePlayers } from "@/hooks/usePlayers"
import type { Player } from "@/lib/players"
import { cn } from "@/lib/utils"
import { useAuthStore } from "@/stores/auth-store"

type Filter = Position | "todas"

type CardProps = {
  player: Player
  itsMe: boolean
  displayWithoutLinking?: boolean
  onEdit?: () => void
  editLabel?: string
}

function PlayerCard({
  player,
  itsMe,
  displayWithoutLinking,
  onEdit,
  editLabel,
}: CardProps) {
  const position = positions.find((p) => p.value === player.position)
  const status = playerStates.find((s) => s.value === player.status)
  const showStatus = player.active && player.status !== "disponible"

  return (
    <Card className={cn("relative", !player.active && "opacity-75")}>
      <CardContent className="flex items-center gap-4">
        <span
          className="flex size-14 shrink-0 items-center justify-center rounded-full bg-primary text-xl font-bold text-primary-foreground tabular-nums"
          aria-label={player.jersey_number ? `Dorsal ${player.jersey_number}` : "Sin dorsal"}
        >
          {player.jersey_number ?? "–"}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold">
            <Link
              to={`/plantilla/${player.id}`}
              className="hover:underline after:absolute after:inset-0"
            >
              {player.fullname}
            </Link>
          </p>
          {player.nickname && (
            <p className="truncate text-sm text-lavanda">“{player.nickname}”</p>
          )}
          <div className="mt-1 flex flex-wrap gap-2">
            <Badge variant="secondary">{position?.name}</Badge>
            {showStatus && (
              <Badge className={status?.className}>{status?.name}</Badge>
            )}
            {itsMe && <Badge variant="outline">Tú</Badge>}
            {!player.active && <Badge variant="outline">Fuera del equipo</Badge>}
            {displayWithoutLinking && player.active && player.member_id === null && (
              <Badge variant="outline">Sin vincular</Badge>
            )}
          </div>
          {showStatus && player.reason_status && (
            <p className="mt-2 text-xs text-muted-foreground">
              {player.reason_status}
            </p>
          )}
        </div>
        {onEdit && (
          <Button
            variant="ghost"
            size="icon"
            className="relative z-10 cursor-pointer"
            aria-label={editLabel}
            onClick={onEdit}
          >
            <Pencil aria-hidden="true" />
          </Button>
        )}
      </CardContent>
    </Card>
  )
}

export function Squad() {
  const { players, loading, error, reload } = usePlayers()
  const myId = useAuthStore((state) => state.member?.id)
  const role = useAuthStore((state) => state.member?.role)
  const [filter, setFilter] = useState<Filter>("todas")
  const [editing, setEditing] = useState<Player | null | undefined>(undefined)
  const [editingNickname, setEditingNickname] = useState<Player | undefined>(undefined)

  const isAdmin = role === "admin"
  const isStaff = isAdmin || role === "capitan"
  const activePlayers = players.filter((p) => p.active)
  const departurePlayers = players.filter((p) => !p.active)
  const notAvailablePlayers = activePlayers.filter((p) => p.status !== "disponible").length
  const visiblePlayers = activePlayers.filter((p) => filter === "todas" || p.position === filter)

  const filters: { value: Filter; name: string }[] = [
    { value: "todas", name: "Todos" },
    ...positions.map((p) => ({ value: p.value, name: p.plural })),
  ]

  const itsMine = (player: Player) => player.member_id !== null && player.member_id === myId

  // Staff: Edit any profile. Player: Only your own nickname
  const editAction = (player: Player) => {
    if (isStaff) {
      return {
        onEdit: () => setEditing(player),
        editLabel: `Editar a ${player.fullname}`,
      }
    }
    if (itsMine(player)) {
      return {
        onEdit: () => setEditingNickname(player),
        editLabel: "Editar mi apodo",
      }
    }
    return {}
  }

  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold md:text-3xl">Plantilla</h1>
          <p className="text-muted-foreground">
            Jugadores, dorsales y posiciones
            {!loading && !error && ` · ${activePlayers.length} en activo`}
            {!loading && !error && notAvailablePlayers > 0 && ` · ${notAvailablePlayers} no disponibles`}
          </p>
        </div>
        {isStaff && (
          <Button className="cursor-pointer" onClick={() => setEditing(null)}>
            <UserPlus aria-hidden="true" />
            Añadir jugador
          </Button>
        )}
      </div>

      {loading && (
        <p role="status" className="text-muted-foreground">
          Cargando...
        </p>
      )}

      {error && (
        <div role="alert" className="flex flex-col items-start gap-3">
          <p className="text-sm text-destructive">{error}</p>
          <Button className="cursor-pointer" variant="outline" onClick={() => void reload()}>
            Reintentar
          </Button>
        </div>
      )}

      {!loading && !error && (
        <>
          {activePlayers.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center text-muted-foreground">
                {isStaff
                  ? "Todavía no hay jugadores en la plantilla."
                  : "El equipo aún no ha cargado la plantilla."}
              </CardContent>
            </Card>
          ) : (
            <>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar por posición">
                {filters.map((f) => (
                  <Button
                    className="cursor-pointer"
                    key={f.value}
                    size="sm"
                    variant={filter === f.value ? "default" : "outline"}
                    aria-pressed={filter === f.value}
                    onClick={() => setFilter(f.value)}
                  >
                    {f.name}
                  </Button>
                ))}
              </div>

              {visiblePlayers.length === 0 ? (
                <p className="text-muted-foreground">No hay jugadores en esta posición.</p>
              ) : (
                <ul className="grid gap-3 md:grid-cols-2 md:gap-4 xl:grid-cols-3">
                  {visiblePlayers.map((player) => (
                    <li key={player.id}>
                      <PlayerCard
                        player={player}
                        itsMe={itsMine(player)}
                        displayWithoutLinking={isAdmin}
                        {...editAction(player)}
                      />
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}

          {departurePlayers.length > 0 && (
            <section className="flex flex-col gap-3">
              <h2 className="text-lg font-semibold">Fuera del equipo ({departurePlayers.length})</h2>
              <ul className="grid gap-3 md:grid-cols-2 md:gap-4 xl:grid-cols-3">
                {departurePlayers.map((player) => (
                  <li key={player.id}>
                    <PlayerCard
                      player={player}
                      itsMe={itsMine(player)}
                      {...editAction(player)}
                    />
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}

      {editing !== undefined && (
        <PlayerModal
          player={editing}
          players={players}
          onClose={() => setEditing(undefined)}
          onSave={() => {
            setEditing(undefined)
            void reload()
          }}
        />
      )}

      {editingNickname && (
        <NicknameModal
          player={editingNickname}
          onClose={() => setEditingNickname(undefined)}
          onSave={() => {
            setEditingNickname(undefined)
            void reload()
          }}
        />
      )}
    </div>
  )
}