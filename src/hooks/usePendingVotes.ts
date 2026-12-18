import { useEffect, useState } from "react"
import { getPendingVotes, type PendingVotes } from "@/lib/mvp"

export function usePendingVotes(memberId: string | undefined) {
  const [pending, setPending] = useState<PendingVotes[]>([])

  useEffect(() => {
    let current = true
    void getPendingVotes(memberId).then((result) => {
      if (current) setPending(result.pending)
    })
    return () => {
      current = false
    }
  }, [memberId])

  return pending
}