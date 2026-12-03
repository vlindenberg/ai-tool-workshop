import { Link, createFileRoute } from '@tanstack/react-router'
import { usePostHog } from '@posthog/react'
import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { DemoCard } from '../components/DemoCard'
import { PublishedCard } from '../components/PublishedCard'
import { FolderPicker } from '../components/FolderPicker'
import { LookCard, Monogram } from '../components/LookCard'
import { SiteNav } from '../components/SiteNav'
import { PlusIcon, TrashIcon } from '../components/icons'
import { lookById } from '../lib/community'
import { signOut } from '../lib/auth'
import { HandleTakenError, handleFrom, saveProfile } from '../lib/profile'
import { useLooks } from '../lib/useLooks'
import { deleteOutfit, setOutfitPublished } from '../lib/wardrobe'
import type { Outfit } from '../lib/wardrobe'

export const Route = createFileRoute('/profile')({
  head: () => ({ meta: [{ title: 'Profile · My wardrobe' }] }),
  component: ProfilePage,
})

function ProfilePage() {
  const posthog = usePostHog()
  const ctx = useLooks()
  const { pieces, outfits, setOutfits, pieceUrls, profile, setProfile, body, loaded, folders } = ctx
  const [tab, setTab] = useState<string>('all')
  const [newFolder, setNewFolder] = useState('')
  const [now] = useState(() => Date.now())
  const activeFolder = folders.find((f) => f.id === tab)
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState('')
  const [handle, setHandle] = useState('')
  const [bio, setBio] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [handleError, setHandleError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    setName(profile?.name ?? '')
    setHandle(profile?.handle ?? '')
    setBio(profile?.bio ?? '')
  }, [profile])

  const published = outfits.filter((o) => o.published).length
  const showForm = editing || (loaded && !profile)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const n = name.trim()
    if (!n) {
      setError('Add your name.')
      return
    }
    if (!profile) return
    const h = handleFrom(handle.trim() || n)
    const next = { name: n, handle: h, bio: bio.trim() }
    setBusy(true)
    setHandleError(null)
    try {
      await saveProfile(next)
      posthog.capture('profile_saved', { has_bio: Boolean(next.bio) })
      setProfile({ ...profile, ...next })
      setEditing(false)
      setError(null)
    } catch (err) {
      setHandleError(err instanceof HandleTakenError ? `@${h} is taken. Try another handle.` : "Your profile couldn't be saved. Try again.")
    } finally {
      setBusy(false)
    }
  }

  const setPublished = async (o: Outfit, publish: boolean) => {
    const next = await setOutfitPublished(o, publish)
    posthog.capture('look_publication_changed', {
      published: publish,
      piece_count: Object.keys(o.slots).length,
      has_occasion: Boolean(o.occasion),
    })
    setOutfits((list) => list.map((x) => (x.id === o.id ? next : x)))
    ctx.syncOwn(next)
  }

  const remove = async (o: Outfit) => {
    await deleteOutfit(o.id)
    posthog.capture('look_deleted', { piece_count: Object.keys(o.slots).length })
    setOutfits((list) => list.filter((x) => x.id !== o.id))
    ctx.forgetLook(o.id)
  }

  const ownCard = (o: Outfit) => (
    <LookCard
      id={o.id}
      title={o.name ?? 'Untitled look'}
      dressing={o.slots}
      urls={pieceUrls}
      body={body}
      occasion={o.occasion}
      status={o.published ? 'published' : 'saved'}
      save={
        <FolderPicker
          lookId={o.id}
          lookTitle={o.name ?? 'this look'}
          folders={folders}
          onToggle={ctx.toggleFolder}
          onCreate={(n, lid) => void ctx.createFolder(n, lid)}
        />
      }
      actions={
        <>
          <button type="button" className="text-btn" onClick={() => void setPublished(o, !o.published)}>
            {o.published ? 'Unpublish' : 'Publish'}
          </button>
          <button type="button" className="icon-btn icon-btn--danger look-remove" onClick={() => void remove(o)}>
            <TrashIcon />
            <span className="sr-only">Delete {o.name ?? 'this look'}</span>
          </button>
        </>
      }
    />
  )

  return (
    <main className="sheet">
      <header className="bar">
        <SiteNav />
        <Link to="/" className="btn btn--ink">
          Dress a look
        </Link>
      </header>

      {showForm ? (
        <form className="profile-form" onSubmit={(e) => void submit(e)} noValidate>
          <h1 className="chapter-title">{profile ? 'Edit profile' : 'Your profile'}</h1>
          <p className="chapter-sub">This is how you appear on looks you publish. Everyone signed in can see your name, handle and bio.</p>
          <div className="profile-fields">
            <div className="field">
              <label className="field-label" htmlFor="p-name">
                Name
              </label>
              <div className="field-input">
                <input
                  id="p-name"
                  value={name}
                  maxLength={40}
                  autoComplete="name"
                  aria-invalid={error ? true : undefined}
                  aria-describedby={error ? 'p-name-err' : undefined}
                  onChange={(e) => {
                    setName(e.currentTarget.value)
                    setError(null)
                  }}
                />
              </div>
              {error && (
                <p id="p-name-err" className="field-error">
                  {error}
                </p>
              )}
            </div>
            <div className="field">
              <label className="field-label" htmlFor="p-handle">
                Handle <span className="field-hint">letters, numbers, dots</span>
              </label>
              <div className="field-input">
                <span className="field-unit" aria-hidden="true">
                  @
                </span>
                <input
                  id="p-handle"
                  value={handle}
                  maxLength={24}
                  placeholder={name ? handleFrom(name) : 'your.name'}
                  autoComplete="username"
                  aria-invalid={handleError ? true : undefined}
                  aria-describedby={handleError ? 'p-handle-err' : undefined}
                  onChange={(e) => {
                    setHandle(e.currentTarget.value)
                    setHandleError(null)
                  }}
                />
              </div>
              {handleError && (
                <p id="p-handle-err" className="field-error">
                  {handleError}
                </p>
              )}
            </div>
            <div className="field field--wide">
              <label className="field-label" htmlFor="p-bio">
                About you <span className="field-hint">optional</span>
              </label>
              <div className="field-input">
                <input
                  id="p-bio"
                  value={bio}
                  maxLength={80}
                  placeholder="e.g. Rewearing my favourites"
                  onChange={(e) => setBio(e.currentTarget.value)}
                />
              </div>
            </div>
          </div>
          <div className="measure-actions">
            <button type="submit" className="btn btn--ink" disabled={busy}>
              Save profile
            </button>
            {profile && (
              <button type="button" className="text-btn" onClick={() => setEditing(false)}>
                Cancel
              </button>
            )}
          </div>
        </form>
      ) : (
        profile && (
          <section className="profile-head">
            <Monogram name={profile.name} size="lg" />
            <div className="profile-id">
              <h1 className="profile-name">{profile.name}</h1>
              <p className="profile-meta">@{profile.handle}</p>
              {profile.bio && <p className="profile-bio">{profile.bio}</p>}
              <p className="profile-stats">
                {pieces.length} pieces · {outfits.length} looks · {published} published · following {ctx.following.size}
              </p>
            </div>
            <div className="profile-edit">
              <button type="button" className="text-btn" onClick={() => setEditing(true)}>
                Edit profile
              </button>
              <button type="button" className="text-btn" onClick={() => void signOut()}>
                Sign out
              </button>
            </div>
          </section>
        )
      )}

      <section className="profile-looks" aria-labelledby="your-looks">
        <h2 id="your-looks" className="section-title">
          Your looks
        </h2>
        <div className="folder-tabs" role="group" aria-label="Folders">
          <button type="button" className="occasion" aria-pressed={tab === 'all'} onClick={() => setTab('all')}>
            All your looks <span className="tab-count">{outfits.length}</span>
          </button>
          {folders.map((f) => (
            <button key={f.id} type="button" className="occasion" aria-pressed={tab === f.id} onClick={() => setTab(f.id)}>
              {f.name} <span className="tab-count">{f.lookIds.length}</span>
            </button>
          ))}
          <form
            className="folder-new folder-new--inline"
            onSubmit={(e) => {
              e.preventDefault()
              if (!newFolder.trim()) return
              const nameNow = newFolder
              setNewFolder('')
              void ctx.createFolder(nameNow).then((f) => setTab(f.id))
            }}
          >
            <PlusIcon className="folder-new-icon" />
            <label className="sr-only" htmlFor="new-folder">
              New folder name
            </label>
            <input
              id="new-folder"
              value={newFolder}
              maxLength={40}
              placeholder="New folder"
              onChange={(e) => setNewFolder(e.currentTarget.value)}
            />
            {newFolder.trim() && (
              <button type="submit" className="text-btn">
                Create
              </button>
            )}
          </form>
        </div>

        {activeFolder ? (
          activeFolder.lookIds.length === 0 ? (
            <div className="empty-note">
              <p className="hand empty-note-title">{activeFolder.name} is empty</p>
              <p>Tap Save on any look, yours or someone else's, and choose this folder.</p>
              <div className="save-actions">
                <Link to="/looks" className="text-btn">
                  Browse Looks
                </Link>
                <button
                  type="button"
                  className="text-btn"
                  onClick={() => {
                    ctx.deleteFolder(activeFolder.id)
                    setTab('all')
                  }}
                >
                  Delete this folder
                </button>
              </div>
            </div>
          ) : (
            <ul className="looks-grid">
              {activeFolder.lookIds.map((lid) => {
                const demo = lookById(lid)
                if (demo)
                  return (
                    <li key={lid}>
                      <DemoCard look={demo} at={now - demo.hoursAgo * 3_600_000} ctx={ctx} showFollow={false} />
                    </li>
                  )
                const o = outfits.find((x) => x.id === lid)
                if (o) return <li key={lid}>{ownCard(o)}</li>
                const pub = ctx.published.find((x) => x.id === lid)
                return pub ? (
                  <li key={lid}>
                    <PublishedCard look={pub} ctx={ctx} showFollow={false} />
                  </li>
                ) : null
              })}
            </ul>
          )
        ) : loaded && outfits.length === 0 ? (
          <div className="empty-note">
            <p className="hand empty-note-title">No looks yet</p>
            <p>Dress the figure in your wardrobe and save it. Your looks collect here, ready to publish.</p>
            <Link to="/" className="text-btn">
              Go to your wardrobe
            </Link>
          </div>
        ) : (
          <ul className="looks-grid">
            {outfits.map((o) => (
              <li key={o.id}>{ownCard(o)}</li>
            ))}
          </ul>
        )}
      </section>
    </main>
  )
}
