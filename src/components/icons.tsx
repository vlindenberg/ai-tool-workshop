// Pen-stroke icons: one 1.75 stroke, round caps, drawn on a 24 grid.

type P = { className?: string }

const base = {
  width: 20,
  height: 20,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.75,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
}

export const PlusIcon = ({ className }: P) => (
  <svg {...base} className={className}>
    <path d="M12 5.5v13M5.5 12h13" />
  </svg>
)

export const TrashIcon = ({ className }: P) => (
  <svg {...base} className={className}>
    <path d="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12M10.5 10.5v5.5M13.5 10.5v5.5" />
  </svg>
)

export const TickIcon = ({ className }: P) => (
  <svg {...base} className={className} viewBox="0 0 32 32" strokeWidth={2.4}>
    <path className="tick-path" d="M6 17.5c2.6 1.8 5 4.4 6.6 7.2C15.8 17 20.6 10.4 27 5.5" />
  </svg>
)

export const CameraIcon = ({ className }: P) => (
  <svg {...base} className={className}>
    <path d="M4 8.5h3.2L9 6h6l1.8 2.5H20v10H4z" />
    <circle cx="12" cy="13.2" r="3.2" />
  </svg>
)

export const CloseIcon = ({ className }: P) => (
  <svg {...base} width={14} height={14} className={className}>
    <path d="M7 7l10 10M17 7 7 17" />
  </svg>
)

export const HeartIcon = ({ className, filled }: P & { filled?: boolean }) => (
  <svg {...base} className={className} fill={filled ? 'currentColor' : 'none'}>
    <path d="M12 19.5s-7-4.3-7-9.4C5 7.5 6.9 5.6 9.2 5.6c1.3 0 2.2.6 2.8 1.6.6-1 1.5-1.6 2.8-1.6 2.3 0 4.2 1.9 4.2 4.5 0 5.1-7 9.4-7 9.4z" />
  </svg>
)

export const BookmarkIcon = ({ className, filled }: P & { filled?: boolean }) => (
  <svg {...base} className={className} fill={filled ? 'currentColor' : 'none'}>
    <path d="M7 4.5h10v15l-5-3.6-5 3.6z" />
  </svg>
)
