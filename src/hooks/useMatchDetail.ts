import { useEffect, useState } from "react"
import { loadMatchDetail, type MatchDetail } from "@/lib/matchDetail"

export function useMatchDetail(id: string | undefined) {
  const [detail, setDetail] = useState<MatchDetail | null>(null)
  const [load, setLoad] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [version, setVersion] = useState(0)

  useEffect(() => {
    if (!id) return
    let current = true
    void loadMatchDetail(id).then((result) => {
      if (!current) return
      setDetail(result.detail)
      setError(result.error)
      setLoad(id)
    })
    return () => {
      current = false
    }
  }, [id, version])

  return {
    detail: load === id ? detail : null,
    loading: id !== undefined && load !== id,
    error: load === id ? error : null,
    reload: () => setVersion((v) => v + 1),
  }
}