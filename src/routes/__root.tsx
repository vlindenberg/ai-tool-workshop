import { HeadContent, Link, Scripts, createRootRoute } from '@tanstack/react-router'
import { PostHogProvider } from '@posthog/react'
import { Fragment } from 'react'
import { SignIn } from '../components/SignIn'
import { SiteNav } from '../components/SiteNav'
import { AuthProvider, useAuth } from '../lib/auth'

import appCss from '../styles.css?url'

const rawPostHogToken = import.meta.env.VITE_PUBLIC_POSTHOG_PROJECT_TOKEN
const posthogToken =
  typeof rawPostHogToken === 'string' && rawPostHogToken.trim()
    ? rawPostHogToken.trim()
    : undefined
const rawPostHogHost = import.meta.env.VITE_PUBLIC_POSTHOG_HOST
const posthogHost =
  typeof rawPostHogHost === 'string' && rawPostHogHost.trim()
    ? rawPostHogHost.trim()
    : undefined

if (typeof window !== 'undefined' && import.meta.env.DEV) {
  if (!posthogToken) {
    console.error(
      'VITE_PUBLIC_POSTHOG_PROJECT_TOKEN variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once VITE_PUBLIC_POSTHOG_PROJECT_TOKEN is configured',
    )
  }
  if (!posthogHost) {
    console.error(
      'VITE_PUBLIC_POSTHOG_HOST variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once VITE_PUBLIC_POSTHOG_HOST is configured',
    )
  }
}

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { name: 'theme-color', content: '#fdfdfb' },
      { title: 'My wardrobe' },
    ],
    links: [
      { rel: 'preload', href: '/fonts/hanken-grotesk-latin.woff2', as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' },
      { rel: 'preload', href: '/fonts/nanum-pen-script-400-latin.woff2', as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' },
      { rel: 'stylesheet', href: appCss },
    ],
  }),
  shellComponent: RootDocument,
  notFoundComponent: NotFound,
})

function NotFound() {
  return (
    <main className="sheet">
      <header className="bar">
        <SiteNav />
      </header>
      <div className="empty-note">
        <p className="hand empty-note-title">This page isn't in the sketchbook</p>
        <p>The link may be old, or the look was deleted.</p>
        <Link to="/" className="text-btn">
          Back to your wardrobe
        </Link>
      </div>
    </main>
  )
}

function RootDocument({ children }: { children: React.ReactNode }) {
  const app = (
    <AuthProvider>
      <AuthGate>{children}</AuthGate>
    </AuthProvider>
  )

  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {posthogToken && posthogHost ? (
          <PostHogProvider
            apiKey={posthogToken}
            options={{
              api_host: posthogHost,
              ui_host: posthogHost?.replace('.i.posthog.com', '.posthog.com'),
              capture_exceptions: true,
              debug: import.meta.env.DEV,
              logs: {
                serviceName: 'my-wardrobe-web',
                environment: import.meta.env.MODE,
              },
              tracing_headers:
                typeof window !== 'undefined' ? [window.location.hostname] : [],
            }}
          >
            {app}
          </PostHogProvider>
        ) : (
          app
        )}
        <Scripts />
      </body>
    </html>
  )
}

/** Everything is behind sign-in. Until the browser has checked for a session, show a quiet placeholder. */
function AuthGate({ children }: { children: React.ReactNode }) {
  const { session, ready } = useAuth()
  if (!ready) return <p className="hand auth-opening">Opening your sketchbook…</p>
  if (!session) return <SignIn />
  // Re-mount the pages when the account changes so nothing from one person shows for another.
  return <Fragment key={session.user.id}>{children}</Fragment>
}
