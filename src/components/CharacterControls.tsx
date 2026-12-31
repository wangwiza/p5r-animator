import type { AssetStore } from '../assets/AssetStore'
import { characterSelectionPatch } from '../domain/characterDefaults'
import type { AnimatorFormState } from '../domain/form'
import { Field } from './ui/Field'
import { UploadButton } from './ui/UploadButton'

interface CharacterControlsProps {
  store: AssetStore
  form: AnimatorFormState
  updateForm: (patch: Partial<AnimatorFormState>) => void
}

export function CharacterControls({ store, form, updateForm }: CharacterControlsProps) {
  const characters = Object.values(store.presetManifest).sort((a, b) =>
    a.displayName.localeCompare(b.displayName),
  )
  const character = store.getCharacter(form.characterId)
  const variants = character?.variants ?? []
  const uploadActive = !!form.portraitUploadUrl

  const selectCharacter = (characterId: string) => {
    if (characterId === 'upload') return
    updateForm({
      portraitUploadUrl: null,
      ...characterSelectionPatch(store.getCharacter(characterId)),
    })
  }

  return (
    <>
      <Field label="Character">
        <div className="select-row">
          <select
            value={uploadActive ? 'upload' : form.characterId}
            onChange={(event) => selectCharacter(event.target.value)}
          >
            {uploadActive && <option value="upload">Uploaded portrait</option>}
            {characters.map((entry) => (
              <option key={entry.id} value={entry.id}>
                {entry.displayName}
              </option>
            ))}
          </select>
          <UploadButton
            ariaLabel="Upload a portrait"
            accept="image/png,image/webp,image/jpeg"
            onChange={(url) => updateForm({ portraitUploadUrl: url })}
          />
        </div>
      </Field>

      <Field label="Portrait variant">
        <select
          value={form.variantId}
          onChange={(event) => updateForm({ variantId: event.target.value })}
          disabled={uploadActive || variants.length === 0}
        >
          {variants.map((variant) => (
            <option key={variant.id} value={variant.id}>
              {variant.label}
              {variant.eyes.length === 0 ? ' (mouth only)' : ''}
            </option>
          ))}
        </select>
      </Field>
    </>
  )
}
