import { HeadContent, Link, Scripts, createRootRoute } from '@tanstack/react-router'
import { SiteNav } from '../components/SiteNav'

import appCss from '../styles.css?url'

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
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  )
}
