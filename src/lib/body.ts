// Body measurements, stored only on this device. The croquis is drawn from them.

export type Measurements = {
  /** All values in centimetres. */
  height: number
  bust: number
  waist: number
  hips: number
}

export type Unit = 'cm' | 'in'

export const STANDARD: Measurements = { height: 170, bust: 90, waist: 72, hips: 97 }

export const FIELDS: { key: keyof Measurements; label: string; hint: string; min: number; max: number }[] = [
  { key: 'height', label: 'Height', hint: 'without shoes', min: 120, max: 220 },
  { key: 'bust', label: 'Bust / chest', hint: 'fullest part', min: 60, max: 160 },
  { key: 'waist', label: 'Waist', hint: 'narrowest part', min: 45, max: 160 },
  { key: 'hips', label: 'Hips', hint: 'fullest part', min: 60, max: 170 },
]

const KEY = 'wardrobe.measurements'
const UNIT_KEY = 'wardrobe.unit'

export const toUnit = (cm: number, unit: Unit) => (unit === 'cm' ? Math.round(cm) : Math.round((cm / 2.54) * 10) / 10)
export const fromUnit = (v: number, unit: Unit) => (unit === 'cm' ? v : v * 2.54)

export function loadMeasurements(): Measurements | null {
  try {
    const raw = window.localStorage.getItem(KEY)
    if (!raw) return null
    const m = JSON.parse(raw) as Measurements
    return FIELDS.every((f) => typeof m[f.key] === 'number') ? m : null
  } catch {
    return null
  }
}

export function saveMeasurements(m: Measurements | null) {
  try {
    if (m) window.localStorage.setItem(KEY, JSON.stringify(m))
    else window.localStorage.removeItem(KEY)
  } catch {
    // Storage blocked: the figure still adapts for this visit.
  }
}

export function loadUnit(): Unit {
  try {
    return window.localStorage.getItem(UNIT_KEY) === 'in' ? 'in' : 'cm'
  } catch {
    return 'cm'
  }
}

export function saveUnit(u: Unit) {
  try {
    window.localStorage.setItem(UNIT_KEY, u)
  } catch {
    // ignore
  }
}
