import type { Database } from "@/types/database"

export type PlayerStatus = Database["public"]["Enums"]["player_status"]

export const playerStates: {
  value: PlayerStatus
  name: string
  className: string
}[] = [
  { value: "disponible", name: "Disponible", className: "bg-victory text-black" },
  { value: "lesionado", name: "Lesionado", className: "bg-defeat text-black" },
  { value: "ausente", name: "Ausente", className: "bg-draw text-black" },
  { value: "otro", name: "Otro motivo", className: "bg-lavanda text-black" },
]