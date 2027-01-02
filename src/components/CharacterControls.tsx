import type { AssetStore } from '../assets/AssetStore'
import { characterSelectionPatch } from '../domain/characterDefaults'
import type { AnimatorFormState } from '../domain/form'
import { Field } from './ui/Field'
import { SelectMenu, type SelectOption } from './ui/SelectMenu'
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
  const characterOptions: SelectOption[] = [
    ...(uploadActive ? [{ value: 'upload', label: 'Uploaded portrait' }] : []),
    ...characters.map((entry) => ({ value: entry.id, label: entry.displayName })),
  ]
  const variantOptions: SelectOption[] = variants.map((variant) => ({
    value: variant.id,
    label: `${variant.label}${variant.eyes.length === 0 ? ' (mouth only)' : ''}`,
  }))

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
          <SelectMenu
            value={uploadActive ? 'upload' : form.characterId}
            options={characterOptions}
            onChange={selectCharacter}
            ariaLabel="Character"
          />
          <UploadButton
            ariaLabel="Upload a portrait"
            accept="image/png,image/webp,image/jpeg"
            onChange={(url) => updateForm({ portraitUploadUrl: url })}
          />
        </div>
      </Field>

      <Field label="Portrait variant">
        <SelectMenu
          value={form.variantId}
          options={variantOptions}
          onChange={(variantId) => updateForm({ variantId })}
          ariaLabel="Portrait variant"
          disabled={uploadActive || variants.length === 0}
        />
      </Field>
    </>
  )
}
