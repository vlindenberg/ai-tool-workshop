import { usePostHog } from '@posthog/react'
import { useEffect, useState } from 'react'
import { STANDARD, loadMeasurements } from './body'
import type { Measurements } from './body'
import { COMMUNITY_LOOKS, lookById, personByHandle } from './community'
import { listPublished } from './feed'
import type { PieceInfo, PublishedLook } from './feed'
import { garmentUrls } from './garments'
import { createFolder as createFolderRow, deleteFolder as deleteFolderRow, loadFolders, setInFolder, toggleInFolder } from './folders'
import type { Folder } from './folders'
import { loadFollowing, loadLikes, loadProfile, setFollow, setLike } from './profile'
import type { Profile } from './profile'
import { listOutfits, listPieces, pieceUrls as signPieceUrls } from './wardrobe'
import type { Outfit, Piece } from './wardrobe'

const isDemoLook = (id: string) => !!lookById(id)
const isDemoPerson = (key: string) => !!personByHandle(key)

/** Everything the Looks and Profile pages read: your looks and pieces, everyone's published looks, the demo garments, likes. */
export function useLooks() {
  const posthog = usePostHog()
  const [pieces, setPieces] = useState<Piece[]>([])
  const [outfits, setOutfits] = useState<Outfit[]>([])
  const [published, setPublished] = useState<PublishedLook[]>([])
  const [pieceInfo, setPieceInfo] = useState<Map<string, PieceInfo>>(new Map())
  const [pieceUrls, setPieceUrls] = useState<Map<string, string>>(new Map())
  const [backUrls, setBackUrls] = useState<Map<string, string>>(new Map())
  const [demoUrls, setDemoUrls] = useState<Map<string, string>>(new Map())
  const [profile, setProfile] = useState<Profile | null>(null)
  const [body, setBody] = useState<Measurements>(STANDARD)
  const [likes, setLikes] = useState<Set<string>>(new Set())
  const [likeCounts, setLikeCounts] = useState<Map<string, number>>(new Map())
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(false)
  const [following, setFollowing] = useState<Set<string>>(new Set())
  const [folders, setFolders] = useState<Folder[]>([])

  useEffect(() => {
    let live = true
    void (async () => {
      try {
        const [me, m, lk, fl, fo, p, o, pub] = await Promise.all([
          loadProfile(),
          loadMeasurements(),
          loadLikes(),
          loadFollowing(),
          loadFolders(),
          listPieces(),
          listOutfits(),
          listPublished(),
        ])
        const info = new Map<string, PieceInfo>()
        for (const look of pub) for (const x of look.pieces) info.set(x.id, x)
        for (const x of p) info.set(x.id, { id: x.id, category: x.category, imagePath: x.imagePath, backPath: x.backPath, label: x.label, from: x.from })
        const urls = await signPieceUrls([...info.values()])
        if (!live) return
        setProfile(me)
        setBody(m ?? STANDARD)
        setLikes(lk)
        setFollowing(fl)
        setFolders(fo)
        setPieces(p)
        setOutfits(o)
        setPublished(pub)
        setLikeCounts(new Map(pub.map((l) => [l.id, l.likesCount])))
        setPieceInfo(info)
        setPieceUrls(urls.front)
        setBackUrls(urls.back)
      } catch (err) {
        console.error(err)
        if (live) setFailed(true)
      } finally {
        if (live) setLoaded(true)
      }
    })()
    void garmentUrls(COMMUNITY_LOOKS.flatMap((l) => Object.values(l.dressing) as string[])).then((u) => live && setDemoUrls(u))
    return () => {
      live = false
    }
  }, [])

  const toggleLike = (id: string) => {
    const on = !likes.has(id)
    const flip = (yes: boolean) => {
      setLikes((prev) => {
        const next = new Set(prev)
        if (yes) next.add(id)
        else next.delete(id)
        return next
      })
      setLikeCounts((prev) => (prev.has(id) ? new Map(prev).set(id, Math.max(0, (prev.get(id) ?? 0) + (yes ? 1 : -1))) : prev))
    }
    const lookSource = isDemoLook(id) ? 'demo' : 'member'
    flip(on)
    setLike(id, lookSource === 'demo', on)
      .then(() => posthog.capture('look_reaction_changed', { liked: on, look_source: lookSource }))
      .catch((err) => {
        console.error(err)
        flip(!on)
      })
  }

  /** Follow a real person by profile id, or a demo person by handle. */
  const toggleFollow = (key: string) => {
    const on = !following.has(key)
    const flip = (yes: boolean) =>
      setFollowing((prev) => {
        const next = new Set(prev)
        if (yes) next.add(key)
        else next.delete(key)
        return next
      })
    const personSource = isDemoPerson(key) ? 'demo' : 'member'
    flip(on)
    setFollow(key, personSource === 'demo', on)
      .then(() => posthog.capture('follow_status_changed', { following: on, person_source: personSource }))
      .catch((err) => {
        console.error(err)
        flip(!on)
      })
  }

  const toggleFolder = (folderId: string, lookId: string) => {
    const on = !folders.find((f) => f.id === folderId)?.lookIds.includes(lookId)
    const lookSource = isDemoLook(lookId) ? 'demo' : 'member'
    setFolders((prev) => toggleInFolder(prev, folderId, lookId))
    setInFolder(folderId, lookId, lookSource === 'demo', on)
      .then(() => posthog.capture('folder_membership_changed', { added: on, look_source: lookSource }))
      .catch((err) => {
        console.error(err)
        setFolders((prev) => toggleInFolder(prev, folderId, lookId))
      })
  }
  const createFolder = async (name: string, lookId?: string): Promise<Folder> => {
    const f = await createFolderRow(name)
    if (lookId) await setInFolder(f.id, lookId, isDemoLook(lookId), true)
    const made = { ...f, lookIds: lookId ? [lookId] : [] }
    setFolders((prev) => [...prev, made])
    posthog.capture('folder_created', { contains_look: Boolean(lookId) })
    return made
  }
  const deleteFolder = (folderId: string) => {
    setFolders((prev) => prev.filter((f) => f.id !== folderId))
    deleteFolderRow(folderId)
      .then(() => posthog.capture('folder_deleted'))
      .catch(console.error)
  }
  /** Take a deleted look out of every folder (the database already did). */
  const forgetLook = (lookId: string) => {
    setFolders((prev) => prev.map((f) => ({ ...f, lookIds: f.lookIds.filter((x) => x !== lookId) })))
    setPublished((prev) => prev.filter((l) => l.id !== lookId))
  }

  /** Keep the feed in step when you publish or unpublish one of your looks here. */
  const syncOwn = (o: Outfit) => {
    setPublished((prev) => {
      const rest = prev.filter((l) => l.id !== o.id)
      if (!o.published || !profile) return rest
      const mine: PublishedLook = {
        id: o.id,
        name: o.name ?? 'Untitled look',
        occasion: o.occasion,
        publishedAt: o.publishedAt ?? o.createdAt,
        likesCount: likeCounts.get(o.id) ?? 0,
        author: { id: profile.id, name: profile.name, handle: profile.handle },
        slots: o.slots,
        pieces: [],
      }
      return [mine, ...rest].sort((a, b) => b.publishedAt - a.publishedAt)
    })
  }

  const likeCount = (id: string) => likeCounts.get(id) ?? 0

  return {
    folders,
    toggleFolder,
    createFolder,
    deleteFolder,
    forgetLook,
    following,
    toggleFollow,
    pieces,
    outfits,
    setOutfits,
    syncOwn,
    published,
    pieceInfo,
    pieceUrls,
    backUrls,
    demoUrls,
    profile,
    setProfile,
    body,
    likes,
    likeCount,
    toggleLike,
    loaded,
    failed,
  }
}
