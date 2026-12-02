import type { Session } from "@supabase/supabase-js"
import { create } from "zustand"
import { supabase } from "@/lib/supabase"
import type { Database } from "@/types/database"

type MemberRow = Database["public"]["Tables"]["members"]["Row"]
export type Member = Pick<MemberRow, "id" | "email" | "rol" | "active">
export type Role = Member["rol"]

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

async function loadMember(userId: string) {
  const { data, error } = await supabase
    .from("members")
    .select("id, email, rol, active")
    // the admin can see everything: we filter to get only their own
    .eq("user_id", userId)
    .maybeSingle()
  // the session could have changed while we were waiting.
  if (useAuthStore.getState().session?.user.id !== userId) return
  useAuthStore.setState({
    loading: false,
    member: data,
    error: error ? "  No se ha podido verificar tu acceso. Por favor, recarga la página." : null,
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
    // same user (e.g., the token was renewed)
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
    // the query is initiated outside the authentication callback.
    setTimeout(() => void loadMember(session.user.id), 0)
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
  // sign out only in this browser
  return supabase.auth.signOut({ scope: "local" })
}