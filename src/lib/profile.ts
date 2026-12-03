// Your public profile, plus the looks you've liked and the people you follow (private lists).

import { supabase, userId } from './supabase'

export type Profile = { id: string; name: string; handle: string; bio: string; followersCount: number }

type ProfileRow = { id: string; name: string; handle: string; bio: string; followers_count: number }

const toProfile = (r: ProfileRow): Profile => ({
  id: r.id,
  name: r.name,
  handle: r.handle,
  bio: r.bio,
  followersCount: r.followers_count,
})

/** Your own profile (made automatically when you signed up). */
export async function loadProfile(): Promise<Profile | null> {
  const uid = await userId()
  const { data, error } = await supabase.from('profiles').select('*').eq('id', uid).maybeSingle()
  if (error) throw error
  return data ? toProfile(data) : null
}

export async function profileByHandle(handle: string): Promise<Profile | null> {
  const { data, error } = await supabase.from('profiles').select('*').eq('handle', handle).maybeSingle()
  if (error) throw error
  return data ? toProfile(data) : null
}

export class HandleTakenError extends Error {}

export async function saveProfile(p: Pick<Profile, 'name' | 'handle' | 'bio'>) {
  const uid = await userId()
  const { error } = await supabase.from('profiles').update({ name: p.name, handle: p.handle, bio: p.bio }).eq('id', uid)
  if (error) {
    if (error.code === '23505') throw new HandleTakenError('That handle is taken.')
    throw error
  }
}

/** A handle from a name: "Ana Souza" → "ana.souza". */
export const handleFrom = (name: string) =>
  name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '.')
    .replace(/^\.+|\.+$/g, '')
    .slice(0, 24) || 'me'

// ---------- likes: real looks by id, demo looks by their demo id ----------

export async function loadLikes(): Promise<Set<string>> {
  const uid = await userId()
  const { data, error } = await supabase.from('likes').select('look_id, demo_look_id').eq('user_id', uid)
  if (error) throw error
  return new Set(data.map((r) => (r.look_id ?? r.demo_look_id) as string))
}

export async function setLike(id: string, demo: boolean, on: boolean) {
  const uid = await userId()
  const col = demo ? 'demo_look_id' : 'look_id'
  const { error } = on
    ? await supabase.from('likes').insert(demo ? { user_id: uid, demo_look_id: id } : { user_id: uid, look_id: id })
    : await supabase.from('likes').delete().eq('user_id', uid).eq(col, id)
  if (error && error.code !== '23505') throw error
}

// ---------- following: real people by profile id, demo people by handle ----------

export async function loadFollowing(): Promise<Set<string>> {
  const uid = await userId()
  const { data, error } = await supabase.from('follows').select('followee_id, demo_handle').eq('follower_id', uid)
  if (error) throw error
  return new Set(data.map((r) => (r.followee_id ?? r.demo_handle) as string))
}

export async function setFollow(key: string, demo: boolean, on: boolean) {
  const uid = await userId()
  const col = demo ? 'demo_handle' : 'followee_id'
  const { error } = on
    ? await supabase.from('follows').insert(demo ? { follower_id: uid, demo_handle: key } : { follower_id: uid, followee_id: key })
    : await supabase.from('follows').delete().eq('follower_id', uid).eq(col, key)
  if (error && error.code !== '23505') throw error
}
