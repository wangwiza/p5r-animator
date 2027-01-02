import type { AssetStore } from '../assets/AssetStore'
import type { ExportController } from '../app/useExport'
import type { AnimatorFormState } from '../domain/form'
import { BackgroundControls } from './BackgroundControls'
import { CharacterControls } from './CharacterControls'
import { DialogueControls } from './DialogueControls'
import { ExportPanel } from './ExportPanel'

interface ControlPanelProps {
  store: AssetStore | null
  form: AnimatorFormState
  updateForm: (patch: Partial<AnimatorFormState>) => void
  exportState: ExportController
  error: string
}

export function ControlPanel({
  store,
  form,
  updateForm,
  exportState,
  error,
}: ControlPanelProps) {
  return (
    <section className="controls">
      {!store ? (
        <p>Loading assets…</p>
      ) : (
        <>
          <div className="controls-scroll">
            <BackgroundControls store={store} form={form} updateForm={updateForm} />
            <CharacterControls store={store} form={form} updateForm={updateForm} />
            <DialogueControls form={form} updateForm={updateForm} />
          </div>
          <ExportPanel state={exportState} error={error} />
        </>
      )}
    </section>
  )
}
