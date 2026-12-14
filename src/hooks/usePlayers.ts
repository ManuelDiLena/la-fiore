import { useCallback, useEffect, useState } from "react"
import { getPlayers, type Player } from "@/lib/players"

export function usePlayers() {
  const [players, setPlayers] = useState<Player[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const reload = useCallback(async () => {
    setLoading(true)
    const { data, error } = await getPlayers()
    if (error) {
      setError("No se pudo cargar la plantilla.")
    } else {
      setPlayers(data)
      setError(null)
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    let active = true
    const load = async () => {
      const { data, error } = await getPlayers()
      if (!active) return
      if (error) {
        setError("No se pudo cargar la plantilla.")
      } else {
        setPlayers(data)
        setError(null)
      }
      setLoading(false)
    }
    void load()
    return () => {
      active = false
    }
  }, [])

  return { players, loading, error, reload }
}