// Wardrobe data: categories, outfit slots, and browser storage (IndexedDB).
// Pieces stay on this device until accounts are decided (see PRODUCT.md).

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
  image: Blob
  createdAt: number
  /** Sample pieces come from the local sample wardrobe and can be removed in one go. */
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
  /** Published looks appear in the Looks feed (on this device until accounts exist). */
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

// ---------- IndexedDB ----------

const DB_NAME = 'wardrobe'
const DB_VERSION = 1

let dbPromise: Promise<IDBDatabase> | null = null

function openDb(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION)
    req.onupgradeneeded = () => {
      const db = req.result
      if (!db.objectStoreNames.contains('pieces')) db.createObjectStore('pieces', { keyPath: 'id' })
      if (!db.objectStoreNames.contains('outfits')) db.createObjectStore('outfits', { keyPath: 'id' })
    }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => {
      dbPromise = null
      reject(req.error)
    }
  })
  return dbPromise
}

function run<T>(store: 'pieces' | 'outfits', mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest): Promise<T> {
  return openDb().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const tx = db.transaction(store, mode)
        const req = fn(tx.objectStore(store))
        tx.oncomplete = () => resolve(req.result as T)
        tx.onerror = () => reject(tx.error)
        tx.onabort = () => reject(tx.error)
      }),
  )
}

export const listPieces = () =>
  run<Piece[]>('pieces', 'readonly', (s) => s.getAll()).then((all) =>
    all.sort((a, b) => a.createdAt - b.createdAt),
  )
export const putPiece = (p: Piece) => run('pieces', 'readwrite', (s) => s.put(p))
export const deletePiece = (id: string) => run('pieces', 'readwrite', (s) => s.delete(id))
export const listOutfits = () => run<Outfit[]>('outfits', 'readonly', (s) => s.getAll())
export const putOutfit = (o: Outfit) => run('outfits', 'readwrite', (s) => s.put(o))
export const deleteOutfit = (id: string) => run('outfits', 'readwrite', (s) => s.delete(id))

// ---------- Photos ----------

const MAX_EDGE = 1200

/** Decode a photo and shrink it so a whole closet fits in browser storage. */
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
  const now = Date.now()
  const pieces = await Promise.all(
    manifest.items.map(async (item, i) => {
      const piece: Piece = {
        id: `sample-${i}`,
        category: item.category,
        image: await rasterize(item.file),
        createdAt: now + i,
        sample: true,
        label: item.label,
      }
      await putPiece(piece)
      return piece
    }),
  )
  return pieces
}
