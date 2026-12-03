// Folders for saved looks: your own looks and other people's (incl. demo looks). Private to you.

import { supabase, userId } from './supabase'

export type Folder = { id: string; name: string; lookIds: string[] }

export async function loadFolders(): Promise<Folder[]> {
  const uid = await userId()
  const { data, error } = await supabase
    .from('folders')
    .select('id, name, folder_items(look_id, demo_look_id, added_at)')
    .eq('owner_id', uid)
    .order('created_at')
  if (error) throw error
  return data.map((f) => ({
    id: f.id,
    name: f.name,
    lookIds: [...f.folder_items]
      .sort((a, b) => a.added_at.localeCompare(b.added_at))
      .map((i) => (i.look_id ?? i.demo_look_id) as string),
  }))
}

export async function createFolder(name: string): Promise<Folder> {
  const uid = await userId()
  const { data, error } = await supabase.from('folders').insert({ owner_id: uid, name: name.trim().slice(0, 40) }).select().single()
  if (error) throw error
  return { id: data.id, name: data.name, lookIds: [] }
}

export async function deleteFolder(id: string) {
  const { error } = await supabase.from('folders').delete().eq('id', id)
  if (error) throw error
}

export async function setInFolder(folderId: string, lookId: string, demo: boolean, on: boolean) {
  const col = demo ? 'demo_look_id' : 'look_id'
  const { error } = on
    ? await supabase.from('folder_items').insert(demo ? { folder_id: folderId, demo_look_id: lookId } : { folder_id: folderId, look_id: lookId })
    : await supabase.from('folder_items').delete().eq('folder_id', folderId).eq(col, lookId)
  if (error && error.code !== '23505') throw error
}

/** Put a look in a folder, or take it out if it's already there. */
export function toggleInFolder(folders: Folder[], folderId: string, lookId: string): Folder[] {
  return folders.map((f) =>
    f.id !== folderId
      ? f
      : { ...f, lookIds: f.lookIds.includes(lookId) ? f.lookIds.filter((x) => x !== lookId) : [...f.lookIds, lookId] },
  )
}

export const foldersWith = (folders: Folder[], lookId: string) => folders.filter((f) => f.lookIds.includes(lookId))
