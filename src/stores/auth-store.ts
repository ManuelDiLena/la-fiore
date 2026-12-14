import type { Session } from "@supabase/supabase-js"
import { create } from "zustand"
import { supabase } from "@/lib/supabase"
import type { Database } from "@/types/database"

type MemberRow = Database["public"]["Tables"]["members"]["Row"]
export type Member = Pick<MemberRow, "id" | "email" | "role" | "active">
export type Role = Member["role"]

type AuthState = {
  loading: boolean
  session: Session | null
  member: Member | null
  error: string | null
}

export const useAuthStore = create<AuthState>()(() => ({
  loading: true,
  session: null,
  member: null,
  error: null,
}))

async function getMember(userId: string) {
  const { data, error } = await supabase
    .from("members")
    .select("id, email, role, active")
    .eq("user_id", userId)
    .maybeSingle()
  // the session may have changed whilst we were waiting
  if (useAuthStore.getState().session?.user.id !== userId) return
  useAuthStore.setState({
    loading: false,
    member: data,
    error: error ? "No se pudo comprobar tu acceso. Recarga la página." : null,
  })
}

export function startAuth() {
  const { data } = supabase.auth.onAuthStateChange((_event, session) => {
    const previousUser = useAuthStore.getState().session?.user.id
    if (!session) {
      useAuthStore.setState({
        loading: false,
        session: null,
        member: null,
        error: null,
      })
      return
    }
    // same user (e.g. the token was renewed)
    if (session.user.id === previousUser) {
      useAuthStore.setState({ session })
      return
    }
    useAuthStore.setState({
      loading: true,
      session,
      member: null,
      error: null,
    })
    // the query is executed outside the authentication callback
    setTimeout(() => void getMember(session.user.id), 0)
  })
  return () => data.subscription.unsubscribe()
}

export async function signInWithGoogle() {
  return supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${window.location.origin}/login`,
      queryParams: { prompt: "select_account" },
    },
  })
}

export async function logOut() {
  return supabase.auth.signOut({ scope: "local" })
}