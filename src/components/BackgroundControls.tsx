import type { AssetStore } from '../assets/AssetStore'
import { formatName } from '../domain/format'
import type { AnimatorFormState } from '../domain/form'
import { Field } from './ui/Field'
import { SelectMenu, type SelectOption } from './ui/SelectMenu'
import { UploadButton } from './ui/UploadButton'

interface BackgroundControlsProps {
  store: AssetStore
  form: AnimatorFormState
  updateForm: (patch: Partial<AnimatorFormState>) => void
}

export function BackgroundControls({ store, form, updateForm }: BackgroundControlsProps) {
  const uploadActive = !!form.backgroundUploadUrl
  const options: SelectOption[] = [
    ...(uploadActive ? [{ value: 'upload', label: 'Uploaded background' }] : []),
    ...Object.keys(store.backgroundManifest.items).map((key) => ({
      value: `preset:${key}`,
      label: formatName(key),
    })),
    { value: 'green', label: 'greenscreen' },
  ]

  const selectBackground = (choice: string) => {
    if (choice === 'upload') return
    updateForm({ backgroundChoice: choice, backgroundUploadUrl: null })
  }

  return (
    <Field label="Background">
      <div className="select-row">
        <SelectMenu
          value={uploadActive ? 'upload' : form.backgroundChoice}
          options={options}
          onChange={selectBackground}
          ariaLabel="Background"
        />
        <UploadButton
          ariaLabel="Upload a background"
          accept="image/png,image/webp,image/jpeg"
          onChange={(url) => updateForm({ backgroundUploadUrl: url })}
        />
      </div>
    </Field>
  )
}
