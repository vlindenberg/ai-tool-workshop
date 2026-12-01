import { useEffect, useId, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import type { Folder } from '../lib/folders'
import { BookmarkIcon, PlusIcon } from './icons'

type Props = {
  lookId: string
  lookTitle: string
  folders: Folder[]
  onToggle: (folderId: string, lookId: string) => void
  onCreate: (name: string, lookId: string) => void
}

/** "Save" on a look: a small sheet of your folders, with a new-folder line at the bottom. */
export function FolderPicker({ lookId, lookTitle, folders, onToggle, onCreate }: Props) {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const ref = useRef<HTMLDivElement>(null)
  const id = useId()
  const saved = folders.some((f) => f.lookIds.includes(lookId))

  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const create = (e: FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return
    onCreate(name, lookId)
    setName('')
  }

  return (
    <div className="folder-picker" ref={ref}>
      <button
        type="button"
        className="save-look"
        aria-expanded={open}
        aria-controls={id}
        aria-label={`Save ${lookTitle} to a folder`}
        onClick={() => setOpen((v) => !v)}
      >
        <BookmarkIcon filled={saved} />
        <span>{saved ? 'Saved' : 'Save'}</span>
      </button>
      {open && (
        <div className="folder-sheet" id={id} role="group" aria-label="Your folders">
          <p className="hand folder-sheet-title">Save to</p>
          {folders.length === 0 && <p className="folder-empty">No folders yet. Make your first one:</p>}
          <ul>
            {folders.map((f) => (
              <li key={f.id}>
                <label className="folder-option">
                  <input type="checkbox" checked={f.lookIds.includes(lookId)} onChange={() => onToggle(f.id, lookId)} />
                  <span>{f.name}</span>
                  <span className="tab-count">{f.lookIds.length}</span>
                </label>
              </li>
            ))}
          </ul>
          <form className="folder-new" onSubmit={create}>
            <label className="sr-only" htmlFor={`${id}-new`}>
              New folder name
            </label>
            <input
              id={`${id}-new`}
              value={name}
              maxLength={40}
              placeholder="New folder, e.g. Date night"
              onChange={(e) => setName(e.currentTarget.value)}
            />
            <button type="submit" className="icon-btn" disabled={!name.trim()} aria-label="Create folder">
              <PlusIcon />
            </button>
          </form>
        </div>
      )}
    </div>
  )
}
