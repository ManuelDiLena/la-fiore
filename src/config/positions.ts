import type { Database } from "@/types/database"

export type Position = Database["public"]["Enums"]["player_position"]

export const positions: { value: Position; name: string; plural: string }[] = [
  { value: "arquero", name: "Arquero", plural: "Arqueros" },
  { value: "defensa", name: "Defensa", plural: "Defensas" },
  { value: "mediocampista", name: "Mediocampista", plural: "Mediocampistas" },
  { value: "delantero", name: "Delantero", plural: "Delanteros" },
]