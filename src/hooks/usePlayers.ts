import { useCallback, useEffect, useState } from "react"
import { listPlayers, type Player } from "@/lib/players"

export function usePlayers() {
  const [players, setPlayers] = useState<Player[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const reload = useCallback(async () => {
    const { data, error } = await listPlayers()
    if (error) {
      setError("No se pudo cargar la plantilla.")
    } else {
      setPlayers(data)
      setError(null)
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    void reload()
  }, [reload])

  return { players, loading, error, reload }
}