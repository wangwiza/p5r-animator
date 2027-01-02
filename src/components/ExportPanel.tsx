import type { ExportController } from '../app/useExport'
import { JiggleQuads } from './ui/JiggleQuads'
import { RansomText } from './ui/RansomText'

interface ExportPanelProps {
  state: ExportController
  error: string
}

export function ExportPanel({ state, error }: ExportPanelProps) {
  const extension = state.downloadName.split('.').pop()?.toUpperCase()

  return (
    <div className="export-panel">
      <button
        type="button"
        className="export"
        onClick={state.exportVideo}
        disabled={!!state.status && state.progress < 1}
      >
        <span className="export-content">
          <RansomText text="Export video" />
          <JiggleQuads paused={!!state.status && state.progress < 1}>
            <RansomText text="Export video" />
          </JiggleQuads>
        </span>
      </button>

      {state.status && <p className="status">{state.status}</p>}

      {state.progress > 0 && state.progress < 1 && (
        <div className="progress">
          <div style={{ width: `${state.progress * 100}%` }} />
        </div>
      )}

      {state.downloadUrl && (
        <a className="download" href={state.downloadUrl} download={state.downloadName}>
          <RansomText text={`Download ${extension}`} />
        </a>
      )}

      {error && <p className="error">{error}</p>}
    </div>
  )
}
