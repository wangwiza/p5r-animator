import type { CSSProperties } from 'react'
import type { AnimatorFormState } from '../domain/form'
import { Field } from './ui/Field'

const HOLD_MIN_SECONDS = 1
const HOLD_MAX_SECONDS = 20

interface DialogueControlsProps {
  form: AnimatorFormState
  updateForm: (patch: Partial<AnimatorFormState>) => void
}

export function DialogueControls({ form, updateForm }: DialogueControlsProps) {
  const holdProgress =
    Math.max(
      0,
      Math.min(
        100,
        ((form.holdSeconds - HOLD_MIN_SECONDS) / (HOLD_MAX_SECONDS - HOLD_MIN_SECONDS)) * 100,
      ),
    ) + '%'

  return (
    <>
      <Field label="Speaker name">
        <input value={form.name} onChange={(event) => updateForm({ name: event.target.value })} />
      </Field>

      <Field label="Name box positions">
        <input
          type="text"
          value={form.highlightIndices}
          placeholder="e.g. 0,6,14"
          onChange={(event) => updateForm({ highlightIndices: event.target.value })}
        />
      </Field>

      <Field label="Dialogue text">
        <textarea
          rows={5}
          value={form.dialogue}
          onChange={(event) => updateForm({ dialogue: event.target.value })}
        />
      </Field>

      <Field label={`Dialogue hold: ${form.holdSeconds.toFixed(1)}s`}>
        <input
          className="range-slider"
          type="range"
          min={HOLD_MIN_SECONDS}
          max={HOLD_MAX_SECONDS}
          step={0.5}
          value={form.holdSeconds}
          style={{ '--range-progress': holdProgress } as CSSProperties}
          onChange={(event) => updateForm({ holdSeconds: Number(event.target.value) })}
        />
      </Field>
    </>
  )
}
