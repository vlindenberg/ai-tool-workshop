// Session handling: who is signed in, kept in step with Supabase Auth.

import { createContext, useContext, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from './supabase'

type AuthState = { session: Session | null; ready: boolean }

const AuthContext = createContext<AuthState>({ session: null, ready: false })

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({ session: null, ready: false })

  useEffect(() => {
    let live = true
    void supabase.auth.getSession().then(({ data }) => {
      if (live) setState({ session: data.session, ready: true })
    })
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setState({ session, ready: true })
    })
    return () => {
      live = false
      data.subscription.unsubscribe()
    }
  }, [])

  return <AuthContext.Provider value={state}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)

export async function signOut() {
  await supabase.auth.signOut()
}
