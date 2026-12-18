import { useEffect, useState } from "react"
import { getStandings, type Standings } from "@/lib/standings"

export function useStandings(seasonId?: string) {
  const key = seasonId ?? "actual"
  const [standings, setStandings] = useState<Standings | null>(null)
  const [load, setLoad] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let current = true
    void getStandings(seasonId).then((result) => {
      if (!current) return
      setStandings(result.standings)
      setError(result.error)
      setLoad(key)
    })
    return () => {
      current = false
    }
  }, [seasonId, key, version])

  return {
    standings: load === key ? standings : null,
    loading: load !== key,
    error: load === key ? error : null,
    reload: () => setVersion((v) => v + 1),
  }
}