import type { ExportController } from '../app/useExport'
import { JiggleQuads } from './ui/JiggleQuads'
import { RansomText } from './ui/RansomText'

interface ExportPanelProps {
  state: ExportController
  error: string
}

export function ExportPanel({ state, error }: ExportPanelProps) {
  const progress = Math.min(1, Math.max(0, state.progress))
  const message = error || state.status
  const isError = Boolean(error)
  const showProgress = state.isExporting || Boolean(message)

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

      {showProgress && (
        <div className={`export-progress${isError ? ' export-progress--error' : ''}`}>
          <div
            className="export-progress-track"
            role="progressbar"
            aria-label="Export progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress * 100)}
            aria-valuetext={message || undefined}
            aria-invalid={isError || undefined}
          >
            <div
              className="export-progress-fill"
              style={{ transform: `scaleX(${isError ? 1 : progress})` }}
            />
          </div>

          {message && (
            <p className="export-progress-text" role="status" title={message}>
              {message}
            </p>
          )}
        </div>
      )}
    </div>
  )
}
