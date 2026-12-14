import type { Role } from "@/stores/auth-store"

export const availableRoles: { value: Role; name: string }[] = [
  { value: "jugador", name: "Jugador" },
  { value: "capitan", name: "Capitán" },
  { value: "admin", name: "Admin" },
]