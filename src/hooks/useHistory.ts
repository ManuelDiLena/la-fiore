import { useEffect, useState } from "react"
import { getHistory, type History } from "@/lib/history"

export function useHistory() {
  const [history, setHistory] = useState<History | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let current = true
    void getHistory().then((result) => {
      if (!current) return
      setHistory(result.history)
      setError(result.error)
      setLoading(false)
    })
    return () => {
      current = false
    }
  }, [version])

  return { history, loading, error, reload: () => setVersion((v) => v + 1) }
}