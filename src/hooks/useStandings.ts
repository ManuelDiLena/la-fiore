import { useEffect, useState } from "react"
import { getStandings, type Standings } from "@/lib/standings"

export function useStandings() {
  const [standings, setStandings] = useState<Standings | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let current = true
    void getStandings().then((result) => {
      if (!current) return
      setStandings(result.standings)
      setError(result.error)
      setLoading(false)
    })
    return () => {
      current = false
    }
  }, [version])

  return { standings, loading, error, reload: () => setVersion((v) => v + 1) }
}