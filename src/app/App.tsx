import { useMemo, useRef } from 'react'
import { useAnimator } from './useAnimator'
import { useExport } from './useExport'
import { usePreviewLoop } from './usePreviewLoop'
import { publicUrl } from '../assets/publicUrl'
import { ControlPanel } from '../components/ControlPanel'
import { ExportPanel } from '../components/ExportPanel'
import { LoadingScreen } from '../components/LoadingScreen'
import { PreviewCanvas } from '../components/PreviewCanvas'
import { RansomText } from '../components/ui/RansomText'
import { buildRenderSpec } from '../domain/buildRenderSpec'
import { computeTimeline } from '../domain/timeline'
import '../styles.css'

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { form, updateForm, store, error: assetError } = useAnimator()

  const spec = useMemo(() => buildRenderSpec(form, store?.backgroundManifest), [form, store])
  const timeline = useMemo(
    () => (store ? computeTimeline(spec, store.textboxManifest) : null),
    [spec, store],
  )

  usePreviewLoop({ canvasRef, store, spec, timeline })
  const exportState = useExport({ store, spec, timeline })

  if (assetError && !store) return <div className="fatal">Failed to start: {assetError}</div>
  if (!store) return <LoadingScreen />

  return (
    <main className="app">
      <div className="backdrop" aria-hidden="true">
        <div
          className="backdrop-stars"
          style={{ backgroundImage: `url(${publicUrl('overlay/stars.webp')})` }}
        />
        <div
          className="backdrop-city"
          style={{ backgroundImage: `url(${publicUrl('overlay/city-red.webp')})` }}
        />
      </div>
      <div className="layout">
        <div className="controls-column">
          <h1 className="site-title">
            <img className="site-logo" src={publicUrl('logo.webp')} alt="P5R" />
            <RansomText text="Animator" />
          </h1>
          <ControlPanel store={store} form={form} updateForm={updateForm} />
        </div>
        <PreviewCanvas canvasRef={canvasRef}>
          {store && (
            <ExportPanel state={exportState} error={assetError || exportState.error} />
          )}
        </PreviewCanvas>
      </div>
    </main>
  )
}
