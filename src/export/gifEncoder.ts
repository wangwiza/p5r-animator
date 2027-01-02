import { GIFEncoder, applyPalette, quantize } from 'gifenc'
import { renderFrame } from '../render'
import { GIF_FPS, GIF_WIDTH } from './constants'
import { createRenderCanvas } from './renderCanvas'
import type { ExportRequest } from './types'

function yieldToBrowser(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 0))
}

export async function encodeGif({
  spec,
  assets,
  timeline,
  onProgress,
}: ExportRequest): Promise<Blob> {
  const { canvas, ctx } = createRenderCanvas(spec)
  const width = GIF_WIDTH
  const height = Math.max(1, Math.round((spec.height * width) / spec.width))

  const frameCanvas = document.createElement('canvas')
  frameCanvas.width = width
  frameCanvas.height = height
  const frameCtx = frameCanvas.getContext('2d', { willReadFrequently: true })
  if (!frameCtx) throw new Error('Canvas 2D is unavailable')
  frameCtx.imageSmoothingEnabled = true
  frameCtx.imageSmoothingQuality = 'high'

  const drawFrame = (time: number): Uint8ClampedArray => {
    renderFrame(ctx, spec, assets, timeline, time)
    frameCtx.drawImage(canvas, 0, 0, width, height)
    return frameCtx.getImageData(0, 0, width, height).data
  }

  // Build one shared 255-color palette from the fully composed hold frame
  // (background, portrait, textbox, name, and dialogue all visible). The
  // remaining color index is reserved for transparent unchanged pixels.
  const referenceTime = Math.min(
    timeline.textboxStart + timeline.enterDuration + timeline.loopDuration * 0.5,
    timeline.totalDuration,
  )
  const palette = quantize(drawFrame(referenceTime), 255)
  const transparentIndex = 255

  const gif = GIFEncoder({ initialCapacity: 1024 * 1024 })
  const totalFrames = Math.max(1, Math.ceil(timeline.totalDuration * GIF_FPS))
  const frameDuration = 1 / GIF_FPS
  const delay = frameDuration * 1000
  let previousIndexed: Uint8Array | null = null

  for (let index = 0; index < totalFrames; index += 1) {
    const time = Math.min(index * frameDuration, timeline.totalDuration)
    const rgba = drawFrame(time)
    const indexed = applyPalette(rgba, palette)

    if (previousIndexed) {
      // Only redraw pixels that changed; leave the rest transparent so the
      // static background and portrait compress well.
      const delta = new Uint8Array(indexed)
      for (let pixel = 0; pixel < delta.length; pixel += 1) {
        if (indexed[pixel] === previousIndexed[pixel]) delta[pixel] = transparentIndex
      }
      gif.writeFrame(delta, width, height, {
        delay,
        transparent: true,
        transparentIndex,
        dispose: 1,
      })
    } else {
      gif.writeFrame(indexed, width, height, { delay, palette })
    }
    previousIndexed = indexed

    onProgress((index + 1) / totalFrames)
    await yieldToBrowser()
  }

  gif.finish()
  return new Blob([new Uint8Array(gif.bytes())], { type: 'image/gif' })
}
