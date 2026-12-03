import { Link, createFileRoute } from '@tanstack/react-router'
import { useMemo, useState } from 'react'
import { DemoCard } from '../components/DemoCard'
import { PublishedCard } from '../components/PublishedCard'
import { SiteNav } from '../components/SiteNav'
import { COMMUNITY_LOOKS, PEOPLE } from '../lib/community'
import { OCCASIONS } from '../lib/occasions'
import { useLooks } from '../lib/useLooks'

export const Route = createFileRoute('/looks/')({
  head: () => ({ meta: [{ title: 'Looks · My wardrobe' }] }),
  component: LooksPage,
})

type Who = 'all' | 'following' | 'mine'

function LooksPage() {
  const ctx = useLooks()
  const { published, profile, following, loaded } = ctx
  const [who, setWho] = useState<Who>('all')
  const [occasion, setOccasion] = useState<string | null>(null)
  // Demo looks are dated relative to this visit, so the feed always reads as recent.
  const [now] = useState(() => Date.now())

  const mine = published.filter((l) => l.author.id === profile?.id)
  const feed = useMemo(() => {
    const real = published
      .filter((l) =>
        who === 'mine' ? l.author.id === profile?.id : who === 'following' ? following.has(l.author.id) : true,
      )
      .map((l) => ({ kind: 'real' as const, id: l.id, at: l.publishedAt, occasion: l.occasion, look: l }))
    const demo =
      who === 'mine'
        ? []
        : COMMUNITY_LOOKS.filter((l) => who === 'all' || following.has(l.handle)).map((l) => ({
            kind: 'demo' as const,
            id: l.id,
            at: now - l.hoursAgo * 3_600_000,
            occasion: l.occasion as string | undefined,
            look: l,
          }))
    return [...real, ...demo].filter((x) => !occasion || x.occasion === occasion).sort((a, b) => b.at - a.at)
  }, [published, profile, who, occasion, following, now])

  const emptyCopy =
    who === 'following' && following.size === 0
      ? { title: 'Not following anyone yet', body: 'Tap Follow on a look or a profile and their looks gather here.' }
      : who === 'mine' && mine.length === 0
        ? { title: 'Nothing published yet', body: 'Dress the figure in your wardrobe, then choose Save & publish.' }
        : { title: 'No looks for this occasion', body: 'Try another occasion, or show everything.' }

  return (
    <main className="sheet">
      <header className="bar">
        <SiteNav />
        <Link to="/" className="btn btn--ink">
          Dress a look
        </Link>
      </header>

      <div className="sheet-head">
        <h1 className="chapter-title">Looks</h1>
        <div className="seg" role="group" aria-label="Whose looks">
          <button type="button" className="seg-btn" aria-pressed={who === 'all'} onClick={() => setWho('all')}>
            Everyone
          </button>
          <button type="button" className="seg-btn" aria-pressed={who === 'following'} onClick={() => setWho('following')}>
            Following <span className="tab-count">{following.size}</span>
          </button>
          <button type="button" className="seg-btn" aria-pressed={who === 'mine'} onClick={() => setWho('mine')}>
            Yours <span className="tab-count">{mine.length}</span>
          </button>
        </div>
      </div>
      <p className="chapter-sub">
        Outfits people built from their own wardrobes. Looks people publish appear here for everyone signed in. The{' '}
        {PEOPLE.length} people marked demo, and their looks, are made up so the feed isn’t empty.
      </p>

      <div className="occasions" role="group" aria-label="Filter by occasion">
        <button type="button" className="occasion" aria-pressed={occasion === null} onClick={() => setOccasion(null)}>
          All occasions
        </button>
        {OCCASIONS.map((o) => (
          <button
            key={o.id}
            type="button"
            className="occasion"
            aria-pressed={occasion === o.id}
            onClick={() => setOccasion(occasion === o.id ? null : o.id)}
          >
            {o.label}
          </button>
        ))}
      </div>

      {ctx.failed && (
        <p className="alert" role="alert">
          Looks couldn't be loaded. Check your connection and reload the page.
        </p>
      )}
      {loaded && feed.length === 0 ? (
        <div className="empty-note">
          <p className="hand empty-note-title">{emptyCopy.title}</p>
          <p>{emptyCopy.body}</p>
          {who === 'mine' ? (
            <Link to="/" className="text-btn">
              Go to your wardrobe
            </Link>
          ) : (
            <button
              type="button"
              className="text-btn"
              onClick={() => {
                setWho('all')
                setOccasion(null)
              }}
            >
              Show all looks
            </button>
          )}
        </div>
      ) : (
        <ul className="looks-grid">
          {feed.map((item) =>
            item.kind === 'real' ? (
              <li key={item.id}>
                <PublishedCard look={item.look} ctx={ctx} />
              </li>
            ) : (
              <li key={item.id}>
                <DemoCard look={item.look} at={item.at} ctx={ctx} />
              </li>
            ),
          )}
        </ul>
      )}
    </main>
  )
}
