// Wardrobe data: categories, outfit slots, and your pieces and looks in Supabase.

import type { Database } from './database.types'
import { PHOTO_BUCKET, signedPhotoUrls, supabase, userId } from './supabase'

export type CategoryId =
  | 'tops'
  | 'bottoms'
  | 'dresses'
  | 'outerwear'
  | 'shoes'
  | 'accessories'

export type SlotId = 'top' | 'bottom' | 'dress' | 'layer' | 'shoes' | 'extra'

export type Category = {
  id: CategoryId
  label: string
  /** Singular noun for copy such as "Add a top". */
  one: string
  slot: SlotId
}

export const CATEGORIES: Category[] = [
  { id: 'tops', label: 'Tops', one: 'a top', slot: 'top' },
  { id: 'bottoms', label: 'Bottoms', one: 'bottoms', slot: 'bottom' },
  { id: 'dresses', label: 'Dresses', one: 'a dress', slot: 'dress' },
  { id: 'outerwear', label: 'Outerwear', one: 'a layer', slot: 'layer' },
  { id: 'shoes', label: 'Shoes', one: 'shoes', slot: 'shoes' },
  { id: 'accessories', label: 'Accessories', one: 'an accessory', slot: 'extra' },
]

export const categoryById = (id: CategoryId) =>
  CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[0]

export const SLOT_LABELS: Record<SlotId, string> = {
  top: 'Top',
  bottom: 'Bottom',
  dress: 'Dress',
  layer: 'Layer',
  shoes: 'Shoes',
  extra: 'Extra',
}

export type Piece = {
  id: string
  category: CategoryId
  /** Where the photo is in Supabase Storage: "<owner id>/<piece id>.jpg". */
  imagePath: string
  /** Optional photo of the back, shown when the figure turns around. */
  backPath?: string
  createdAt: number
  /** Sample pieces come from the drawn sample wardrobe and can be removed in one go. */
  sample?: boolean
  label?: string
  /** Where it's from, in the owner's words: a shop, secondhand, a gift. */
  from?: string
}

export type Outfit = {
  id: string
  slots: Partial<Record<SlotId, string>>
  createdAt: number
  name?: string
  /** Published looks appear in everyone's Looks feed. */
  published?: boolean
  publishedAt?: number
  occasion?: string
}

export type Dressing = Partial<Record<SlotId, string>>

/** Put a piece on the form; a dress replaces top and bottom, and the reverse. */
export function dress(current: Dressing, slot: SlotId, pieceId: string): Dressing {
  const next = { ...current }
  if (next[slot] === pieceId) {
    delete next[slot]
    return next
  }
  if (slot === 'dress') {
    delete next.top
    delete next.bottom
  }
  if (slot === 'top' || slot === 'bottom') delete next.dress
  next[slot] = pieceId
  return next
}

// ---------- Database (Supabase) ----------
// Every query is also limited by Row Level Security: you only ever get your own private rows.

type PieceRow = Database['public']['Tables']['pieces']['Row']

const toPiece = (r: PieceRow): Piece => ({
  id: r.id,
  category: r.category as CategoryId,
  imagePath: r.image_path,
  backPath: r.back_image_path ?? undefined,
  createdAt: Date.parse(r.created_at),
  sample: r.is_sample || undefined,
  label: r.label ?? undefined,
  from: r.from_note ?? undefined,
})

/** Your own pieces (published looks can expose other people's pieces, so filter by owner). */
export async function listPieces(): Promise<Piece[]> {
  const uid = await userId()
  const { data, error } = await supabase.from('pieces').select('*').eq('owner_id', uid).order('created_at')
  if (error) throw error
  return data.map(toPiece)
}

/** Upload the photo to your folder in Storage, then record the piece. */
export async function addPiece(input: { category: CategoryId; image: Blob; label?: string; sample?: boolean }): Promise<Piece> {
  const uid = await userId()
  const id = newId()
  const path = `${uid}/${id}.jpg`
  const up = await supabase.storage.from(PHOTO_BUCKET).upload(path, input.image, { contentType: 'image/jpeg' })
  if (up.error) throw up.error
  const { data, error } = await supabase
    .from('pieces')
    .insert({ id, owner_id: uid, category: input.category, image_path: path, label: input.label ?? null, is_sample: !!input.sample })
    .select()
    .single()
  if (error) {
    await supabase.storage.from(PHOTO_BUCKET).remove([path])
    throw error
  }
  return toPiece(data)
}

export async function updatePiece(p: Piece) {
  const { error } = await supabase
    .from('pieces')
    .update({ category: p.category, label: p.label ?? null, from_note: p.from ?? null })
    .eq('id', p.id)
  if (error) throw error
}

/** Remove the piece (it also leaves any look it was in) and its photo. */
export async function deletePieces(pieces: Piece[]) {
  if (pieces.length === 0) return
  const { error } = await supabase.from('pieces').delete().in('id', pieces.map((p) => p.id))
  if (error) throw error
  await supabase.storage.from(PHOTO_BUCKET).remove(pieces.flatMap((p) => (p.backPath ? [p.imagePath, p.backPath] : [p.imagePath])))
}

/** Add or replace the photo of a piece's back. */
export async function setBackPhoto(piece: Piece, image: Blob): Promise<Piece> {
  const uid = await userId()
  // A new name each time, so a replaced photo never shows from a cached link.
  const path = `${uid}/${piece.id}-back-${Date.now().toString(36)}.jpg`
  const up = await supabase.storage.from(PHOTO_BUCKET).upload(path, image, { contentType: 'image/jpeg' })
  if (up.error) throw up.error
  const { error } = await supabase.from('pieces').update({ back_image_path: path }).eq('id', piece.id)
  if (error) {
    await supabase.storage.from(PHOTO_BUCKET).remove([path])
    throw error
  }
  if (piece.backPath) await supabase.storage.from(PHOTO_BUCKET).remove([piece.backPath])
  return { ...piece, backPath: path }
}

export async function removeBackPhoto(piece: Piece): Promise<Piece> {
  if (!piece.backPath) return piece
  const { error } = await supabase.from('pieces').update({ back_image_path: null }).eq('id', piece.id)
  if (error) throw error
  await supabase.storage.from(PHOTO_BUCKET).remove([piece.backPath])
  return { ...piece, backPath: undefined }
}

type LookRow = Database['public']['Tables']['looks']['Row'] & { look_pieces: { slot: string; piece_id: string }[] }

const toOutfit = (r: LookRow): Outfit => ({
  id: r.id,
  name: r.name,
  occasion: r.occasion ?? undefined,
  createdAt: Date.parse(r.created_at),
  published: r.published,
  publishedAt: r.published_at ? Date.parse(r.published_at) : undefined,
  slots: Object.fromEntries(r.look_pieces.map((lp) => [lp.slot, lp.piece_id])),
})

/** Your own looks, newest first. */
export async function listOutfits(): Promise<Outfit[]> {
  const uid = await userId()
  const { data, error } = await supabase
    .from('looks')
    .select('*, look_pieces(slot, piece_id)')
    .eq('owner_id', uid)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data.map(toOutfit)
}

export async function addOutfit(o: Outfit) {
  const uid = await userId()
  const { error } = await supabase.from('looks').insert({
    id: o.id,
    owner_id: uid,
    name: o.name ?? 'Untitled look',
    occasion: o.occasion ?? null,
    published: !!o.published,
    published_at: o.publishedAt ? new Date(o.publishedAt).toISOString() : null,
    created_at: new Date(o.createdAt).toISOString(),
  })
  if (error) throw error
  const slots = Object.entries(o.slots).filter(([, pid]) => pid)
  if (slots.length > 0) {
    const res = await supabase.from('look_pieces').insert(slots.map(([slot, piece_id]) => ({ look_id: o.id, slot, piece_id: piece_id as string })))
    if (res.error) {
      await supabase.from('looks').delete().eq('id', o.id)
      throw res.error
    }
  }
}

export async function setOutfitPublished(o: Outfit, publish: boolean): Promise<Outfit> {
  const publishedAt = publish ? Date.now() : o.publishedAt
  const { error } = await supabase
    .from('looks')
    .update({ published: publish, published_at: publishedAt ? new Date(publishedAt).toISOString() : null })
    .eq('id', o.id)
  if (error) throw error
  return { ...o, published: publish, publishedAt }
}

export async function deleteOutfit(id: string) {
  const { error } = await supabase.from('looks').delete().eq('id', id)
  if (error) throw error
}

type Photographed = { id: string; imagePath: string; backPath?: string }

/** Short-lived photo links for pieces, keyed by piece id: fronts, and backs where there is one. */
export async function pieceUrls(pieces: Photographed[]): Promise<{ front: Map<string, string>; back: Map<string, string> }> {
  const byPath = await signedPhotoUrls(pieces.flatMap((p) => (p.backPath ? [p.imagePath, p.backPath] : [p.imagePath])))
  const front = new Map<string, string>()
  const back = new Map<string, string>()
  for (const p of pieces) {
    const f = byPath.get(p.imagePath)
    if (f) front.set(p.id, f)
    const b = p.backPath ? byPath.get(p.backPath) : undefined
    if (b) back.set(p.id, b)
  }
  return { front, back }
}

// ---------- Photos ----------

const MAX_EDGE = 1200

/** Decode a photo and shrink it so uploads stay small and quick. */
export async function preparePhoto(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height))
  const w = Math.round(bitmap.width * scale)
  const h = Math.round(bitmap.height * scale)
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('canvas')
  ctx.drawImage(bitmap, 0, 0, w, h)
  bitmap.close()
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('encode'))), 'image/jpeg', 0.86),
  )
}

export const newId = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`

// ---------- Sample wardrobe ----------

type SampleManifest = { items: { file: string; category: CategoryId; label: string }[] }

/** Hand-drawn sample pieces (public/samples) that show a new user how the wardrobe works. */
export async function sampleManifest(): Promise<SampleManifest | null> {
  try {
    const res = await fetch('/samples/manifest.json')
    if (!res.ok) return null
    const m = (await res.json()) as SampleManifest
    return Array.isArray(m.items) && m.items.length > 0 ? m : null
  } catch {
    return null
  }
}

/** Turn a drawn sample into a JPEG so it crops and fills exactly like an uploaded photo. */
function rasterize(url: string): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => {
      const w = img.naturalWidth || 800
      const h = img.naturalHeight || 1000
      const canvas = document.createElement('canvas')
      canvas.width = w
      canvas.height = h
      const ctx = canvas.getContext('2d')
      if (!ctx) return reject(new Error('canvas'))
      ctx.drawImage(img, 0, 0, w, h)
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('encode'))), 'image/jpeg', 0.9)
    }
    img.onerror = () => reject(new Error(url))
    img.src = url
  })
}

export async function loadSamples(manifest: SampleManifest): Promise<Piece[]> {
  const pieces: Piece[] = []
  for (const item of manifest.items) {
    const image = await rasterize(item.file)
    pieces.push(await addPiece({ category: item.category, image, label: item.label, sample: true }))
  }
  return pieces
}
