// Demo community. Every person and look here is made up so the Looks feed can be
// designed and tested before real accounts exist. The UI labels it as demo data.

import type { Measurements } from './body'
import type { OccasionId } from './occasions'
import type { Dressing, SlotId } from './wardrobe'

export type Person = {
  handle: string
  name: string
  city: string
  bio: string
  body: Measurements
  followers: number
}

/** Where a piece came from, in the owner's words. Never a shop link. */
export type Source = { from: string }

export type CommunityLook = {
  id: string
  handle: string
  title: string
  /** Slot → garment id from lib/garments. */
  dressing: Dressing
  likes: number
  /** Hours before "now" that the look was published. */
  hoursAgo: number
  sources: Partial<Record<SlotId, Source>>
  occasion: OccasionId
}

export const PEOPLE: Person[] = [
  { handle: 'mara.wears', name: 'Mara Okafor', city: 'Lisbon', bio: 'Repeat outfits, proudly.', body: { height: 172, bust: 88, waist: 70, hips: 96 }, followers: 1240 },
  { handle: 'jun.layers', name: 'Jun Takeda', city: 'Osaka', bio: 'Layers on layers. Mostly navy.', body: { height: 178, bust: 96, waist: 80, hips: 94 }, followers: 3810 },
  { handle: 'ines.closet', name: 'Inès Laurent', city: 'Lyon', bio: 'Thirty pieces, a hundred looks.', body: { height: 164, bust: 86, waist: 68, hips: 98 }, followers: 5120 },
  { handle: 'samrivera', name: 'Sam Rivera', city: 'Mexico City', bio: 'Thrifted almost everything.', body: { height: 168, bust: 100, waist: 86, hips: 108 }, followers: 640 },
  { handle: 'priya.rewear', name: 'Priya Nair', city: 'London', bio: 'Rewear challenge, day 212.', body: { height: 158, bust: 92, waist: 74, hips: 102 }, followers: 9870 },
  { handle: 'elias.fits', name: 'Elias Berg', city: 'Oslo', bio: 'Black, camel, repeat.', body: { height: 184, bust: 100, waist: 84, hips: 98 }, followers: 2210 },
]

export const COMMUNITY_LOOKS: CommunityLook[] = [
  { id: 'c1', handle: 'mara.wears', title: 'Market Saturday', dressing: { top: 'top-red', bottom: 'jeans-light', shoes: 'shoes-white', extra: 'bag-tan' }, likes: 48, hoursAgo: 2, sources: { top: { from: 'Secondhand, a flea market in Lisbon' }, bottom: { from: 'Norra Studio' }, shoes: { from: 'Gift from my brother' }, extra: { from: 'Small leather workshop, Porto' } }, occasion: 'weekend' },
  { id: 'c2', handle: 'jun.layers', title: 'Navy on navy', dressing: { layer: 'jacket-black', top: 'top-navy', bottom: 'jeans-indigo', shoes: 'shoes-black' }, likes: 91, hoursAgo: 5, sources: { layer: { from: 'Kōbō Indigo, Osaka' }, top: { from: 'Secondhand, a vintage shop' }, bottom: { from: 'Kōbō Indigo, Osaka' }, shoes: { from: 'Norra Studio' } }, occasion: 'work' },
  { id: 'c3', handle: 'ines.closet', title: 'Dinner in the old town', dressing: { dress: 'dress-rust', layer: 'jacket-camel', shoes: 'shoes-white', extra: 'bag-burgundy' }, likes: 133, hoursAgo: 9, sources: { dress: { from: 'Secondhand, a market stall in Lyon' }, layer: { from: 'Atelier Nove, Lyon' }, shoes: { from: 'Gift from my sister' }, extra: { from: "My grandmother's" } }, occasion: 'date' },
  { id: 'c4', handle: 'samrivera', title: 'Thrift haul, worn at once', dressing: { layer: 'jacket-olive', top: 'top-black', bottom: 'jeans-black', shoes: 'shoes-red' }, likes: 27, hoursAgo: 14, sources: { layer: { from: 'Thrift store, Coyoacán' }, top: { from: 'Thrift store, Coyoacán' }, bottom: { from: 'Swapped with a friend' }, shoes: { from: 'Thrift store, Roma Norte' } }, occasion: 'weekend' },
  { id: 'c5', handle: 'priya.rewear', title: 'Day 212: the green one again', dressing: { dress: 'dress-green', shoes: 'shoes-white', extra: 'bag-tan' }, likes: 205, hoursAgo: 20, sources: { dress: { from: 'Norra Studio' }, shoes: { from: 'Secondhand, online' }, extra: { from: 'Small leather workshop, Porto' } }, occasion: 'everyday' },
  { id: 'c6', handle: 'elias.fits', title: 'Camel, as promised', dressing: { layer: 'jacket-camel', top: 'top-black', bottom: 'jeans-black', shoes: 'shoes-black', extra: 'bag-black' }, likes: 64, hoursAgo: 26, sources: { layer: { from: 'Atelier Nove' }, top: { from: 'Norra Studio' }, bottom: { from: 'Norra Studio' }, shoes: { from: 'Secondhand, a vintage shop in Oslo' }, extra: { from: 'Gift from my partner' } }, occasion: 'work' },
  { id: 'c7', handle: 'mara.wears', title: 'Same jeans, third week', dressing: { top: 'top-navy', bottom: 'jeans-light', shoes: 'shoes-red' }, likes: 39, hoursAgo: 38, sources: { top: { from: 'Secondhand, a flea market in Lisbon' }, bottom: { from: 'Norra Studio' }, shoes: { from: 'Gift from my brother' } }, occasion: 'everyday' },
  { id: 'c8', handle: 'ines.closet', title: 'Black dress, no fuss', dressing: { dress: 'dress-black', layer: 'jacket-black', shoes: 'shoes-black', extra: 'bag-tan' }, likes: 118, hoursAgo: 50, sources: { dress: { from: 'Atelier Nove, Lyon' }, layer: { from: 'Secondhand, online' }, shoes: { from: 'Norra Studio' }, extra: { from: 'Small leather workshop, Porto' } }, occasion: 'date' },
  { id: 'c9', handle: 'jun.layers', title: 'First cold morning', dressing: { layer: 'jacket-olive', top: 'top-red', bottom: 'jeans-indigo', shoes: 'shoes-white', extra: 'bag-black' }, likes: 72, hoursAgo: 75, sources: { layer: { from: 'Kōbō Indigo, Osaka' }, top: { from: 'Gift from my mother' }, bottom: { from: 'Kōbō Indigo, Osaka' }, shoes: { from: 'Norra Studio' }, extra: { from: 'Secondhand, a vintage shop' } }, occasion: 'travel' },
  { id: 'c10', handle: 'priya.rewear', title: 'Office, rewear edition', dressing: { layer: 'jacket-camel', top: 'top-navy', bottom: 'jeans-black', shoes: 'shoes-black', extra: 'bag-burgundy' }, likes: 156, hoursAgo: 98, sources: { layer: { from: 'Atelier Nove' }, top: { from: 'Secondhand, online' }, bottom: { from: 'Norra Studio' }, shoes: { from: 'Secondhand, a market in London' }, extra: { from: 'Small leather workshop, Porto' } }, occasion: 'work' },
  { id: 'c11', handle: 'samrivera', title: 'Red heels, kind of', dressing: { dress: 'dress-green', layer: 'jacket-olive', shoes: 'shoes-red' }, likes: 33, hoursAgo: 130, sources: { dress: { from: 'Swapped with a friend' }, layer: { from: 'Thrift store, Coyoacán' }, shoes: { from: 'Thrift store, Roma Norte' } }, occasion: 'girls-night' },
  { id: 'c12', handle: 'elias.fits', title: 'Everything I own is black', dressing: { layer: 'jacket-black', top: 'top-black', bottom: 'jeans-black', shoes: 'shoes-black' }, likes: 87, hoursAgo: 170, sources: { layer: { from: 'Atelier Nove' }, top: { from: 'Norra Studio' }, bottom: { from: 'Norra Studio' }, shoes: { from: 'Secondhand, a vintage shop in Oslo' } }, occasion: 'party' },
]

export const lookById = (id: string) => COMMUNITY_LOOKS.find((l) => l.id === id)

export const personByHandle = (handle: string) => PEOPLE.find((p) => p.handle === handle)

/** "9h", "2d", "1w": for tight card meta lines. */
export function timeShort(ms: number): string {
  const h = Math.round(ms / 3_600_000)
  if (h < 1) return 'now'
  if (h < 24) return `${h}h`
  const d = Math.round(h / 24)
  return d < 7 ? `${d}d` : `${Math.round(d / 7)}w`
}

export function timeAgo(ms: number): string {
  const h = Math.round(ms / 3_600_000)
  if (h < 1) return 'just now'
  if (h < 24) return `${h} h ago`
  const d = Math.round(h / 24)
  if (d < 7) return `${d} ${d === 1 ? 'day' : 'days'} ago`
  const w = Math.round(d / 7)
  return `${w} ${w === 1 ? 'week' : 'weeks'} ago`
}

export const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('')
