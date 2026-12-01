// Drawn garments for the demo community: the six sample drawings in public/samples,
// recoloured into variants and turned into images the croquis can paste.

import type { SlotId } from './wardrobe'

export type Garment = {
  id: string
  slot: SlotId
  label: string
  file: string
  /** Colour swaps applied to the drawing: original hex → new hex. */
  recolor?: Record<string, string>
}

const TOP = '/samples/top-stripe.svg'
const JEANS = '/samples/bottoms-jeans.svg'
const DRESS = '/samples/dress-slip.svg'
const JACKET = '/samples/outerwear-chore.svg'
const SHOES = '/samples/shoes-sneakers.svg'
const BAG = '/samples/accessory-bag.svg'

export const GARMENTS: Garment[] = [
  { id: 'top-navy', slot: 'top', label: 'navy striped top', file: TOP },
  { id: 'top-red', slot: 'top', label: 'red striped top', file: TOP, recolor: { '#26385E': '#B23A2E' } },
  { id: 'top-black', slot: 'top', label: 'black striped top', file: TOP, recolor: { '#F1ECE0': '#DAD7D0', '#26385E': '#1E1E1E' } },

  { id: 'jeans-indigo', slot: 'bottom', label: 'indigo jeans', file: JEANS },
  { id: 'jeans-black', slot: 'bottom', label: 'black jeans', file: JEANS, recolor: { '#34466B': '#2A2A2C', '#2B3B5C': '#1F1F21' } },
  { id: 'jeans-light', slot: 'bottom', label: 'light-wash jeans', file: JEANS, recolor: { '#34466B': '#8FA6C4', '#2B3B5C': '#7E96B5' } },

  { id: 'dress-green', slot: 'dress', label: 'green slip dress', file: DRESS },
  { id: 'dress-rust', slot: 'dress', label: 'rust slip dress', file: DRESS, recolor: { '#2F4A3A': '#9C4A2B', '#24392c': '#7E3A21' } },
  { id: 'dress-black', slot: 'dress', label: 'black slip dress', file: DRESS, recolor: { '#2F4A3A': '#222224', '#24392c': '#141415' } },

  { id: 'jacket-camel', slot: 'layer', label: 'camel chore jacket', file: JACKET },
  { id: 'jacket-olive', slot: 'layer', label: 'olive chore jacket', file: JACKET, recolor: { '#B08350': '#6E6B45', '#9A6F41': '#5D5A38', '#7d5a33': '#4B4930' } },
  { id: 'jacket-black', slot: 'layer', label: 'black chore jacket', file: JACKET, recolor: { '#B08350': '#2E2C2A', '#9A6F41': '#232120', '#7d5a33': '#151413' } },

  { id: 'shoes-white', slot: 'shoes', label: 'white sneakers', file: SHOES },
  { id: 'shoes-red', slot: 'shoes', label: 'white sneakers, red heel', file: SHOES, recolor: { '#26385E': '#B23A2E' } },
  { id: 'shoes-black', slot: 'shoes', label: 'black sneakers', file: SHOES, recolor: { '#F4F2EC': '#2C2C2C', '#FBFAF7': '#343434', '#26385E': '#121212' } },

  { id: 'bag-tan', slot: 'extra', label: 'tan shoulder bag', file: BAG },
  { id: 'bag-black', slot: 'extra', label: 'black shoulder bag', file: BAG, recolor: { '#B47A47': '#2B2A28', '#A06A3C': '#1E1D1C', '#8E5B34': '#1E1D1C' } },
  { id: 'bag-burgundy', slot: 'extra', label: 'burgundy shoulder bag', file: BAG, recolor: { '#B47A47': '#6E2633', '#A06A3C': '#5A1E29', '#8E5B34': '#4A1822' } },
]

export const garmentById = (id: string) => GARMENTS.find((g) => g.id === id)

// ---------- Turning drawings into pasteable images ----------

const cache = new Map<string, Promise<string>>()

function toImageUrl(svgText: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const svgUrl = URL.createObjectURL(new Blob([svgText], { type: 'image/svg+xml' }))
    const img = new Image()
    img.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = img.naturalWidth || 800
      canvas.height = img.naturalHeight || 1000
      const ctx = canvas.getContext('2d')
      if (!ctx) return reject(new Error('canvas'))
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
      URL.revokeObjectURL(svgUrl)
      canvas.toBlob((b) => (b ? resolve(URL.createObjectURL(b)) : reject(new Error('encode'))), 'image/jpeg', 0.88)
    }
    img.onerror = () => reject(new Error('svg'))
    img.src = svgUrl
  })
}

/** One image URL per garment, made once per visit and shared by every page. */
export function garmentUrl(g: Garment): Promise<string> {
  let p = cache.get(g.id)
  if (!p) {
    p = fetch(g.file)
      .then((r) => r.text())
      .then((text) => {
        let out = text
        for (const [from, to] of Object.entries(g.recolor ?? {})) out = out.split(from).join(to)
        return toImageUrl(out)
      })
    cache.set(g.id, p)
  }
  return p
}

export async function garmentUrls(ids: string[]): Promise<Map<string, string>> {
  const unique = [...new Set(ids)]
  const pairs = await Promise.all(
    unique.map(async (id) => {
      const g = garmentById(id)
      return g ? ([id, await garmentUrl(g)] as const) : null
    }),
  )
  return new Map(pairs.filter((p): p is readonly [string, string] => p !== null))
}
