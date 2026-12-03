// Published looks from everyone with an account (yours included), newest first.

import { supabase } from './supabase'
import type { CategoryId, Dressing } from './wardrobe'

export type PieceInfo = { id: string; category: CategoryId; imagePath: string; backPath?: string; label?: string; from?: string }

export type PublishedLook = {
  id: string
  name: string
  occasion?: string
  publishedAt: number
  likesCount: number
  author: { id: string; name: string; handle: string }
  slots: Dressing
  pieces: PieceInfo[]
}

export async function listPublished(): Promise<PublishedLook[]> {
  const { data, error } = await supabase
    .from('looks')
    .select(
      'id, name, occasion, created_at, published_at, likes_count, profiles(id, name, handle), look_pieces(slot, piece_id, pieces(id, category, image_path, back_image_path, label, from_note))',
    )
    .eq('published', true)
    .order('published_at', { ascending: false })
    .limit(200)
  if (error) throw error
  return data.flatMap((r) => {
    if (!r.profiles) return []
    const pieces: PieceInfo[] = []
    for (const lp of r.look_pieces) {
      const p = lp.pieces
      if (p) pieces.push({ id: p.id, category: p.category as CategoryId, imagePath: p.image_path, backPath: p.back_image_path ?? undefined, label: p.label ?? undefined, from: p.from_note ?? undefined })
    }
    return [
      {
        id: r.id,
        name: r.name,
        occasion: r.occasion ?? undefined,
        publishedAt: Date.parse(r.published_at ?? r.created_at),
        likesCount: r.likes_count,
        author: { id: r.profiles.id, name: r.profiles.name, handle: r.profiles.handle },
        slots: Object.fromEntries(r.look_pieces.map((lp) => [lp.slot, lp.piece_id])),
        pieces,
      },
    ]
  })
}
