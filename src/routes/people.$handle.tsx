import { Link, createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { DemoCard } from '../components/DemoCard'
import { FollowButton } from '../components/FollowButton'
import { Monogram } from '../components/LookCard'
import { SiteNav } from '../components/SiteNav'
import { COMMUNITY_LOOKS, personByHandle } from '../lib/community'
import { useLooks } from '../lib/useLooks'

export const Route = createFileRoute('/people/$handle')({
  head: ({ params }) => ({ meta: [{ title: `${personByHandle(params.handle)?.name ?? 'Profile'} · My wardrobe` }] }),
  component: PersonPage,
})

function PersonPage() {
  const { handle } = Route.useParams()
  const person = personByHandle(handle)
  const ctx = useLooks()
  const [now] = useState(() => Date.now())
  const looks = COMMUNITY_LOOKS.filter((l) => l.handle === handle)

  return (
    <main className="sheet">
      <header className="bar">
        <SiteNav />
        <Link to="/looks" className="text-btn">
          Back to Looks
        </Link>
      </header>

      {!person ? (
        <div className="empty-note">
          <p className="hand empty-note-title">No one here</p>
          <p>There's no profile at @{handle}.</p>
          <Link to="/looks" className="text-btn">
            Back to Looks
          </Link>
        </div>
      ) : (
        <>
          <section className="profile-head">
            <Monogram name={person.name} size="lg" />
            <div className="profile-id">
              <h1 className="profile-name">{person.name}</h1>
              <p className="profile-meta">
                @{person.handle} · {person.city} <span className="demo-tag">demo profile</span>
              </p>
              <p className="profile-bio">{person.bio}</p>
              <p className="profile-stats">
                {(person.followers + (ctx.following.has(person.handle) ? 1 : 0)).toLocaleString('en')} followers ·{' '}
                {looks.length} published looks · {looks.reduce((n, l) => n + l.likes, 0)} likes
              </p>
            </div>
            <FollowButton
              name={person.name}
              following={ctx.following.has(person.handle)}
              onToggle={() => ctx.toggleFollow(person.handle)}
            />
          </section>

          <ul className="looks-grid">
            {looks.map((l) => (
              <li key={l.id}>
                <DemoCard look={l} at={now - l.hoursAgo * 3_600_000} ctx={ctx} showFollow={false} />
              </li>
            ))}
          </ul>
        </>
      )}
    </main>
  )
}
