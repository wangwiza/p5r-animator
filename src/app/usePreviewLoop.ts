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

const PREVIEW_FPS = 30
const FRAME_INTERVAL_MS = 1000 / PREVIEW_FPS
const FRAME_TOLERANCE_MS = 2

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
    let visible = true
    let lastRender = -Infinity
    const start = performance.now()

    const draw = (now: number) => {
      const { spec: currentSpec, timeline: currentTimeline } = latest.current
      if (!currentTimeline) return

      const time = ((now - start) / 1000) % currentTimeline.totalDuration
      renderFrame(ctx, currentSpec, store, currentTimeline, time)
    }

    const loop = (now: number) => {
      if (!visible) {
        frame = 0
        return
      }

      frame = requestAnimationFrame(loop)
      if (now - lastRender < FRAME_INTERVAL_MS - FRAME_TOLERANCE_MS) return

      lastRender = now
      draw(now)
    }

    const startLoop = () => {
      if (frame || !visible) return
      frame = requestAnimationFrame(loop)
    }

    const stopLoop = () => {
      if (frame) cancelAnimationFrame(frame)
      frame = 0
    }

    const observer = new IntersectionObserver((entries) => {
      const entry = entries[0]
      if (!entry) return

      visible = entry.isIntersecting
      if (visible) {
        lastRender = -Infinity
        startLoop()
      } else {
        stopLoop()
      }
    })

    observer.observe(canvas)
    startLoop()
    return () => {
      observer.disconnect()
      stopLoop()
    }
  }, [canvasRef, store, ready])
}
