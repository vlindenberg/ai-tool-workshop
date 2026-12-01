import { useState } from 'react'
import type { FormEvent } from 'react'
import { FIELDS, STANDARD, fromUnit, toUnit } from '../lib/body'
import type { Measurements, Unit } from '../lib/body'

type Props = {
  id: string
  value: Measurements | null
  unit: Unit
  onUnit: (u: Unit) => void
  onSave: (m: Measurements | null) => void
  onClose: () => void
}

type Draft = Record<keyof Measurements, string>

const toDraft = (m: Measurements | null, unit: Unit): Draft => ({
  height: m ? String(toUnit(m.height, unit)) : '',
  bust: m ? String(toUnit(m.bust, unit)) : '',
  waist: m ? String(toUnit(m.waist, unit)) : '',
  hips: m ? String(toUnit(m.hips, unit)) : '',
})

export function MeasurementsPanel({ id, value, unit, onUnit, onSave, onClose }: Props) {
  const [draft, setDraft] = useState<Draft>(() => toDraft(value, unit))
  const [errors, setErrors] = useState<Partial<Record<keyof Measurements, string>>>({})

  const switchUnit = (next: Unit) => {
    if (next === unit) return
    // Convert whatever is typed so nobody has to re-enter their numbers.
    setDraft((d) => {
      const out = { ...d }
      for (const fld of FIELDS) {
        const n = parseFloat(d[fld.key].replace(',', '.'))
        if (!Number.isNaN(n)) out[fld.key] = String(toUnit(fromUnit(n, unit), next))
      }
      return out
    })
    setErrors({})
    onUnit(next)
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const next = { ...STANDARD }
    const errs: typeof errors = {}
    let any = false
    for (const fld of FIELDS) {
      const raw = draft[fld.key].trim().replace(',', '.')
      if (!raw) continue
      const n = parseFloat(raw)
      const cm = fromUnit(n, unit)
      if (Number.isNaN(n) || cm < fld.min || cm > fld.max) {
        errs[fld.key] = `Enter a ${fld.label.toLowerCase()} between ${toUnit(fld.min, unit)} and ${toUnit(fld.max, unit)} ${unit}.`
        continue
      }
      next[fld.key] = cm
      any = true
    }
    setErrors(errs)
    if (Object.keys(errs).length > 0) return
    onSave(any ? next : null)
    onClose()
  }

  return (
    <form id={id} className="measure" onSubmit={submit} noValidate>
      <div className="measure-head">
        <p className="measure-lede">The figure takes your proportions. Leave a field empty to keep the standard sketch.</p>
        <fieldset className="unit">
          <legend className="sr-only">Unit</legend>
          {(['cm', 'in'] as Unit[]).map((u) => (
            <label key={u} className="unit-option">
              <input type="radio" name="unit" value={u} checked={unit === u} onChange={() => switchUnit(u)} />
              <span>{u}</span>
            </label>
          ))}
        </fieldset>
      </div>

      <div className="measure-fields">
        {FIELDS.map((fld) => {
          const err = errors[fld.key]
          return (
            <div key={fld.key} className="field">
              <label htmlFor={`m-${fld.key}`} className="field-label">
                {fld.label}
                <span className="field-hint">{fld.hint}</span>
              </label>
              <div className="field-input">
                <input
                  id={`m-${fld.key}`}
                  inputMode="decimal"
                  autoComplete="off"
                  placeholder={String(toUnit(STANDARD[fld.key], unit))}
                  value={draft[fld.key]}
                  aria-invalid={err ? true : undefined}
                  aria-describedby={err ? `m-${fld.key}-err` : undefined}
                  onChange={(e) => {
                    const v = e.currentTarget.value
                    setDraft((d) => ({ ...d, [fld.key]: v }))
                  }}
                />
                <span className="field-unit" aria-hidden="true">
                  {unit}
                </span>
              </div>
              {err && (
                <p id={`m-${fld.key}-err`} className="field-error">
                  {err}
                </p>
              )}
            </div>
          )
        })}
      </div>

      <div className="measure-actions">
        <button type="submit" className="btn btn--ink">
          Draw my figure
        </button>
        {value && (
          <button
            type="button"
            className="btn btn--line"
            onClick={() => {
              onSave(null)
              onClose()
            }}
          >
            Use the standard sketch
          </button>
        )}
        <button type="button" className="text-btn" onClick={onClose}>
          Cancel
        </button>
      </div>
      <p className="measure-privacy">Saved only in this browser. Nothing is sent anywhere.</p>
    </form>
  )
}
