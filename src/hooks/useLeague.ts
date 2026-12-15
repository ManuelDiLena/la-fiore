import { useCallback, useEffect, useState } from "react"
import { getLeague, type League } from "@/lib/matches"

export function useLeague() {
  const [league, setLeague] = useState<League | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const reload = useCallback(async () => {
      setLoading(true)
      const result = await getLeague()
      if (error) {
        setError("No se pudo cargar la liga.")
      } else {
        setLeague(result.league)
        setError(null)
      }
      setLoading(false)
    }, [])
  
    useEffect(() => {
      let active = true
      const load = async () => {
        const result = await getLeague()
        if (!active) return
        if (error) {
          setError("No se pudo cargar la liga.")
        } else {
          setLeague(result.league)
          setError(null)
        }
        setLoading(false)
      }
      void load()
      return () => {
        active = false
      }
    }, [])

  return { league, loading, error, reload }
}