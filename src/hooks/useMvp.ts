import { useEffect, useState } from "react"
import { getMvp, type MvpStatus } from "@/lib/mvp"

export function useMvp(matchId: string, memberId: string | undefined) {
  const [status, setStatus] = useState<MvpStatus | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let current = true
    void getMvp(matchId, memberId).then((result) => {
      if (!current) return
      setStatus(result.status)
      setError(result.error)
      setLoading(false)
    })
    return () => {
      current = false
    }
  }, [matchId, memberId, version])

  return { status, loading, error, reload: () => setVersion((v) => v + 1) }
}