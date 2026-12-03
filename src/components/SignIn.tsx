import { usePostHog } from '@posthog/react'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { supabase } from '../lib/supabase'

type Mode = 'sign-in' | 'sign-up'

/** The cover of the sketchbook: sign in, or make an account. */
export function SignIn() {
  const posthog = usePostHog()
  const [mode, setMode] = useState<Mode>('sign-in')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [sentTo, setSentTo] = useState<string | null>(null)

  const switchMode = (next: Mode) => {
    setMode(next)
    setError(null)
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    const mail = email.trim()
    if (mode === 'sign-up' && !name.trim()) return setError('Add your name: it’s shown on looks you publish.')
    if (!mail) return setError('Add your email address.')
    if (password.length < 8) return setError('Use a password of at least 8 characters.')
    setBusy(true)
    try {
      if (mode === 'sign-in') {
        const { error: err } = await supabase.auth.signInWithPassword({ email: mail, password })
        if (err) setError(err.message === 'Invalid login credentials' ? 'That email and password don’t match an account.' : err.message)
        else posthog.capture('account_signed_in', { authentication_method: 'email_password' })
      } else {
        const { data, error: err } = await supabase.auth.signUp({
          email: mail,
          password,
          options: { data: { name: name.trim() }, emailRedirectTo: window.location.origin },
        })
        if (err) setError(err.message)
        else {
          posthog.capture('account_signed_up', {
            confirmation_required: !data.session,
            authentication_method: 'email_password',
          })
          if (!data.session) setSentTo(mail)
        }
      }
    } catch {
      setError('Couldn’t reach the server. Check your connection and try again.')
    } finally {
      setBusy(false)
    }
  }

  if (sentTo) {
    return (
      <main className="sheet auth">
        <h1 className="chapter-title">Check your email</h1>
        <p className="chapter-sub">
          We sent a link to <strong>{sentTo}</strong>. Open it to confirm your account, and you’ll land back here signed in.
        </p>
        <div className="measure-actions">
          <button
            type="button"
            className="text-btn"
            onClick={() => {
              setSentTo(null)
              switchMode('sign-in')
            }}
          >
            Back to sign in
          </button>
        </div>
      </main>
    )
  }

  const signingUp = mode === 'sign-up'
  return (
    <main className="sheet auth">
      <p className="hand auth-kicker">my wardrobe</p>
      <h1 className="chapter-title">{signingUp ? 'Start your sketchbook' : 'Sign in'}</h1>
      <p className="chapter-sub">
        {signingUp
          ? 'Your clothes and looks stay private to you. Only looks you choose to publish are shown to others.'
          : 'Open your wardrobe, your looks and your folders.'}
      </p>

      <form className="profile-form auth-form" onSubmit={(e) => void submit(e)} noValidate>
        <div className="auth-fields">
          {signingUp && (
            <div className="field">
              <label className="field-label" htmlFor="auth-name">
                Name <span className="field-hint">shown on looks you publish</span>
              </label>
              <div className="field-input">
                <input
                  id="auth-name"
                  value={name}
                  maxLength={40}
                  autoComplete="name"
                  onChange={(e) => setName(e.currentTarget.value)}
                />
              </div>
            </div>
          )}
          <div className="field">
            <label className="field-label" htmlFor="auth-email">
              Email
            </label>
            <div className="field-input">
              <input
                id="auth-email"
                type="email"
                value={email}
                autoComplete="email"
                inputMode="email"
                onChange={(e) => setEmail(e.currentTarget.value)}
              />
            </div>
          </div>
          <div className="field">
            <label className="field-label" htmlFor="auth-password">
              Password {signingUp && <span className="field-hint">at least 8 characters</span>}
            </label>
            <div className="field-input">
              <input
                id="auth-password"
                type="password"
                value={password}
                autoComplete={signingUp ? 'new-password' : 'current-password'}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? 'auth-error' : undefined}
                onChange={(e) => setPassword(e.currentTarget.value)}
              />
            </div>
          </div>
        </div>
        {error && (
          <p id="auth-error" className="alert" role="alert">
            {error}
          </p>
        )}
        <div className="measure-actions">
          <button type="submit" className="btn btn--ink" disabled={busy}>
            {busy ? (signingUp ? 'Creating…' : 'Signing in…') : signingUp ? 'Create account' : 'Sign in'}
          </button>
          <button type="button" className="text-btn" onClick={() => switchMode(signingUp ? 'sign-in' : 'sign-up')}>
            {signingUp ? 'I already have an account' : 'New here? Create an account'}
          </button>
        </div>
      </form>
    </main>
  )
}
