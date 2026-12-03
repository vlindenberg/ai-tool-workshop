import { Link, createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { Croquis, figureGeometry, mirrorBox, stillView, useTurn } from '../components/Croquis'
import { FolderPicker } from '../components/FolderPicker'
import { FollowButton } from '../components/FollowButton'
import { Monogram } from '../components/LookCard'
import { SiteNav } from '../components/SiteNav'
import { HeartIcon } from '../components/icons'
import { lookById, personByHandle, timeAgo } from '../lib/community'
import { garmentById } from '../lib/garments'
import { occasionLabel } from '../lib/occasions'
import { STANDARD } from '../lib/body'
import { useLooks } from '../lib/useLooks'
import { SLOT_LABELS, categoryById } from '../lib/wardrobe'
import type { SlotId } from '../lib/wardrobe'

export const Route = createFileRoute('/looks/$id')({
  head: ({ params }) => ({ meta: [{ title: `${lookById(params.id)?.title ?? 'Look'} · My wardrobe` }] }),
  component: LookDetail,
})


function LookDetail() {
  const { id } = Route.useParams()
  const ctx = useLooks()
  const [now] = useState(() => Date.now())
  const [open, setOpen] = useState<SlotId | null>(null)
  const turn = useTurn()
  // The still figure shows this window of the 520 x 780 drawing space (mirrored from the back).
  const VIEW = stillView(turn.back)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(null)
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  const demo = lookById(id)
  const own = ctx.outfits.find((o) => o.id === id)
  const pub = ctx.published.find((l) => l.id === id)
  const person = demo ? personByHandle(demo.handle) : undefined
  const isMine = !!own || (!!pub && pub.author.id === ctx.profile?.id)

  if (!demo && !own && !pub) {
    return (
      <main className="sheet">
        <header className="bar">
          <SiteNav />
        </header>
        <div className="empty-note">
          <p className="hand empty-note-title">{ctx.loaded ? 'Look not found' : 'Opening…'}</p>
          {ctx.loaded && (
            <>
              <p>This look may have been deleted or unpublished.</p>
              <Link to="/looks" className="text-btn">
                Back to Looks
              </Link>
            </>
          )}
        </div>
      </main>
    )
  }

  const title = demo?.title ?? own?.name ?? pub?.name ?? 'Untitled look'
  const dressing = demo?.dressing ?? own?.slots ?? pub?.slots ?? {}
  const urls = demo ? ctx.demoUrls : ctx.pieceUrls
  // Other people's measurements are private, so their looks are drawn on the standard figure.
  const body = person?.body ?? (isMine ? ctx.body : STANDARD)
  const occasion = occasionLabel(demo?.occasion ?? own?.occasion ?? pub?.occasion)
  const author = person
    ? { name: person.name, handle: person.handle, key: person.handle }
    : pub && !isMine
      ? { name: pub.author.name, handle: pub.author.handle, key: pub.author.id }
      : { name: ctx.profile?.name ?? 'You', handle: ctx.profile?.handle ?? 'you', key: null }
  const postedAt = demo ? now - demo.hoursAgo * 3_600_000 : (pub?.publishedAt ?? own?.publishedAt ?? own?.createdAt ?? now)
  const liked = ctx.likes.has(id)
  const likeTotal = demo ? demo.likes + (liked ? 1 : 0) : ctx.likeCount(id)
  const pieceCount = Object.keys(dressing).length

  const about = (slot: SlotId) => {
    const ref = dressing[slot] as string
    if (demo) return { name: garmentById(ref)?.label ?? SLOT_LABELS[slot], from: demo.sources[slot]?.from }
    const piece = ctx.pieceInfo.get(ref)
    return {
      name: piece?.label ?? (piece ? categoryById(piece.category).label.replace(/s$/, '').toLowerCase() : SLOT_LABELS[slot]),
      from: piece?.from,
    }
  }

  // Place the tag beside the tapped piece: to its right on the left half, to its left on the right half.
  const regions = figureGeometry(body).regions
  const region = (slot: SlotId) => (turn.back ? mirrorBox(regions[slot]) : regions[slot])
  const tag = open && dressing[open] && !turn.turning ? { slot: open, ...about(open), r: region(open) } : null
  const onRight = tag ? tag.r.x + tag.r.w / 2 > VIEW.x + VIEW.w * 0.62 : false
  const tagStyle = tag
    ? {
        top: `${((tag.r.y + Math.min(tag.r.h, 140) / 2) / VIEW.h) * 100}%`,
        ...(onRight
          ? { right: `${(1 - (tag.r.x - VIEW.x) / VIEW.w) * 100}%` }
          : { left: `${((tag.r.x + tag.r.w - VIEW.x) / VIEW.w) * 100}%` }),
      }
    : undefined

  return (
    <main className="sheet">
      <header className="bar">
        <SiteNav />
        <Link to="/looks" className="text-btn">
          Back to Looks
        </Link>
      </header>

      <div className="detail">
        <section className="detail-info" aria-labelledby="look-title">
          <h1 id="look-title" className="detail-title">
            {title}
          </h1>
          <div className="look-by">
            <Monogram name={author.name} />
            <span className="look-author">
              {author.key ? (
                <Link to="/people/$handle" params={{ handle: author.handle }} className="look-name">
                  {author.name}
                </Link>
              ) : (
                <Link to="/profile" className="look-name">
                  {author.name}
                </Link>
              )}
              <span className="look-meta">
                @{author.handle} · {timeAgo(now - postedAt)}
              </span>
            </span>
            {author.key && (
              <FollowButton
                name={author.name}
                size="sm"
                following={ctx.following.has(author.key)}
                onToggle={() => ctx.toggleFollow(author.key as string)}
              />
            )}
          </div>
          {occasion && <p className="look-occasion">{occasion}</p>}
          <div className="look-actions">
            <button
              type="button"
              className="like"
              aria-pressed={liked}
              aria-label={`${liked ? 'Unlike' : 'Like'} ${title}`}
              onClick={() => ctx.toggleLike(id)}
            >
              <HeartIcon filled={liked} />
              <span className="like-count">{likeTotal}</span>
            </button>
            <FolderPicker
              lookId={id}
              lookTitle={title}
              folders={ctx.folders}
              onToggle={ctx.toggleFolder}
              onCreate={(name, lookId) => void ctx.createFolder(name, lookId)}
            />
          </div>
          {demo && <p className="detail-note">Demo data. Where a piece is from is what the owner wrote, not a shop link.</p>}
        </section>

        <section className="detail-stage" aria-label="The outfit">
          <div className="detail-figure-wrap">
            <div className="detail-figure">
              <Croquis
              dressing={dressing}
              urls={urls}
              body={body}
              label={`${title}: ${pieceCount} pieces on a sketched figure`}
              highlight={open}
              back={turn.back}
              backUrls={demo ? undefined : ctx.backUrls}
              turning={turn.turning}
              onPieceTap={(slot) => setOpen((cur) => (cur === slot ? null : slot))}
                pieceLabel={(slot) => `${about(slot).name}: where it's from`}
              />
            </div>
            {tag && (
              <div
                className={onRight ? 'piece-tag piece-tag--left' : 'piece-tag'}
                style={tagStyle}
                role="status"
                aria-live="polite"
              >
                <div className="piece-tag-card">
                  <span className="swing-hole" aria-hidden="true" />
                  <p className="swing-name">{tag.name}</p>
                  <p className="swing-from">{tag.from ?? 'The owner hasn’t said where it’s from.'}</p>
                </div>
              </div>
            )}
          </div>
          <div className="detail-tools">
            <p className="detail-hint">
              {tag ? 'Tap another piece, or the same one to close.' : 'Tap a piece to see where it’s from.'}
            </p>
            <button type="button" className="text-btn" onClick={turn.turn}>
              {turn.back ? 'Show the front' : 'Turn around'}
            </button>
          </div>
        </section>
      </div>
    </main>
  )
}
