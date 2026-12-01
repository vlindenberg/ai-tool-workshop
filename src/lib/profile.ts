// Your own profile and the looks you've liked, kept in this browser.

export type Profile = { name: string; handle: string; bio: string }

const PROFILE_KEY = 'wardrobe.profile'
const LIKES_KEY = 'wardrobe.likes'

export function loadProfile(): Profile | null {
  try {
    const raw = window.localStorage.getItem(PROFILE_KEY)
    if (!raw) return null
    const p = JSON.parse(raw) as Profile
    return p && typeof p.name === 'string' && p.name.trim() ? p : null
  } catch {
    return null
  }
}

export function saveProfile(p: Profile) {
  try {
    window.localStorage.setItem(PROFILE_KEY, JSON.stringify(p))
  } catch {
    // Storage blocked: the profile lasts for this visit.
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

export function loadLikes(): Set<string> {
  try {
    return new Set(JSON.parse(window.localStorage.getItem(LIKES_KEY) ?? '[]') as string[])
  } catch {
    return new Set()
  }
}

export function saveLikes(likes: Set<string>) {
  try {
    window.localStorage.setItem(LIKES_KEY, JSON.stringify([...likes]))
  } catch {
    // ignore
  }
}

const FOLLOWING_KEY = 'wardrobe.following'

export function loadFollowing(): Set<string> {
  try {
    return new Set(JSON.parse(window.localStorage.getItem(FOLLOWING_KEY) ?? '[]') as string[])
  } catch {
    return new Set()
  }
}

export function saveFollowing(handles: Set<string>) {
  try {
    window.localStorage.setItem(FOLLOWING_KEY, JSON.stringify([...handles]))
  } catch {
    // ignore
  }
}
