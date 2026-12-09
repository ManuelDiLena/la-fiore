import { useCallback, useEffect, useState } from "react"
import { loadLeague, type League } from "@/lib/matches"

export function useLeague() {
  const [league, setLeague] = useState<League | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const reload = useCallback(async () => {
    const result = await loadLeague()
    setLeague(result.league)
    setError(result.error)
    setLoading(false)
  }, [])

  useEffect(() => {
    void reload()
  }, [reload])

  return { league, loading, error, reload }
}