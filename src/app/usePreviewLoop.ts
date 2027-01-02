import { useEffect, useRef, type RefObject } from 'react'
import type { AssetStore } from '../assets/AssetStore'
import type { RenderSpec, Timeline } from '../domain/types'
import { renderFrame } from '../render'

interface PreviewLoopParams {
  canvasRef: RefObject<HTMLCanvasElement | null>
  store: AssetStore | null
  spec: RenderSpec
  timeline: Timeline | null
}

export function usePreviewLoop({ canvasRef, store, spec, timeline }: PreviewLoopParams): void {
  const latest = useRef({ spec, timeline })

  useEffect(() => {
    latest.current = { spec, timeline }
  })

  const ready = !!store && !!timeline

  useEffect(() => {
    const canvas = canvasRef.current
    if (!store || !ready || !canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let frame = 0
    const start = performance.now()
    const loop = () => {
      const { spec: currentSpec, timeline: currentTimeline } = latest.current
      if (currentTimeline) {
        const time = ((performance.now() - start) / 1000) % currentTimeline.totalDuration
        renderFrame(ctx, currentSpec, store, currentTimeline, time)
      }
      frame = requestAnimationFrame(loop)
    }

    loop()
    return () => cancelAnimationFrame(frame)
  }, [canvasRef, store, ready])
}
