import type { AssetStore } from '../assets/AssetStore'
import { formatName } from '../domain/format'
import type { AnimatorFormState } from '../domain/form'
import { Field } from './ui/Field'
import { UploadButton } from './ui/UploadButton'

interface BackgroundControlsProps {
  store: AssetStore
  form: AnimatorFormState
  updateForm: (patch: Partial<AnimatorFormState>) => void
}

export function BackgroundControls({ store, form, updateForm }: BackgroundControlsProps) {
  const uploadActive = !!form.backgroundUploadUrl

  const selectBackground = (choice: string) => {
    if (choice === 'upload') return
    updateForm({ backgroundChoice: choice, backgroundUploadUrl: null })
  }

  return (
    <Field label="Background">
      <div className="select-row">
        <select
          value={uploadActive ? 'upload' : form.backgroundChoice}
          onChange={(event) => selectBackground(event.target.value)}
        >
          {uploadActive && <option value="upload">Uploaded background</option>}
          {Object.keys(store.backgroundManifest.items).map((key) => (
            <option key={key} value={`preset:${key}`}>
              {formatName(key)}
            </option>
          ))}
          <option value="green">greenscreen</option>
        </select>
        <UploadButton
          ariaLabel="Upload a background"
          accept="image/png,image/webp,image/jpeg"
          onChange={(url) => updateForm({ backgroundUploadUrl: url })}
        />
      </div>
    </Field>
  )
}
