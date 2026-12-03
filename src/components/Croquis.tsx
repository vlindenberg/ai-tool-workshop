import { useEffect, useId, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import type { Measurements } from '../lib/body'
import { STANDARD } from '../lib/body'
import type { Dressing, SlotId } from '../lib/wardrobe'
import { SLOT_LABELS } from '../lib/wardrobe'

// A faceless pen-line fashion croquis drawn from the wearer's measurements.
// Drawing space is 520 x 780; the feet stay planted at FOOT and the figure grows upward.

type Pt = [number, number]
type Box = { x: number; y: number; w: number; h: number; tilt: number }
type Note = { x: number; y: number; anchor: 'start' | 'end'; to: Pt; empty: string }

const W = 520
const H = 780
const FOOT = 728
const CX = 260

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const f = (n: number) => Math.round(n * 10) / 10

/** Catmull-Rom through the points, as cubic Béziers: a hand-drawn, continuous line. */
function smooth(pts: Pt[]): string {
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i]
    const p1 = pts[i]
    const p2 = pts[i + 1]
    const p3 = pts[i + 2] ?? p2
    const c1: Pt = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6]
    const c2: Pt = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]
    d += ` C${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(p2[0])} ${f(p2[1])}`
  }
  return d
}

export function figureGeometry(m: Measurements) {
  // The standard figure is drawn at 90% so the tallest one still fits the page.
  const K = 0.9
  const s = clamp(m.height / STANDARD.height, 0.86, 1.12)
  const Y = (y: number) => FOOT - (FOOT - y) * s * K
  const fb = clamp(m.bust / STANDARD.bust, 0.72, 1.6)
  const fw = clamp(m.waist / STANDARD.waist, 0.7, 1.8)
  const fh = clamp(m.hips / STANDARD.hips, 0.72, 1.6)

  const shW = 52 * K * (0.55 + 0.45 * fb)
  const bustW = 41 * K * fb
  const waistW = 27 * K * fw
  const hipW = 46 * K * fh
  const hs = 5 // the pelvis shifts over the standing leg: a quiet contrapposto

  const y = {
    head: Y(50),
    chin: Y(80),
    neck: Y(102),
    shoulder: Y(112),
    armpit: Y(142),
    bust: Y(164),
    elbow: Y(232),
    waist: Y(236),
    hip: Y(300),
    crotch: Y(338),
    wrist: Y(372),
    knee: Y(508),
    ankle: Y(694),
  }

  // Legs: the left one carries the weight under the body; the right one eases out.
  const legLHip = CX + hs - hipW * 0.5
  const kneeL = CX - 12
  const ankleL = CX - 6
  const kneeR = CX + 24 + (hipW - 42) * 0.3
  const ankleR = CX + 34
  const kneeHW = 10 + (hipW - 42) * 0.18
  const ankleHW = 5.5

  const shL: Pt = [CX - shW, y.shoulder + 3]
  const shR: Pt = [CX + shW, y.shoulder - 3]
  const armpitL: Pt = [CX - bustW - 1, y.armpit]
  const armpitR: Pt = [CX + bustW + 1, y.armpit - 2]
  const hipL: Pt = [CX + hs - hipW, y.hip - 4]
  const hipR: Pt = [CX + hs + hipW, y.hip + 4]

  // Arms hang clear of bust, waist and hips whatever the proportions.
  const eL = Math.min(CX - shW - 2, CX - waistW - 14, CX - bustW - 8, CX + hs - hipW - 10)
  const wL = Math.min(eL + 2, CX + hs - hipW - 14)
  const eR = Math.max(CX + shW + 2, CX + waistW + 14, CX + bustW + 8, CX + hs + hipW + 10)
  const wR = Math.max(eR - 2, CX + hs + hipW + 14)

  const paths = [
    // neck and shoulders
    smooth([[CX - 7, y.chin - 2], [CX - 8, y.neck - 10], [CX - 9, y.neck]]),
    smooth([[CX + 7, y.chin - 2], [CX + 7, y.neck - 10], [CX + 8, y.neck]]),
    smooth([[CX - 9, y.neck], [CX - shW * 0.55, y.neck + 5], shL]),
    smooth([[CX + 8, y.neck], [CX + shW * 0.55, y.neck + 3], shR]),
    // one continuous side line each, armpit to ankle
    smooth([
      armpitL,
      [CX - bustW, y.bust],
      [CX - waistW + hs * 0.4, y.waist],
      hipL,
      [lerp(hipL[0], kneeL - kneeHW, 0.5) - 2, Y(404)],
      [kneeL - kneeHW, y.knee],
      [ankleL - ankleHW, y.ankle],
    ]),
    smooth([
      armpitR,
      [CX + bustW, y.bust],
      [CX + waistW + hs * 0.4, y.waist],
      hipR,
      [lerp(hipR[0], kneeR + kneeHW, 0.5) + 2, Y(404)],
      [kneeR + kneeHW, y.knee],
      [ankleR + ankleHW, y.ankle],
    ]),
    // inner legs, closed at the crotch
    smooth([
      [ankleL + ankleHW, y.ankle],
      [kneeL + kneeHW, y.knee],
      [CX + hs - 6, Y(380)],
      [CX + hs, y.crotch],
      [CX + hs + 6, Y(380)],
      [kneeR - kneeHW, y.knee],
      [ankleR - ankleHW, y.ankle],
    ]),
    // feet, pointed like a croquis; the free foot turns out
    smooth([[ankleL - ankleHW, y.ankle], [ankleL - 7, Y(714)], [ankleL - 1, FOOT + 5], [ankleL + 6, Y(712)], [ankleL + ankleHW, y.ankle]]),
    smooth([[ankleR - ankleHW, y.ankle], [ankleR - 4, Y(712)], [ankleR + 6, FOOT + 3], [ankleR + 10, Y(710)], [ankleR + ankleHW, y.ankle]]),
    // arms
    smooth([shL, [CX - shW - 4, Y(160)], [eL - 5, y.elbow], [wL - 3.5, y.wrist]]),
    smooth([armpitL, [eL + 5, y.elbow], [wL + 3.5, y.wrist]]),
    smooth([shR, [CX + shW + 4, Y(160)], [eR + 5, y.elbow], [wR + 3.5, y.wrist]]),
    smooth([armpitR, [eR - 5, y.elbow], [wR - 3.5, y.wrist]]),
    // hands
    smooth([[wL - 3.5, y.wrist], [wL - 5, y.wrist + 16], [wL, y.wrist + 30], [wL + 5, y.wrist + 15], [wL + 3.5, y.wrist]]),
    smooth([[wR + 3.5, y.wrist], [wR + 5, y.wrist + 16], [wR, y.wrist + 30], [wR - 5, y.wrist + 15], [wR - 3.5, y.wrist]]),
  ]

  const head = { cx: CX - 2, cy: y.head, rx: 20 * K, ry: 29 * K * Math.sqrt(s) }

  const topW = Math.max(shW, bustW) + 2
  const bx0 = Math.min(CX + hs - hipW, kneeL - kneeHW) - 4
  const bx1 = Math.max(CX + hs + hipW, kneeR + kneeHW) + 4
  const box = (x0: number, y0: number, x1: number, y1: number, tilt: number): Box => ({ x: x0, y: y0, w: x1 - x0, h: y1 - y0, tilt })

  const regions: Record<SlotId, Box> = {
    layer: box(eL - 12, Y(94), eR + 12, Y(334), -3),
    top: box(CX + 1 - topW, Y(104), CX + 1 + topW, Y(252), 2),
    dress: box(Math.min(CX - topW, bx0) - 2, Y(100), Math.max(CX + topW, bx1) + 2, Y(548), -1.5),
    bottom: box(bx0, Y(228), bx1, Y(560), -1.5),
    shoes: box(ankleL - 30, Y(682), ankleR + 30, FOOT + 16, 2),
    extra: box(wR + 20, y.wrist - 56, wR + 116, y.wrist + 40, 5),
  }

  const thighT = (430 - 300) / (508 - 300)
  const notes: Record<SlotId, Note> = {
    layer: { x: 20, y: Y(150), anchor: 'start', to: [CX - shW - 3, Y(158)], empty: 'add a layer' },
    top: { x: 500, y: Y(206), anchor: 'end', to: [CX + bustW * 0.45, Y(196)], empty: 'tap a top' },
    bottom: { x: 20, y: Y(446), anchor: 'start', to: [lerp(legLHip, kneeL, thighT), Y(430)], empty: 'tap bottoms' },
    dress: { x: 20, y: Y(446), anchor: 'start', to: [lerp(legLHip, kneeL, thighT), Y(430)], empty: '' },
    shoes: { x: 20, y: FOOT - 2, anchor: 'start', to: [ankleL - 9, Y(706)], empty: 'shoes' },
    extra: { x: 500, y: regions.extra.y - 30, anchor: 'end', to: [regions.extra.x + regions.extra.w / 2, regions.extra.y - 4], empty: 'an extra' },
  }

  return { paths, head, regions, notes }
}

/** The window a still figure (feed cards, look page) shows. Seen from the back the figure is mirrored, so the window is too. */
export const stillView = (back = false) => ({ x: back ? 2 * CX - 470 : 150, w: 320, h: H })

/** Mirror a region of the drawing for the back view. */
export const mirrorBox = <T extends { x: number; w: number }>(r: T): T => ({ ...r, x: 2 * CX - r.x - r.w })

const TURN_MS = 460

/** Turn the figure around: a quick squash to edge-on, swap sides, and back out. Instant with reduced motion. */
export function useTurn() {
  const [back, setBack] = useState(false)
  const [turning, setTurning] = useState(false)
  const timers = useRef<number[]>([])
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), [])
  const turn = () => {
    if (turning) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setBack((b) => !b)
      return
    }
    setTurning(true)
    timers.current.push(window.setTimeout(() => setBack((b) => !b), TURN_MS / 2))
    timers.current.push(window.setTimeout(() => setTurning(false), TURN_MS))
  }
  return { back, turning, turn }
}

// Paint order: layer behind everything, extras last.
const ORDER: SlotId[] = ['layer', 'dress', 'bottom', 'top', 'shoes', 'extra']
const SIDES: Record<SlotId, 1 | -1> = { layer: 1, top: -1, bottom: -1, dress: -1, shoes: 1, extra: 1 }

type Props = {
  dressing: Dressing
  urls: Map<string, string>
  body: Measurements
  /** Omit to draw a static figure (feed cards): no notes, targets or take-off. */
  onTakeOff?: (slot: SlotId) => void
  label?: string
  /** Ring one pasted piece (the detail page links each tag to its garment). */
  highlight?: SlotId | null
  /** Draw the whole figure (with note space) even without take-off. */
  wide?: boolean
  /** Make each pasted piece a button that asks about it (the look detail page). */
  onPieceTap?: (slot: SlotId) => void
  /** Accessible name for a tappable piece. */
  pieceLabel?: (slot: SlotId) => string
  /** Seen from behind: the drawing is mirrored, and each piece shows its back photo (or its front, mirrored). */
  back?: boolean
  backUrls?: Map<string, string>
  /** Mid-turn (see useTurn). */
  turning?: boolean
}

export function Croquis({ dressing, urls, body, onTakeOff, label, highlight, wide, onPieceTap, pieceLabel, back = false, backUrls, turning }: Props) {
  const readOnly = !onTakeOff
  const tap = onTakeOff ?? onPieceTap
  const tappable = Boolean(tap)
  const uid = useId().replace(/:/g, '')
  const { paths, head, regions, notes } = figureGeometry(body)
  const dressed = Boolean(dressing.dress)
  const noteSlots: SlotId[] = dressed ? ['layer', 'dress', 'shoes', 'extra'] : ['layer', 'top', 'bottom', 'shoes', 'extra']

  const onKey = (e: KeyboardEvent, slot: SlotId) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      tap?.(slot)
    }
  }

  return (
    <svg
      className={[readOnly ? 'croquis croquis--still' : 'croquis', turning ? 'is-turning' : ''].filter(Boolean).join(' ')}
      viewBox={readOnly && !wide ? `${stillView(back).x} 0 320 ${H}` : `0 0 ${W} ${H}`}
      role="img"
      aria-label={`${label ?? 'Sketched figure wearing the pieces you picked'}${back ? ', seen from the back' : ''}`}
    >
      <defs>
        {ORDER.map((slot) => {
          const r = regions[slot]
          return (
            <clipPath id={`clip-${uid}-${slot}`} key={slot}>
              <rect x={r.x} y={r.y} width={r.w} height={r.h} />
            </clipPath>
          )
        })}
      </defs>

      <g transform={back ? `matrix(-1 0 0 1 ${2 * CX} 0)` : undefined}>
      <g className="croquis-figure">
        <ellipse cx={head.cx} cy={head.cy} rx={head.rx} ry={head.ry} />
        {paths.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </g>
      <g className="croquis-figure croquis-figure--echo" aria-hidden="true">
        <ellipse cx={head.cx} cy={head.cy} rx={head.rx} ry={head.ry} />
        {paths.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </g>

      {!readOnly && !back && !dressing.extra && (
        <rect
          className="target"
          x={regions.extra.x}
          y={regions.extra.y}
          width={regions.extra.w}
          height={regions.extra.h}
          aria-hidden="true"
        />
      )}

      {ORDER.map((slot) => {
        const id = dressing[slot]
        const front = id ? urls.get(id) : undefined
        if (!id || !front) return null
        // From behind, a back photo is shown the right way round; without one, the front shows mirrored.
        const backUrl = back ? backUrls?.get(id) : undefined
        const url = backUrl ?? front
        const r = regions[slot]
        const cx = r.x + r.w / 2
        const cy = r.y + r.h / 2
        const name = SLOT_LABELS[slot].toLowerCase()
        return (
          <g key={`${slot}-${id}`} transform={`rotate(${r.tilt} ${cx} ${cy})`}>
            <g
              className={highlight === slot ? 'pasted is-highlit' : 'pasted'}
              role={tappable ? 'button' : undefined}
              tabIndex={tappable ? 0 : undefined}
              aria-pressed={onPieceTap ? highlight === slot : undefined}
              aria-label={
                !tappable ? undefined : onPieceTap ? (pieceLabel?.(slot) ?? name) : `Take the ${name} off the figure`
              }
              onClick={tappable ? () => tap?.(slot) : undefined}
              onKeyDown={tappable ? (e) => onKey(e, slot) : undefined}
            >
              <rect className="pasted-shadow" x={r.x - 5} y={r.y - 5} width={r.w + 10} height={r.h + 10} />
              <rect className="pasted-border" x={r.x - 5} y={r.y - 5} width={r.w + 10} height={r.h + 10} />
              <image
                href={url}
                x={r.x}
                y={r.y}
                width={r.w}
                height={r.h}
                preserveAspectRatio="xMidYMid slice"
                clipPath={`url(#clip-${uid}-${slot})`}
                transform={backUrl ? `matrix(-1 0 0 1 ${2 * cx} 0)` : undefined}
              />
              <rect
                className="tape"
                x={cx - 26}
                y={r.y - 14}
                width="52"
                height="18"
                transform={`rotate(${-r.tilt * 1.6} ${cx} ${r.y})`}
              />
              <rect className="pasted-ring" x={r.x - 10} y={r.y - 10} width={r.w + 20} height={r.h + 20} />
            </g>
          </g>
        )
      })}
      </g>

      {!readOnly && back && (
        <g className="note note--on" aria-hidden="true">
          <text className="croquis-side" x={20} y={56}>
            from the back
          </text>
        </g>
      )}

      {!readOnly && !back && noteSlots.map((slot) => {
        const n = notes[slot]
        const on = Boolean(dressing[slot])
        const label = on ? SLOT_LABELS[slot].toLowerCase() : n.empty
        if (!label) return null
        const textW = label.length * 11.5
        const [tx, ty] = n.to
        // A target below the words gets its line from under them; otherwise from beside them.
        const below = ty > n.y + 24
        const sx = below ? n.x + (n.anchor === 'start' ? textW / 2 : -textW / 2) : n.x + (n.anchor === 'start' ? textW + 10 : -textW - 10)
        const sy = below ? n.y + 10 : n.y - 8
        // Bow each leader a little off the straight line, alternating sides like a hand would.
        const dx = tx - sx
        const dy = ty - sy
        const bow = 0.16 * SIDES[slot]
        const qx = (sx + tx) / 2 - dy * bow
        const qy = (sy + ty) / 2 + dx * bow
        return (
          <g key={`note-${slot}`} className={on ? 'note note--on' : 'note'} aria-hidden="true">
            <path d={`M${f(sx)} ${f(sy)} Q${f(qx)} ${f(qy)} ${f(tx)} ${f(ty)}`} />
            <circle cx={tx} cy={ty} r="2.6" />
            <text x={n.x} y={n.y} textAnchor={n.anchor}>
              {label}
            </text>
          </g>
        )
      })}

    </svg>
  )
}
