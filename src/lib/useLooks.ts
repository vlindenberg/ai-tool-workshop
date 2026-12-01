import { useEffect, useState } from 'react'
import { STANDARD, loadMeasurements } from './body'
import type { Measurements } from './body'
import { COMMUNITY_LOOKS } from './community'
import { garmentUrls } from './garments'
import { loadFolders, newFolderId, saveFolders, toggleInFolder } from './folders'
import type { Folder } from './folders'
import { loadFollowing, loadLikes, loadProfile, saveFollowing, saveLikes } from './profile'
import type { Profile } from './profile'
import { listOutfits, listPieces } from './wardrobe'
import type { Outfit, Piece } from './wardrobe'

/** Everything the Looks and Profile pages read: your looks and pieces, the demo garments, likes. */
export function useLooks() {
  const [pieces, setPieces] = useState<Piece[]>([])
  const [outfits, setOutfits] = useState<Outfit[]>([])
  const [pieceUrls, setPieceUrls] = useState<Map<string, string>>(new Map())
  const [demoUrls, setDemoUrls] = useState<Map<string, string>>(new Map())
  const [profile, setProfile] = useState<Profile | null>(null)
  const [body, setBody] = useState<Measurements>(STANDARD)
  const [likes, setLikes] = useState<Set<string>>(new Set())
  const [loaded, setLoaded] = useState(false)
  const [following, setFollowing] = useState<Set<string>>(new Set())
  const [folders, setFolders] = useState<Folder[]>([])

  useEffect(() => {
    setProfile(loadProfile())
    setBody(loadMeasurements() ?? STANDARD)
    setLikes(loadLikes())
    setFollowing(loadFollowing())
    setFolders(loadFolders())
    let made: string[] = []
    Promise.all([listPieces(), listOutfits()])
      .then(([p, o]) => {
        setPieces(p)
        setOutfits(o.sort((a, b) => b.createdAt - a.createdAt))
        const m = new Map(p.map((x) => [x.id, URL.createObjectURL(x.image)]))
        made = [...m.values()]
        setPieceUrls(m)
      })
      .catch(() => {})
      .finally(() => setLoaded(true))
    void garmentUrls(COMMUNITY_LOOKS.flatMap((l) => Object.values(l.dressing) as string[])).then(setDemoUrls)
    return () => made.forEach((u) => URL.revokeObjectURL(u))
  }, [])

  const toggleLike = (id: string) => {
    setLikes((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      saveLikes(next)
      return next
    })
  }

  const toggleFollow = (handle: string) => {
    setFollowing((prev) => {
      const next = new Set(prev)
      if (next.has(handle)) next.delete(handle)
      else next.add(handle)
      saveFollowing(next)
      return next
    })
  }

  const updateFolders = (next: Folder[]) => {
    saveFolders(next)
    setFolders(next)
  }
  const toggleFolder = (folderId: string, lookId: string) => updateFolders(toggleInFolder(folders, folderId, lookId))
  const createFolder = (name: string, lookId?: string) => {
    const f: Folder = { id: newFolderId(), name: name.trim().slice(0, 40), lookIds: lookId ? [lookId] : [] }
    updateFolders([...folders, f])
    return f
  }
  const deleteFolder = (folderId: string) => updateFolders(folders.filter((f) => f.id !== folderId))
  /** Take a deleted look out of every folder. */
  const forgetLook = (lookId: string) =>
    updateFolders(folders.map((f) => ({ ...f, lookIds: f.lookIds.filter((x) => x !== lookId) })))

  return { folders, toggleFolder, createFolder, deleteFolder, forgetLook, following, toggleFollow, pieces, outfits, setOutfits, pieceUrls, demoUrls, profile, setProfile, body, likes, toggleLike, loaded }
}
