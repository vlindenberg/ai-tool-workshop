import { Link, createFileRoute } from '@tanstack/react-router'
import { usePostHog } from '@posthog/react'
import { useCallback, useEffect, useId, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { Croquis, useTurn } from '../components/Croquis'
import { CameraIcon, PlusIcon, TickIcon, TrashIcon } from '../components/icons'
import { MeasurementsPanel } from '../components/MeasurementsPanel'
import { SiteNav } from '../components/SiteNav'
import { createFolder, loadFolders, setInFolder } from '../lib/folders'
import type { Folder } from '../lib/folders'
import { OCCASIONS } from '../lib/occasions'
import { handleFrom, loadProfile, saveProfile } from '../lib/profile'
import type { Profile } from '../lib/profile'
import { STANDARD, loadMeasurements, loadUnit, saveMeasurements, saveUnit, toUnit } from '../lib/body'
import type { Measurements, Unit } from '../lib/body'
import {
  CATEGORIES,
  addOutfit,
  addPiece,
  categoryById,
  deletePieces,
  dress,
  removeBackPhoto,
  setBackPhoto,
  listOutfits,
  listPieces,
  loadSamples,
  newId,
  pieceUrls,
  sampleManifest,
  preparePhoto,
  updatePiece,
} from '../lib/wardrobe'
import type { CategoryId, Dressing, Piece, SlotId } from '../lib/wardrobe'

export const Route = createFileRoute('/')({ component: WardrobePage })

function WardrobePage() {
  const posthog = usePostHog()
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
  const [backUrls, setBackUrls] = useState<Map<string, string>>(new Map())
  const fileInput = useRef<HTMLInputElement>(null)
  const backInput = useRef<HTMLInputElement>(null)
  const [backFor, setBackFor] = useState<Piece | null>(null)
  const [backBusy, setBackBusy] = useState<string | null>(null)
  const turn = useTurn()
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

  const [saveError, setSaveError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    loadProfile().then(setProfile).catch(() => setStorageError(true))
    loadFolders().then(setFolders).catch(() => setStorageError(true))
  }, [])

  useEffect(() => {
    void sampleManifest().then(setManifest)
  }, [])
  const [body, setBody] = useState<Measurements | null>(null)
  const [unit, setUnit] = useState<Unit>('cm')
  const [measuring, setMeasuring] = useState(false)
  const measureId = useId()

  useEffect(() => {
    loadMeasurements().then(setBody).catch(() => setStorageError(true))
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

  // One link per photo: fresh uploads show from this device, the rest are signed links to Storage.
  useEffect(() => {
    const missing = pieces.filter((p) => !urls.has(p.id))
    const gone = [...urls.keys()].filter((id) => !pieces.some((p) => p.id === id))
    if (gone.length > 0) {
      setUrls((prev) => {
        const next = new Map(prev)
        for (const id of gone) {
          const u = next.get(id)
          if (u?.startsWith('blob:')) URL.revokeObjectURL(u)
          next.delete(id)
        }
        return next
      })
    }
    if (missing.length > 0) {
      void pieceUrls(missing)
        .then((m) => {
          setUrls((prev) => new Map([...prev, ...m.front]))
          setBackUrls((prev) => new Map([...prev, ...m.back]))
        })
        .catch(() => setStorageError(true))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
          const piece = await addPiece({ category: open, image })
          setUrls((prev) => new Map(prev).set(piece.id, URL.createObjectURL(image)))
          setPieces((ps) => [...ps, piece])
        } catch {
          failed++
        } finally {
          setPending((n) => n - 1)
        }
      }
      const addedCount = list.length - failed
      if (addedCount > 0) {
        posthog.capture('wardrobe_photos_added', {
          category: open,
          added_count: addedCount,
        })
        posthog.logger.info('wardrobe photos added', {
          category: open,
          added_count: addedCount,
        })
      }
      if (failed > 0) {
        setUploadError(
          failed === list.length && list.length === 1
            ? "That photo couldn't be added. Try a JPG or PNG, and check your connection."
            : `${failed} of ${list.length} photos couldn't be added. Try JPG or PNG, and check your connection.`,
        )
      }
    },
    [open, posthog],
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
    await updatePiece(moved)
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
    await updatePiece(next)
    setPieces((ps) => ps.map((p) => (p.id === piece.id ? next : p)))
  }

  const pickBack = (piece: Piece) => {
    setBackFor(piece)
    backInput.current?.click()
  }

  const addBack = async (file: File | undefined) => {
    const piece = backFor
    setBackFor(null)
    if (!file || !piece) return
    setUploadError(null)
    setBackBusy(piece.id)
    try {
      const image = await preparePhoto(file)
      const next = await setBackPhoto(piece, image)
      setPieces((ps) => ps.map((p) => (p.id === piece.id ? next : p)))
      setBackUrls((prev) => new Map(prev).set(piece.id, URL.createObjectURL(image)))
    } catch {
      setUploadError("The back photo couldn't be added. Try a JPG or PNG, and check your connection.")
    } finally {
      setBackBusy(null)
    }
  }

  const removeBack = async (piece: Piece) => {
    try {
      const next = await removeBackPhoto(piece)
      setPieces((ps) => ps.map((p) => (p.id === piece.id ? next : p)))
      setBackUrls((prev) => {
        const m = new Map(prev)
        m.delete(piece.id)
        return m
      })
    } catch {
      setUploadError("The back photo couldn't be removed. Try again.")
    }
  }

  const removePiece = async (piece: Piece) => {
    await deletePieces([piece])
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
    if (dressedCount === 0 || saving) return
    setSaveError(null)
    setSaving(true)
    try {
      if (publish && !profile) {
        const name = yourName.trim()
        if (!name) {
          setNameError('Add your name so people know whose look it is.')
          return
        }
        await saveProfile({ name, handle: handleFrom(name), bio: '' })
        setProfile(await loadProfile())
      }
      const n = outfitCount + 1
      const now = Date.now()
      const lookId = newId()
      await addOutfit({
        id: lookId,
        occasion: occasion ?? undefined,
        slots: dressing,
        createdAt: now,
        name: lookName.trim() || `Look ${n}`,
        published: publish,
        publishedAt: publish ? now : undefined,
      })
      if (folderId === 'new' && newFolderName.trim()) {
        const f = await createFolder(newFolderName)
        await setInFolder(f.id, lookId, false, true)
        setFolders((prev) => [...prev, { ...f, lookIds: [lookId] }])
      } else if (folderId && folderId !== 'new') {
        await setInFolder(folderId, lookId, false, true)
        setFolders((prev) => prev.map((f) => (f.id === folderId ? { ...f, lookIds: [...f.lookIds, lookId] } : f)))
      }
      setOutfitCount(n)
      setNaming(false)
      setLookName('')
      setOccasion(null)
      setNewFolderName('')
      setFolderId('')
      posthog.capture('look_saved', {
        published: publish,
        piece_count: dressedCount,
        has_occasion: Boolean(occasion),
        saved_to_folder: Boolean(folderId),
      })
      posthog.logger.info('look saved', {
        published: publish,
        piece_count: dressedCount,
        has_occasion: Boolean(occasion),
        saved_to_folder: Boolean(folderId),
      })
      setJustPublished(publish)
      setSavedNote(publish ? 'published to Looks' : n === 1 ? 'saved: your first look' : `saved: ${n} looks so far`)
    } catch (err) {
      console.error(err)
      setSaveError("The look couldn't be saved. Check your connection and try again.")
    } finally {
      setSaving(false)
    }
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
      posthog.capture('sample_wardrobe_loaded', { piece_count: added.length })
    } catch {
      setUploadError("The sample pieces couldn't be loaded. Try again in a moment.")
    } finally {
      setLoadingSamples(false)
    }
  }

  const removeSamples = async () => {
    const samples = pieces.filter((p) => p.sample)
    await deletePieces(samples)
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
          <input
            ref={backInput}
            type="file"
            accept="image/*"
            hidden
            onChange={(e) => {
              void addBack(e.currentTarget.files?.[0])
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
              Your wardrobe couldn't be reached. Check your connection and reload the page.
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
                  {editing && (
                    <div className="piece-back">
                      {backBusy === piece.id ? (
                        <span className="piece-back-on">Adding back photo…</span>
                      ) : piece.backPath ? (
                        <>
                          <span className="piece-back-on">
                            <TickIcon />
                            Back photo
                          </span>
                          <button type="button" className="text-btn" onClick={() => void removeBack(piece)}>
                            Remove<span className="sr-only"> the back photo</span>
                          </button>
                        </>
                      ) : (
                        <button type="button" className="text-btn" onClick={() => pickBack(piece)}>
                          Add back photo
                        </button>
                      )}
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
          <div className="figure-tools">
            <button type="button" className="text-btn" onClick={turn.turn}>
              {turn.back ? 'Show the front' : 'Turn around'}
            </button>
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
              saveMeasurements(m, unit)
                .then(() => posthog.capture('measurements_saved', { has_measurements: Boolean(m), unit }))
                .catch(() => setStorageError(true))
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
            back={turn.back}
            backUrls={backUrls}
            turning={turn.turning}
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
            {saveError && (
              <p className="field-error" role="alert">
                {saveError}
              </p>
            )}
            <div className="save-actions">
              <button type="submit" className="btn btn--line" disabled={saving}>
                Save
              </button>
              <button type="button" className="btn btn--ink" disabled={saving} onClick={() => void saveLook(true)}>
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
