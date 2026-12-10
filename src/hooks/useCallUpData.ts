import { useEffect, useState } from "react"
import { loadCallUpData, type CallUpData } from "@/lib/callUps"

export function useCallUpData(matchIds: string[]) {
  const key = matchIds.join(",")
  const [data, setData] = useState<CallUpData | null>(null)
  const [load, setLoad] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let current = true
    void loadCallUpData(key === "" ? [] : key.split(",")).then((result) => {
      if (!current) return
      setData(result.data)
      setError(result.error)
      setLoad(key)
    })
    return () => {
      current = false
    }
  }, [key, version])

  return {
    data: load === key ? data : null,
    loading: load !== key,
    error: load === key ? error : null,
    reload: () => setVersion((v) => v + 1),
  }
}