import { useEffect, useState } from "react"
import { getStats, type Stats } from "@/lib/stats"

export function useStats(seasonId?: string) {
  const key = seasonId ?? "actual"
  const [stats, setStats] = useState<Stats | null>(null)
  const [load, setLoad] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let current = true
    void getStats(seasonId).then((result) => {
      if (!current) return
      setStats(result.stats)
      setError(result.error)
      setLoad(key)
    })
    return () => {
      current = false
    }
  }, [seasonId, key, version])

  return {
    stats: load === key ? stats : null,
    loading: load !== key,
    error: load === key ? error : null,
    reload: () => setVersion((v) => v + 1),
  }
}