// Folders for saved looks: your own looks and other people's, kept in this browser.

export type Folder = { id: string; name: string; lookIds: string[] }

const KEY = 'wardrobe.folders'

export function loadFolders(): Folder[] {
  try {
    const list = JSON.parse(window.localStorage.getItem(KEY) ?? '[]') as Folder[]
    return Array.isArray(list) ? list.filter((f) => f && typeof f.name === 'string') : []
  } catch {
    return []
  }
}

export function saveFolders(folders: Folder[]) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(folders))
  } catch {
    // Storage blocked: folders last for this visit.
  }
}

export const newFolderId = () => `f-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`

/** Put a look in a folder, or take it out if it's already there. */
export function toggleInFolder(folders: Folder[], folderId: string, lookId: string): Folder[] {
  return folders.map((f) =>
    f.id !== folderId
      ? f
      : { ...f, lookIds: f.lookIds.includes(lookId) ? f.lookIds.filter((x) => x !== lookId) : [...f.lookIds, lookId] },
  )
}

export const foldersWith = (folders: Folder[], lookId: string) => folders.filter((f) => f.lookIds.includes(lookId))
