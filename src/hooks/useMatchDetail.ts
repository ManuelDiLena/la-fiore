import { useEffect, useState } from "react"
import { getMatchDetail, type MatchDetail } from "@/lib/matchDetail"

export function useMatchDetail(id: string | undefined) {
  const [detail, setDetail] = useState<MatchDetail | null>(null)
  const [loading, setLoading] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [version, setVersion] = useState(0)

  useEffect(() => {
    if (!id) return
    let current = true
    void getMatchDetail(id).then((result) => {
      if (!current) return
      setDetail(result.detail)
      setError(result.error)
      setLoading(id)
    })
    return () => {
      current = false
    }
  }, [id, version])

  return {
    detail: loading === id ? detail : null,
    loading: id !== undefined && loading !== id,
    error: loading === id ? error : null,
    reload: () => setVersion((v) => v + 1),
  }
}