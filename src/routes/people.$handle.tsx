import { Link, createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { DemoCard } from '../components/DemoCard'
import { FollowButton } from '../components/FollowButton'
import { Monogram } from '../components/LookCard'
import { PublishedCard } from '../components/PublishedCard'
import { SiteNav } from '../components/SiteNav'
import { COMMUNITY_LOOKS, personByHandle } from '../lib/community'
import { profileByHandle } from '../lib/profile'
import type { Profile } from '../lib/profile'
import { useLooks } from '../lib/useLooks'

export const Route = createFileRoute('/people/$handle')({
  head: ({ params }) => ({ meta: [{ title: `${personByHandle(params.handle)?.name ?? `@${params.handle}`} · My wardrobe` }] }),
  component: PersonPage,
})

function PersonPage() {
  const { handle } = Route.useParams()
  const demo = personByHandle(handle)
  const ctx = useLooks()
  const [now] = useState(() => Date.now())
  const [real, setReal] = useState<Profile | null>(null)
  const [looked, setLooked] = useState(!!demo)
  // Follower count without your own follow, so following / unfollowing here moves it by one.
  const [othersFollowing, setOthersFollowing] = useState<number | null>(null)

  useEffect(() => {
    if (demo) return
    let live = true
    profileByHandle(handle)
      .then((p) => live && setReal(p))
      .catch(console.error)
      .finally(() => live && setLooked(true))
    return () => {
      live = false
    }
  }, [demo, handle])

  useEffect(() => {
    if (real && ctx.loaded && othersFollowing === null) {
      setOthersFollowing(real.followersCount - (ctx.following.has(real.id) ? 1 : 0))
    }
  }, [real, ctx.loaded, ctx.following, othersFollowing])

  const header = (
    <header className="bar">
      <SiteNav />
      <Link to="/looks" className="text-btn">
        Back to Looks
      </Link>
    </header>
  )

  if (demo) {
    const looks = COMMUNITY_LOOKS.filter((l) => l.handle === handle)
    return (
      <main className="sheet">
        {header}
        <section className="profile-head">
          <Monogram name={demo.name} size="lg" />
          <div className="profile-id">
            <h1 className="profile-name">{demo.name}</h1>
            <p className="profile-meta">
              @{demo.handle} · {demo.city} <span className="demo-tag">demo profile</span>
            </p>
            <p className="profile-bio">{demo.bio}</p>
            <p className="profile-stats">
              {(demo.followers + (ctx.following.has(demo.handle) ? 1 : 0)).toLocaleString('en')} followers ·{' '}
              {looks.length} published looks · {looks.reduce((n, l) => n + l.likes, 0)} likes
            </p>
          </div>
          <FollowButton
            name={demo.name}
            following={ctx.following.has(demo.handle)}
            onToggle={() => ctx.toggleFollow(demo.handle)}
          />
        </section>
        <ul className="looks-grid">
          {looks.map((l) => (
            <li key={l.id}>
              <DemoCard look={l} at={now - l.hoursAgo * 3_600_000} ctx={ctx} showFollow={false} />
            </li>
          ))}
        </ul>
      </main>
    )
  }

  if (!real) {
    return (
      <main className="sheet">
        {header}
        <div className="empty-note">
          <p className="hand empty-note-title">{looked ? 'No one here' : 'Opening…'}</p>
          {looked && (
            <>
              <p>There's no profile at @{handle}.</p>
              <Link to="/looks" className="text-btn">
                Back to Looks
              </Link>
            </>
          )}
        </div>
      </main>
    )
  }

  const self = real.id === ctx.profile?.id
  const following = ctx.following.has(real.id)
  const looks = ctx.published.filter((l) => l.author.id === real.id)
  const followers = (othersFollowing ?? real.followersCount) + (othersFollowing !== null && following ? 1 : 0)

  return (
    <main className="sheet">
      {header}
      <section className="profile-head">
        <Monogram name={real.name} size="lg" />
        <div className="profile-id">
          <h1 className="profile-name">{real.name}</h1>
          <p className="profile-meta">@{real.handle}</p>
          {real.bio && <p className="profile-bio">{real.bio}</p>}
          <p className="profile-stats">
            {followers.toLocaleString('en')} followers · {looks.length} published looks ·{' '}
            {looks.reduce((n, l) => n + ctx.likeCount(l.id), 0)} likes
          </p>
        </div>
        {self ? (
          <Link to="/profile" className="text-btn">
            Your profile
          </Link>
        ) : (
          <FollowButton name={real.name} following={following} onToggle={() => ctx.toggleFollow(real.id)} />
        )}
      </section>
      {ctx.loaded && looks.length === 0 ? (
        <div className="empty-note">
          <p className="hand empty-note-title">Nothing published yet</p>
          <p>{real.name}'s published looks will appear here.</p>
        </div>
      ) : (
        <ul className="looks-grid">
          {looks.map((l) => (
            <li key={l.id}>
              <PublishedCard look={l} ctx={ctx} showFollow={false} />
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}
