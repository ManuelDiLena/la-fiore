import {
  ArrowLeft,
  CalendarCheck,
  Handshake,
  Pencil,
  Star,
  Target,
} from "lucide-react"
import { useState } from "react"
import { Link, useParams } from "react-router"
import { StatCard } from "@/components/dashboard/StatCard"
import { NicknameModal } from "@/components/squad/NicknameModal"
import { PlayerModal } from "@/components/squad/PlayerModal"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { playerStates } from "@/config/states"
import { positions } from "@/config/positions"
import { usePlayers } from "@/hooks/usePlayers"
import { useAuthStore } from "@/stores/auth-store"

function BackToSquad() {
  return (
    <Link
      to="/plantilla"
      className="inline-flex items-center gap-1 text-sm text-lavanda hover:underline"
    >
      <ArrowLeft className="size-4" aria-hidden="true" />
      Plantilla
    </Link>
  )
}

export function PlayerProfile() {
  const { id } = useParams()
  const { players, loading, error, reload } = usePlayers()
  const myId = useAuthStore((state) => state.member?.id)
  const role = useAuthStore((state) => state.member?.role)
  const [editing, setEditing] = useState<"completo" | "apodo" | null>(null)

  const player = players.find((p) => p.id === id)
  const isStaff = role === "admin" || role === "capitan"
  const itsMine = player !== undefined && player.member_id !== null && player.member_id === myId

  if (loading) {
    return (
      <div className="flex flex-col gap-4">
        <BackToSquad />
        <p role="status" className="text-muted-foreground">
          Cargando...
        </p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex flex-col items-start gap-4">
        <BackToSquad />
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
        <Button className="cursor-pointer" variant="outline" onClick={() => void reload()}>
          Reintentar
        </Button>
      </div>
    )
  }

  if (!player) {
    return (
      <div className="flex flex-col items-start gap-4">
        <BackToSquad />
        <h1 className="text-xl font-semibold">Jugador no encontrado</h1>
        <p className="text-muted-foreground">
          Puede que el enlace sea incorrecto o que la ficha ya no exista.
        </p>
      </div>
    )
  }

  const position = positions.find((p) => p.value === player.position)
  const status = playerStates.find((e) => e.value === player.status)
  const showStatus = player.active && player.status !== "disponible"

  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <BackToSquad />

      <section
        aria-labelledby="perfil-nombre"
        className="rounded-2xl border border-lavanda/30 bg-linear-to-br from-primary via-fiore to-card p-5 text-white md:p-8"
      >
        <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:text-left">
          <span
            className="flex size-24 shrink-0 items-center justify-center rounded-full border border-lavanda/40 bg-white/10 text-5xl font-black tabular-nums md:size-32 md:text-6xl"
            aria-label={player.jersey_number ? `Dorsal ${player.jersey_number}` : "Sin dorsal"}
          >
            {player.jersey_number ?? "–"}
          </span>

          <div className="min-w-0 flex-1">
            <h1 id="perfil-nombre" className="text-2xl font-bold text-balance md:text-3xl">
              {player.fullname}
            </h1>
            {player.nickname && (
              <p className="mt-1 text-lg text-lavanda">“{player.nickname}”</p>
            )}
            <div className="mt-3 flex flex-wrap justify-center gap-2 sm:justify-start">
              <Badge variant="secondary">{position?.name}</Badge>
              {showStatus && (
                <Badge className={status?.className}>{status?.name}</Badge>
              )}
              {itsMine && <Badge variant="outline" className="text-white">Tú</Badge>}
              {!player.active && (
                <Badge variant="outline" className="text-white">
                  Fuera del equipo
                </Badge>
              )}
            </div>
            {showStatus && player.reason_status && (
              <p className="mt-3 text-sm text-white/80">{player.reason_status}</p>
            )}
          </div>

          {(isStaff || itsMine) && (
            <Button
              className="cursor-pointer"
              variant="secondary"
              onClick={() => setEditing(isStaff ? "completo" : "apodo")}
            >
              <Pencil aria-hidden="true" />
              {isStaff ? "Editar jugador" : "Editar mi apodo"}
            </Button>
          )}
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">Estadísticas de la temporada</h2>
        <div className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
          <StatCard label="Partidos" value="–" detail="Sin datos todavía" icon={CalendarCheck} />
          <StatCard label="Goles" value="–" detail="Sin datos todavía" icon={Target} />
          <StatCard label="Asistencias" value="–" detail="Sin datos todavía" icon={Handshake} />
          <StatCard label="MVP" value="–" detail="Sin datos todavía" icon={Star} />
        </div>
        <p className="text-sm text-muted-foreground">
          Se rellenarán cuando se registren los partidos del equipo.
        </p>
      </section>

      {editing === "completo" && (
        <PlayerModal
          player={player}
          players={players}
          onClose={() => setEditing(null)}
          onSave={() => {
            setEditing(null)
            void reload()
          }}
        />
      )}

      {editing === "apodo" && (
        <NicknameModal
          player={player}
          onClose={() => setEditing(null)}
          onSave={() => {
            setEditing(null)
            void reload()
          }}
        />
      )}
    </div>
  )
}