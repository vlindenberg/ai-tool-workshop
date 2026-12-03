// Session handling: who is signed in, kept in step with Supabase Auth.

import { usePostHog } from '@posthog/react'
import { createContext, useContext, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from './supabase'

type AuthState = { session: Session | null; ready: boolean }

const AuthContext = createContext<AuthState>({ session: null, ready: false })

export function AuthProvider({ children }: { children: ReactNode }) {
  const posthog = usePostHog()
  const previousUserId = useRef<string | null>(null)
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

  useEffect(() => {
    if (!state.ready) return

    const user = state.session?.user
    if (!user) {
      if (previousUserId.current) {
        posthog.reset()
        previousUserId.current = null
      }
      return
    }

    if (previousUserId.current === user.id) return

    if (previousUserId.current) {
      posthog.reset()
    }

    const name = typeof user.user_metadata.name === 'string' ? user.user_metadata.name : undefined
    posthog.identify(user.id, {
      email: user.email,
      name,
    })
    previousUserId.current = user.id
  }, [posthog, state.ready, state.session])

  return <AuthContext.Provider value={state}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)

export async function signOut() {
  await supabase.auth.signOut()
}
