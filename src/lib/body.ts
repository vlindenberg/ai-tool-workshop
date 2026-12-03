// Body measurements, private to your account: only you can read them. The croquis is drawn from them.

import { supabase, userId } from './supabase'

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

const UNIT_KEY = 'wardrobe.unit'

export const toUnit = (cm: number, unit: Unit) => (unit === 'cm' ? Math.round(cm) : Math.round((cm / 2.54) * 10) / 10)
export const fromUnit = (v: number, unit: Unit) => (unit === 'cm' ? v : v * 2.54)

export async function loadMeasurements(): Promise<Measurements | null> {
  const uid = await userId()
  const { data, error } = await supabase.from('measurements').select('height, bust, waist, hips').eq('user_id', uid).maybeSingle()
  if (error) throw error
  return data ? { height: Number(data.height), bust: Number(data.bust), waist: Number(data.waist), hips: Number(data.hips) } : null
}

export async function saveMeasurements(m: Measurements | null, unit: Unit) {
  const uid = await userId()
  const { error } = m
    ? await supabase.from('measurements').upsert({ user_id: uid, ...m, unit, updated_at: new Date().toISOString() })
    : await supabase.from('measurements').delete().eq('user_id', uid)
  if (error) throw error
}

/** The cm / in choice is a display preference for this browser. */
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
