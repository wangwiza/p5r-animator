import { useCallback, useEffect, useRef, useState } from 'react'
import type { AssetStore } from '../assets/AssetStore'
import type { RenderSpec, Timeline } from '../domain/types'

interface ExportParams {
  store: AssetStore | null
  spec: RenderSpec
  timeline: Timeline | null
}

type ExportKind = 'video' | 'gif'

export interface ExportController {
  status: string
  progress: number
  error: string
  isExporting: boolean
  exportVideo: () => Promise<void>
  exportGif: () => Promise<void>
}

const SUCCESS_MESSAGE_DURATION_MS = 5_000

function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  anchor.style.display = 'none'
  document.body.append(anchor)
  anchor.click()
  anchor.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000)
}

export function useExport({ store, spec, timeline }: ExportParams): ExportController {
  const [status, setStatus] = useState('')
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState('')
  const [isExporting, setIsExporting] = useState(false)
  const busyRef = useRef(false)

  useEffect(() => {
    if (isExporting || !status || error) return

    const timeoutId = window.setTimeout(() => {
      setStatus('')
      setProgress(0)
    }, SUCCESS_MESSAGE_DURATION_MS)

    return () => window.clearTimeout(timeoutId)
  }, [error, isExporting, status])

  const runExport = useCallback(
    async (kind: ExportKind) => {
      if (!store || !timeline || busyRef.current) return

      busyRef.current = true
      setIsExporting(true)
      setError('')
      setStatus(kind === 'gif' ? 'Encoding GIF…' : 'Rendering video…')
      setProgress(0)

      try {
        const api = await import('../export')
        const request = {
          spec,
          assets: store,
          timeline,
          onProgress: (value: number) => setProgress(value * 0.98),
        }
        const result = kind === 'gif' ? await api.exportGif(request) : await api.exportVideo(request)

        downloadBlob(result.blob, `p5r-dialogue.${result.extension}`)
        setStatus(result.note ? `Done. ${result.note}` : 'Done. Download started.')
        setProgress(1)
      } catch (cause) {
        console.error('Export failed:', cause)
        setError(cause instanceof Error ? cause.message : String(cause))
        setStatus('')
        setProgress(0)
      } finally {
        busyRef.current = false
        setIsExporting(false)
      }
    },
    [spec, store, timeline],
  )

  const exportVideo = useCallback(() => runExport('video'), [runExport])
  const exportGif = useCallback(() => runExport('gif'), [runExport])

  return {
    status,
    progress,
    error,
    isExporting,
    exportVideo,
    exportGif,
  }
}
