// The one Supabase connection. Only the public project URL and publishable key live in the app;
// Row Level Security in the database decides what each signed-in person may read or change.

import { createClient } from '@supabase/supabase-js'
import type { Database } from './database.types'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined

if (!url || !key) {
  throw new Error('Missing VITE_SUPABASE_URL or VITE_SUPABASE_PUBLISHABLE_KEY. Copy .env.example to .env and fill them in.')
}

export const supabase = createClient<Database>(url, key, {
  auth: {
    persistSession: typeof window !== 'undefined',
    autoRefreshToken: typeof window !== 'undefined',
    detectSessionInUrl: typeof window !== 'undefined',
  },
})

/** The signed-in person's id. Pages only render once someone is signed in. */
export async function userId(): Promise<string> {
  const { data } = await supabase.auth.getSession()
  const id = data.session?.user.id
  if (!id) throw new Error('Not signed in')
  return id
}

export const PHOTO_BUCKET = 'piece-photos'

/** Short-lived links to photos in the private bucket, keyed by storage path. */
export async function signedPhotoUrls(paths: string[]): Promise<Map<string, string>> {
  const unique = [...new Set(paths)].filter(Boolean)
  const out = new Map<string, string>()
  if (unique.length === 0) return out
  const { data, error } = await supabase.storage.from(PHOTO_BUCKET).createSignedUrls(unique, 60 * 60 * 6)
  if (error) throw error
  for (const item of data) if (item.signedUrl && item.path) out.set(item.path, item.signedUrl)
  return out
}
