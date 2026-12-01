import { Link, createFileRoute } from '@tanstack/react-router'
import { useCallback, useEffect, useId, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { Croquis } from '../components/Croquis'
import { CameraIcon, PlusIcon, TickIcon, TrashIcon } from '../components/icons'
import { MeasurementsPanel } from '../components/MeasurementsPanel'
import { SiteNav } from '../components/SiteNav'
import { loadFolders, newFolderId, saveFolders } from '../lib/folders'
import type { Folder } from '../lib/folders'
import { OCCASIONS } from '../lib/occasions'
import { handleFrom, loadProfile, saveProfile } from '../lib/profile'
import type { Profile } from '../lib/profile'
import { STANDARD, loadMeasurements, loadUnit, saveMeasurements, saveUnit, toUnit } from '../lib/body'
import type { Measurements, Unit } from '../lib/body'
import {
  CATEGORIES,
  categoryById,
  deletePiece,
  dress,
  listOutfits,
  listPieces,
  loadSamples,
  newId,
  sampleManifest,
  preparePhoto,
  putOutfit,
  putPiece,
} from '../lib/wardrobe'
import type { CategoryId, Dressing, Piece, SlotId } from '../lib/wardrobe'

export const Route = createFileRoute('/')({ component: WardrobePage })

function WardrobePage() {
  const [pieces, setPieces] = useState<Piece[]>([])
  const [loaded, setLoaded] = useState(false)
  const [storageError, setStorageError] = useState(false)
  const [open, setOpen] = useState<CategoryId>('tops')
  const [pending, setPending] = useState(0)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [dressing, setDressing] = useState<Dressing>({})
  const [outfitCount, setOutfitCount] = useState(0)
  const [savedNote, setSavedNote] = useState<string | null>(null)
  const [urls, setUrls] = useState<Map<string, string>>(new Map())
  const fileInput = useRef<HTMLInputElement>(null)
  const tabRefs = useRef<Partial<Record<CategoryId, HTMLButtonElement | null>>>({})
  const panelId = useId()
  const figureRef = useRef<HTMLElement>(null)
  const [figureInView, setFigureInView] = useState(false)
  const [editing, setEditing] = useState(false)
  const [manifest, setManifest] = useState<Awaited<ReturnType<typeof sampleManifest>>>(null)
  const [loadingSamples, setLoadingSamples] = useState(false)
  const [naming, setNaming] = useState(false)
  const [lookName, setLookName] = useState('')
  const [yourName, setYourName] = useState('')
  const [nameError, setNameError] = useState<string | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [justPublished, setJustPublished] = useState(false)
  const lookNameRef = useRef<HTMLInputElement>(null)
  const [occasion, setOccasion] = useState<string | null>(null)
  const [folders, setFolders] = useState<Folder[]>([])
  const [folderId, setFolderId] = useState('')
  const [newFolderName, setNewFolderName] = useState('')

  useEffect(() => {
    setProfile(loadProfile())
    setFolders(loadFolders())
  }, [])

  useEffect(() => {
    void sampleManifest().then(setManifest)
  }, [])
  const [body, setBody] = useState<Measurements | null>(null)
  const [unit, setUnit] = useState<Unit>('cm')
  const [measuring, setMeasuring] = useState(false)
  const measureId = useId()

  useEffect(() => {
    setBody(loadMeasurements())
    setUnit(loadUnit())
    // A link to /#measurements opens the panel straight away.
    if (window.location.hash === '#measurements') setMeasuring(true)
  }, [])

  // On a phone the dock stands in for the figure's actions until the figure is on screen.
  useEffect(() => {
    const el = figureRef.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(([e]) => setFigureInView(e.isIntersecting), { threshold: 0.35 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    Promise.all([listPieces(), listOutfits()])
      .then(([p, o]) => {
        setPieces(p)
        setOutfitCount(o.length)
        const first = CATEGORIES.find((c) => p.some((x) => x.category === c.id))
        if (first) setOpen(first.id)
      })
      .catch(() => setStorageError(true))
      .finally(() => setLoaded(true))
  }, [])

  // One object URL per stored photo; released when the piece goes.
  useEffect(() => {
    setUrls((prev) => {
      const next = new Map<string, string>()
      for (const p of pieces) next.set(p.id, prev.get(p.id) ?? URL.createObjectURL(p.image))
      for (const [id, url] of prev) if (!next.has(id)) URL.revokeObjectURL(url)
      return next
    })
  }, [pieces])

  const category = categoryById(open)
  const shown = pieces.filter((p) => p.category === open)
  const onFigure = new Set(Object.values(dressing))
  const dressedCount = onFigure.size

  const addPhotos = useCallback(
    async (files: FileList | null) => {
      if (!files || files.length === 0) return
      setUploadError(null)
      const list = Array.from(files)
      setPending((n) => n + list.length)
      let failed = 0
      for (const file of list) {
        try {
          const image = await preparePhoto(file)
          const piece: Piece = { id: newId(), category: open, image, createdAt: Date.now() }
          await putPiece(piece)
          setPieces((ps) => [...ps, piece])
        } catch {
          failed++
        } finally {
          setPending((n) => n - 1)
        }
      }
      if (failed > 0) {
        setUploadError(
          failed === list.length && list.length === 1
            ? "That file couldn't be opened as a photo. Try a JPG or PNG."
            : `${failed} of ${list.length} files couldn't be opened as photos. Try JPG or PNG.`,
        )
      }
    },
    [open],
  )

  const toggleOnFigure = (piece: Piece) => {
    setSavedNote(null)
    setDressing((d) => dress(d, categoryById(piece.category).slot, piece.id))
  }

  const takeOff = (slot: SlotId) => {
    setSavedNote(null)
    setDressing((d) => {
      const next = { ...d }
      delete next[slot]
      return next
    })
  }

  const movePiece = async (piece: Piece, to: CategoryId) => {
    const moved = { ...piece, category: to }
    await putPiece(moved)
    setPieces((ps) => ps.map((p) => (p.id === piece.id ? moved : p)))
    setDressing((d) => {
      const next = { ...d }
      for (const k of Object.keys(next) as SlotId[]) if (next[k] === piece.id) delete next[k]
      return next
    })
  }

  const setFrom = async (piece: Piece, from: string) => {
    const value = from.trim() || undefined
    if (value === piece.from) return
    const next = { ...piece, from: value }
    await putPiece(next)
    setPieces((ps) => ps.map((p) => (p.id === piece.id ? next : p)))
  }

  const removePiece = async (piece: Piece) => {
    await deletePiece(piece.id)
    setPieces((ps) => ps.filter((p) => p.id !== piece.id))
    setDressing((d) => {
      const next = { ...d }
      for (const k of Object.keys(next) as SlotId[]) if (next[k] === piece.id) delete next[k]
      return next
    })
  }

  const openSave = () => {
    if (dressedCount === 0) return
    setSavedNote(null)
    setNameError(null)
    setNaming(true)
    requestAnimationFrame(() => lookNameRef.current?.focus())
  }

  const saveLook = async (publish: boolean) => {
    if (dressedCount === 0) return
    let author = profile
    if (publish && !author) {
      const name = yourName.trim()
      if (!name) {
        setNameError('Add your name so people know whose look it is.')
        return
      }
      author = { name, handle: handleFrom(name), bio: '' }
      saveProfile(author)
      setProfile(author)
    }
    const n = outfitCount + 1
    const now = Date.now()
    const lookId = newId()
    if (folderId === 'new' && newFolderName.trim()) {
      const next = [...folders, { id: newFolderId(), name: newFolderName.trim().slice(0, 40), lookIds: [lookId] }]
      saveFolders(next)
      setFolders(next)
    } else if (folderId && folderId !== 'new') {
      const next = folders.map((f) => (f.id === folderId ? { ...f, lookIds: [...f.lookIds, lookId] } : f))
      saveFolders(next)
      setFolders(next)
    }
    await putOutfit({
      id: lookId,
      occasion: occasion ?? undefined,
      slots: dressing,
      createdAt: now,
      name: lookName.trim() || `Look ${n}`,
      published: publish,
      publishedAt: publish ? now : undefined,
    })
    setOutfitCount(n)
    setNaming(false)
    setLookName('')
    setOccasion(null)
    setNewFolderName('')
    setFolderId('')
    setJustPublished(publish)
    setSavedNote(publish ? 'published to Looks' : n === 1 ? 'saved: your first look' : `saved: ${n} looks so far`)
  }

  const onTabKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const delta = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    if (!delta) return
    e.preventDefault()
    const next = CATEGORIES[(i + delta + CATEGORIES.length) % CATEGORIES.length]
    setOpen(next.id)
    tabRefs.current[next.id]?.focus()
  }

  const sampleCount = pieces.filter((p) => p.sample).length

  const trySamples = async () => {
    if (!manifest) return
    setLoadingSamples(true)
    setUploadError(null)
    try {
      const added = await loadSamples(manifest)
      setPieces((ps) => [...ps.filter((p) => !p.sample), ...added])
      setOpen('tops')
    } catch {
      setUploadError("The sample pieces couldn't be loaded. Try again in a moment.")
    } finally {
      setLoadingSamples(false)
    }
  }

  const removeSamples = async () => {
    const samples = pieces.filter((p) => p.sample)
    await Promise.all(samples.map((p) => deletePiece(p.id)))
    const ids = new Set(samples.map((p) => p.id))
    setPieces((ps) => ps.filter((p) => !ids.has(p.id)))
    setDressing((d) => {
      const next = { ...d }
      for (const k of Object.keys(next) as SlotId[]) if (ids.has(next[k] as string)) delete next[k]
      return next
    })
  }

  const countIn = (id: CategoryId) => pieces.filter((p) => p.category === id).length

  return (
    <div className="spread">
      <section className="page page--left" aria-labelledby="wardrobe-title">
        <header className="bar">
          <h1 id="wardrobe-title" className="sr-only">
            My wardrobe
          </h1>
          <SiteNav />
          <button type="button" className="btn btn--ink" onClick={() => fileInput.current?.click()}>
            <CameraIcon />
            Add<span className="btn-more"> a photo</span>
            <span className="sr-only"> to {category.label}</span>
          </button>
          <input
            ref={fileInput}
            type="file"
            accept="image/*"
            multiple
            hidden
            onChange={(e) => {
              void addPhotos(e.currentTarget.files)
              e.currentTarget.value = ''
            }}
          />
        </header>

        <div className="tabs" role="tablist" aria-label="Categories">
          {CATEGORIES.map((c, i) => {
            const selected = c.id === open
            return (
              <button
                key={c.id}
                ref={(el) => {
                  tabRefs.current[c.id] = el
                }}
                type="button"
                role="tab"
                id={`tab-${c.id}`}
                aria-selected={selected}
                aria-controls={panelId}
                tabIndex={selected ? 0 : -1}
                className="tab"
                onClick={() => setOpen(c.id)}
                onKeyDown={(e) => onTabKey(e, i)}
              >
                {c.label}
                <span className="tab-count">{countIn(c.id)}</span>
                {selected && (
                  <svg className="tab-underline" viewBox="0 0 100 8" preserveAspectRatio="none" aria-hidden="true">
                    <path d="M2 5.5 C 20 2.5, 45 6.5, 62 4 S 90 3, 98 4.5" />
                  </svg>
                )}
              </button>
            )
          })}
        </div>

        <div id={panelId} role="tabpanel" aria-labelledby={`tab-${open}`} className="chapter">
          <div className="chapter-head">
            <h2 className="chapter-title">{category.label}</h2>
            {shown.length > 0 && (
              <button type="button" className="text-btn" aria-pressed={editing} onClick={() => setEditing((v) => !v)}>
                {editing ? 'Done' : 'Edit pieces'}
              </button>
            )}
          </div>
          <p className="chapter-sub">
            {!loaded
              ? 'Opening your wardrobe…'
              : shown.length === 0
                ? `No ${category.label.toLowerCase()} yet. Photograph a piece flat on the floor or on a hanger, in daylight.`
                : editing
                  ? "Note where each piece is from, move it to another category, or remove it."
                  : `${shown.length} ${shown.length === 1 ? 'piece' : 'pieces'}. Tap one to put it on the figure.`}
          </p>

          {storageError && (
            <p className="alert" role="alert">
              This browser won't let the wardrobe save photos (private browsing can block it). Photos you add now
              will disappear when you close the page.
            </p>
          )}
          {uploadError && (
            <p className="alert" role="alert">
              {uploadError}
            </p>
          )}

          {sampleCount > 0 && (
            <p className="sample-note">
              <span>
                These {sampleCount} sample pieces show how it works: tap one to put it on the figure. Add your own photos
                whenever you like.
              </span>
              <button type="button" className="text-btn" onClick={() => void removeSamples()}>
                Remove samples
              </button>
            </p>
          )}
          {loaded && pieces.length === 0 && manifest && (
            <p className="sample-note">
              <span>Not ready to photograph your clothes?</span>
              <button type="button" className="text-btn" disabled={loadingSamples} onClick={() => void trySamples()}>
                {loadingSamples ? 'Loading sample pieces…' : `See how it works with ${manifest.items.length} sample pieces`}
              </button>
            </p>
          )}

          <ul className={editing ? 'archive archive--editing' : 'archive'}>
            <li>
              <button type="button" className="add-slot" onClick={() => fileInput.current?.click()}>
                <PlusIcon className="add-slot-icon" />
                <span className="hand">add {category.one}</span>
              </button>
            </li>

            {shown.map((piece) => {
              const on = onFigure.has(piece.id)
              const url = urls.get(piece.id)
              return (
                <li key={piece.id} className="piece">
                  <button
                    type="button"
                    className="piece-photo"
                    aria-pressed={editing ? undefined : on}
                    aria-label={
                      editing
                        ? undefined
                        : `${on ? 'Take off' : 'Put on'} ${piece.label ? `the ${piece.label}` : 'this piece'}${piece.sample ? ' (sample)' : ''}`
                    }
                    tabIndex={editing ? -1 : undefined}
                    onClick={() => {
                      if (!editing) toggleOnFigure(piece)
                    }}
                  >
                    {url && <img src={url} alt="" draggable={false} />}
                    {piece.sample && (
                      <span className="sample-tag" aria-hidden="true">
                        sample
                      </span>
                    )}
                    {on && <TickIcon className="piece-tick" />}
                  </button>
                  {editing && (
                  <div className="piece-meta">
                    <label className="sr-only" htmlFor={`move-${piece.id}`}>
                      Category
                    </label>
                    <select
                      id={`move-${piece.id}`}
                      className="piece-move"
                      value={piece.category}
                      onChange={(e) => void movePiece(piece, e.currentTarget.value as CategoryId)}
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                    <button type="button" className="icon-btn icon-btn--danger" onClick={() => void removePiece(piece)}>
                      <TrashIcon />
                      <span className="sr-only">Remove this piece</span>
                    </button>
                  </div>
                  )}
                  {editing && (
                    <div className="piece-from">
                      <label className="sr-only" htmlFor={`from-${piece.id}`}>
                        Where it's from
                      </label>
                      <input
                        id={`from-${piece.id}`}
                        defaultValue={piece.from ?? ''}
                        maxLength={60}
                        placeholder="Where it's from"
                        onBlur={(e) => void setFrom(piece, e.currentTarget.value)}
                      />
                    </div>
                  )}
                </li>
              )
            })}

            {Array.from({ length: pending }, (_, i) => (
              <li key={`pending-${i}`}>
                <div className="add-slot add-slot--pending" aria-live="polite">
                  <span className="hand">pasting…</span>
                </div>
              </li>
            ))}

            {loaded &&
              shown.length === 0 &&
              pending === 0 &&
              [0, 1].map((i) => <li key={`ghost-${i}`} className="ghost" aria-hidden="true" />)}
          </ul>
        </div>
      </section>

      <section id="figure" ref={figureRef} className="page page--right" aria-labelledby="figure-title">
        <div className="figure-head">
          <h2 id="figure-title" className="figure-title">
            Dress the figure
          </h2>
          <button
            type="button"
            className="text-btn"
            aria-expanded={measuring}
            aria-controls={measureId}
            onClick={() => setMeasuring((v) => !v)}
          >
            {body ? 'Your measurements' : 'Add your measurements'}
          </button>
        </div>
        {measuring && (
          <MeasurementsPanel
            id={measureId}
            value={body}
            unit={unit}
            onUnit={(u) => {
              setUnit(u)
              saveUnit(u)
            }}
            onSave={(m) => {
              setBody(m)
              saveMeasurements(m)
            }}
            onClose={() => setMeasuring(false)}
          />
        )}
        <div className="figure-wrap">
          <Croquis
            dressing={dressing}
            urls={urls}
            body={body ?? STANDARD}
            onTakeOff={takeOff}
          />
        </div>
        {body && (
          <p className="figure-caption">
            Drawn to your measurements: <span className="nowrap">{toUnit(body.height, unit)} {unit} tall</span> ·{' '}
            <span className="nowrap">bust {toUnit(body.bust, unit)}</span> · <span className="nowrap">waist {toUnit(body.waist, unit)}</span>{' '}
            · <span className="nowrap">hips {toUnit(body.hips, unit)}</span>
          </p>
        )}

        <p className="figure-hint">
          {dressedCount === 0 ? 'Tap your pieces to paste them onto the figure.' : 'Tap a piece on the figure to take it off.'}
        </p>

        {naming ? (
          <form
            className="save-form"
            onSubmit={(e) => {
              e.preventDefault()
              void saveLook(false)
            }}
          >
            <label className="field-label" htmlFor="look-name">
              Name this look <span className="field-hint">optional</span>
            </label>
            <div className="field-input">
              <input
                id="look-name"
                ref={lookNameRef}
                value={lookName}
                maxLength={60}
                placeholder={`Look ${outfitCount + 1}`}
                autoComplete="off"
                onChange={(e) => setLookName(e.currentTarget.value)}
              />
            </div>
            <p className="field-label" id="occasion-label">
              Occasion <span className="field-hint">optional</span>
            </p>
            <div className="occasions occasions--compact" role="group" aria-labelledby="occasion-label">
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
            <label className="field-label" htmlFor="look-folder">
              Folder <span className="field-hint">optional</span>
            </label>
            <select
              id="look-folder"
              className="piece-move folder-select"
              value={folderId}
              onChange={(e) => setFolderId(e.currentTarget.value)}
            >
              <option value="">No folder</option>
              {folders.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
              <option value="new">New folder…</option>
            </select>
            {folderId === 'new' && (
              <div className="field-input">
                <label className="sr-only" htmlFor="look-new-folder">
                  New folder name
                </label>
                <input
                  id="look-new-folder"
                  value={newFolderName}
                  maxLength={40}
                  placeholder="e.g. Date night"
                  onChange={(e) => setNewFolderName(e.currentTarget.value)}
                />
              </div>
            )}
            {!profile && (
              <>
                <label className="field-label" htmlFor="your-name">
                  Your name <span className="field-hint">shown if you publish</span>
                </label>
                <div className="field-input">
                  <input
                    id="your-name"
                    placeholder="How people will see you"
                    value={yourName}
                    maxLength={40}
                    autoComplete="name"
                    aria-invalid={nameError ? true : undefined}
                    aria-describedby={nameError ? 'your-name-err' : undefined}
                    onChange={(e) => {
                      setYourName(e.currentTarget.value)
                      setNameError(null)
                    }}
                  />
                </div>
                {nameError && (
                  <p id="your-name-err" className="field-error">
                    {nameError}
                  </p>
                )}
              </>
            )}
            <div className="save-actions">
              <button type="submit" className="btn btn--line">
                Save
              </button>
              <button type="button" className="btn btn--ink" onClick={() => void saveLook(true)}>
                Save &amp; publish
              </button>
              <button type="button" className="text-btn" onClick={() => setNaming(false)}>
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <div className="figure-actions">
            <button type="button" className="btn btn--ink" disabled={dressedCount === 0} onClick={openSave}>
              Save look
            </button>
            {dressedCount > 0 && (
              <button
                type="button"
                className="btn btn--line"
                onClick={() => {
                  setDressing({})
                  setSavedNote(null)
                }}
              >
                Clear
              </button>
            )}
            <p className="hand saved-note" aria-live="polite">
              {savedNote}
            </p>
            {savedNote && (
              <Link to={justPublished ? '/looks' : '/profile'} className="text-btn">
                {justPublished ? 'See it in Looks' : 'See your looks'}
              </Link>
            )}
          </div>
        )}
      </section>

      <div className="dock" data-hidden={figureInView || dressedCount === 0} inert={figureInView || dressedCount === 0 || undefined}>
        <span className="dock-count">
          {dressedCount} on the figure
        </span>
        <a className="dock-link" href="#figure">
          View figure
        </a>
        <button
          type="button"
          className="btn btn--paper"
          disabled={dressedCount === 0}
          onClick={() => {
            figureRef.current?.scrollIntoView({ behavior: 'smooth' })
            openSave()
          }}
        >
          Save look
        </button>
      </div>
    </div>
  )
}
