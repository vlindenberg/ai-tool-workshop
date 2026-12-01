import { Link, createFileRoute } from '@tanstack/react-router'
import { useMemo, useState } from 'react'
import { DemoCard } from '../components/DemoCard'
import { FolderPicker } from '../components/FolderPicker'
import { LookCard } from '../components/LookCard'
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
  const { outfits, pieceUrls, profile, body, likes, toggleLike, following, loaded } = ctx
  const [who, setWho] = useState<Who>('all')
  const [occasion, setOccasion] = useState<string | null>(null)
  // Demo looks are dated relative to this visit, so the feed always reads as recent.
  const [now] = useState(() => Date.now())

  const mine = outfits.filter((o) => o.published)
  const feed = useMemo(() => {
    const own = who === 'following' ? [] : mine.map((o) => ({ kind: 'own' as const, id: o.id, at: o.publishedAt ?? o.createdAt, occasion: o.occasion, outfit: o }))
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
    return [...own, ...demo].filter((x) => !occasion || x.occasion === occasion).sort((a, b) => b.at - a.at)
  }, [mine, who, occasion, following, now])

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
        Outfits people built from their own wardrobes. The {PEOPLE.length} people and their looks here are demo data,
        made up so you can try the feed. Looks you publish appear here too, on this device.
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
            item.kind === 'own' ? (
              <li key={item.id}>
                <LookCard
                  id={item.id}
                  title={item.outfit.name ?? 'Untitled look'}
                  dressing={item.outfit.slots}
                  urls={pieceUrls}
                  body={body}
                  occasion={item.outfit.occasion}
                  author={{ name: profile?.name ?? 'You', handle: profile?.handle ?? 'you' }}
                  postedAt={item.at}
                  likes={likes.has(item.id) ? 1 : 0}
                  liked={likes.has(item.id)}
                  onLike={() => toggleLike(item.id)}
                  status="yours"
                  save={
                    <FolderPicker
                      lookId={item.id}
                      lookTitle={item.outfit.name ?? 'this look'}
                      folders={ctx.folders}
                      onToggle={ctx.toggleFolder}
                      onCreate={(name, id) => ctx.createFolder(name, id)}
                    />
                  }
                />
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
