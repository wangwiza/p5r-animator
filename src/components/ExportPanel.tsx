import type { ExportController } from '../app/useExport'
import { JiggleQuads } from './ui/JiggleQuads'
import { RansomText } from './ui/RansomText'

interface ExportPanelProps {
  state: ExportController
  error: string
}

export function ExportPanel({ state, error }: ExportPanelProps) {
  const showProgress = state.isExporting
  const hasFeedback = Boolean(state.status || showProgress || error)

  return (
    <div className="export-panel">
      <div className="export-actions">
        <button
          type="button"
          className="export"
          onClick={state.exportVideo}
          disabled={state.isExporting}
        >
          <span className="export-content">
            <RansomText text="Export video" />
            <JiggleQuads paused={state.isExporting}>
              <RansomText text="Export video" />
            </JiggleQuads>
          </span>
        </button>

        <button
          type="button"
          className="export"
          onClick={state.exportGif}
          disabled={state.isExporting}
        >
          <span className="export-content">
            <RansomText text="Export GIF" />
            <JiggleQuads variant="gif" paused={state.isExporting}>
              <RansomText text="Export GIF" />
            </JiggleQuads>
          </span>
        </button>
      </div>

      {hasFeedback && (
        <div className="export-feedback">
          {state.status && <p className="status">{state.status}</p>}

          {showProgress && (
            <div
              className="progress"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(state.progress * 100)}
            >
              <div style={{ width: `${state.progress * 100}%` }} />
            </div>
          )}

          {error && <p className="error">{error}</p>}
        </div>
      )}
    </div>
  )
}
