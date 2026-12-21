import { useCallback, useEffect, useState } from "react"
import { getLeague, type League } from "@/lib/matches"

export function useLeague() {
  const [league, setLeague] = useState<League | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let current = true
    void getLeague().then((result) => {
      if (!current) return
      setLeague(result.league)
      setError(result.error)
      setLoading(false)
    })
    return () => {
      current = false
    }
  }, [version])

  const reload = useCallback(() => {
    setLoading(true)
    setVersion((v) => v + 1)
  }, [])

  return { league, loading, error, reload }
}
