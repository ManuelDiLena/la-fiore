import { useEffect, useState } from "react"
import { getSeasons, type SummarySeason } from "@/lib/seasons"

export function useSeasons() {
  const [seasons, setSeasons] = useState<SummarySeason[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let current = true
    void getSeasons().then((result) => {
      if (!current) return
      setSeasons(result.seasons)
      setError(result.error)
      setLoading(false)
    })
    return () => {
      current = false
    }
  }, [version])

  return { seasons, loading, error, reload: () => setVersion((v) => v + 1) }
}