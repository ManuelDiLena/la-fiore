import { useEffect, useState } from "react"
import { getStats, type Stats } from "@/lib/stats"

export function useStats() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let current = true
    void getStats().then((result) => {
      if (!current) return
      setStats(result.stats)
      setError(result.error)
      setLoading(false)
    })
    return () => {
      current = false
    }
  }, [version])

  return { stats, loading, error, reload: () => setVersion((v) => v + 1) }
}