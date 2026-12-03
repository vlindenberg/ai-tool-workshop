import { Link } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import type { Measurements } from '../lib/body'
import { initials, timeShort } from '../lib/community'
import { occasionLabel } from '../lib/occasions'
import type { Dressing } from '../lib/wardrobe'
import { Croquis } from './Croquis'
import { HeartIcon } from './icons'

export function Monogram({ name, size = 'sm' }: { name: string; size?: 'sm' | 'lg' }) {
  return (
    <span className={`monogram monogram--${size}`} aria-hidden="true">
      {initials(name)}
    </span>
  )
}

type Props = {
  id: string
  title: string
  dressing: Dressing
  urls: Map<string, string>
  body: Measurements
  occasion?: string
  /** `self` links to your own profile; everyone else (demo people included) to their page. */
  author?: { name: string; handle: string; self?: boolean }
  postedAt?: number
  likes?: number
  liked?: boolean
  onLike?: () => void
  /** Follow button for someone else's look. */
  follow?: ReactNode
  /** Save-to-folder control. */
  save?: ReactNode
  /** Extra controls for your own looks (publish, remove). */
  actions?: ReactNode
  status?: string
}

export function LookCard(props: Props) {
  const { id, title, dressing, urls, body, occasion, author, postedAt, likes, liked, onLike, follow, save, actions, status } = props
  const pieces = Object.keys(dressing).length
  const occ = occasionLabel(occasion)
  return (
    <article className="look">
      <Link to="/looks/$id" params={{ id }} className="look-page" aria-label={`Open ${title}`}>
        <Croquis dressing={dressing} urls={urls} body={body} label={`${title}: ${pieces} pieces on a sketched figure`} />
        {status && <span className="look-status">{status}</span>}
      </Link>
      <div className="look-body">
        <h3 className="look-title">
          <Link to="/looks/$id" params={{ id }}>
            {title}
          </Link>
        </h3>
        {(occ || postedAt !== undefined) && (
          <p className="look-occasion">
            {[occ, postedAt !== undefined ? timeShort(Date.now() - postedAt) : null].filter(Boolean).join(' · ')}
          </p>
        )}
        {author && (
          <div className="look-by">
            <Monogram name={author.name} />
            <span className="look-author">
              {author.self ? (
                <Link to="/profile" className="look-name">
                  {author.name}
                </Link>
              ) : (
                <Link to="/people/$handle" params={{ handle: author.handle }} className="look-name">
                  {author.name}
                </Link>
              )}
              <span className="look-meta">@{author.handle}</span>
            </span>
            {follow}
          </div>
        )}
        {(onLike || save || actions) && (
          <div className="look-actions">
            {onLike && (
              <button
                type="button"
                className="like"
                aria-pressed={liked}
                aria-label={`${liked ? 'Unlike' : 'Like'} ${title}`}
                onClick={onLike}
              >
                <HeartIcon filled={liked} />
                <span className="like-count">{likes}</span>
              </button>
            )}
            {save}
            {actions}
          </div>
        )}
      </div>
    </article>
  )
}
