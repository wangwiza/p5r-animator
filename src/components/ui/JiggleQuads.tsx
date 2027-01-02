import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'

interface CornerMotion {
  x: number
  y: number
  ax: number
  ay: number
  px: number
  py: number
}

interface JiggleQuad {
  className: string
  corners: CornerMotion[]
  phaseOffset: number
  scale: number
}

export type JiggleQuadsVariant = 'video' | 'gif'

const TAU = Math.PI * 2
// The reference menu highlight loops over 24 frames at 60fps.
const LOOP_SECONDS = 0.4
const HARMONIC = 0.12
const HARMONIC_OFFSET = 1.1

// Corner orbits measured from the Persona 5 title-menu highlight (1080p
// pixels): each corner traces its own elongated orbit on the shared loop.
const ROLES = {
  L: { ax: 7.1, ay: 1.9, px: 128, py: 80 },
  T: { ax: 7.8, ay: 0.9, px: 10, py: 236 },
  R: { ax: 11.3, ay: 5, px: 50, py: 50 },
  B: { ax: 5.2, ay: 2.7, px: 109, py: 224 },
}

function buildCorners(
  points: Array<[number, number]>,
  roles: Array<keyof typeof ROLES>,
): CornerMotion[] {
  return points.map(([x, y], index) => ({ x, y, ...ROLES[roles[index]] }))
}

function buildVariant(
  bluePoints: Array<[number, number]>,
  cyanPoints: Array<[number, number]>,
): JiggleQuad[] {
  return [
    {
      className: 'option-quad option-quad--blue',
      // Top-left, top-right, bottom-right, bottom-left (clockwise).
      corners: buildCorners(bluePoints, ['L', 'T', 'R', 'B']),
      phaseOffset: 0,
      scale: 0.58,
    },
    {
      className: 'option-quad option-quad--cyan',
      corners: buildCorners(cyanPoints, ['L', 'T', 'R', 'B']),
      phaseOffset: Math.PI,
      scale: 0.68,
    },
  ]
}

const QUAD_VARIANTS: Record<JiggleQuadsVariant, JiggleQuad[]> = {
  video: buildVariant(
    [
      [12, 26],
      [96, 6],
      [96, 68],
      [2, 92],
    ],
    [
      [8, 28],
      [82, 2],
      [96, 74],
      [10, 98],
    ],
  ),
  gif: buildVariant(
    [
      [4, 6],
      [88, 26],
      [98, 92],
      [4, 68],
    ],
    [
      [18, 2],
      [92, 28],
      [90, 98],
      [4, 74],
    ],
  ),
}

function signed(value: number, unit: string): string {
  return `${value < 0 ? '-' : '+'} ${Math.abs(value).toFixed(2)}${unit}`
}

function polygonAt(quad: JiggleQuad, time: number): string {
  const base = (TAU * time) / LOOP_SECONDS + quad.phaseOffset
  const points = quad.corners.map((corner) => {
    const a1 = base + (corner.px * Math.PI) / 180
    const a2 = base + (corner.py * Math.PI) / 180
    const dx =
      quad.scale *
      corner.ax *
      (Math.cos(a1) + HARMONIC * Math.cos(2 * a1 + HARMONIC_OFFSET))
    const dy =
      quad.scale *
      corner.ay *
      (Math.cos(a2) + HARMONIC * Math.cos(2 * a2 + HARMONIC_OFFSET))
    return `calc(${corner.x}% ${signed(dx, 'px')}) calc(${corner.y}% ${signed(dy, 'px')})`
  })
  return `polygon(${points.join(', ')})`
}

interface JiggleQuadsProps {
  variant?: JiggleQuadsVariant
  paused?: boolean
  children?: ReactNode
}

export function JiggleQuads({ variant = 'video', paused = false, children }: JiggleQuadsProps) {
  const quads = QUAD_VARIANTS[variant]
  const cyanQuad = quads[1]
  const rootRef = useRef<HTMLSpanElement | null>(null)
  const layerRefs = useRef<Array<HTMLSpanElement | null>>([])
  const invertRef = useRef<HTMLSpanElement | null>(null)
  const elapsedRef = useRef(0)

  useEffect(() => {
    const layers = layerRefs.current
    const draw = (time: number) => {
      quads.forEach((quad, index) => {
        const layer = layers[index]
        if (layer) layer.style.clipPath = polygonAt(quad, time)
      })
      if (invertRef.current) {
        invertRef.current.style.clipPath = polygonAt(cyanQuad, time)
      }
    }

    draw(elapsedRef.current)
    if (paused) return

    const button = rootRef.current?.closest('button')
    if (!button) return

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    let running = false
    let previous = 0

    const stop = () => {
      if (frame) cancelAnimationFrame(frame)
      frame = 0
      running = false
    }

    const tick = (now: number) => {
      elapsedRef.current += Math.min(now - previous, 100) / 1000
      previous = now
      draw(elapsedRef.current)
      frame = requestAnimationFrame(tick)
    }

    const start = () => {
      if (running) return
      running = true
      previous = performance.now()
      frame = requestAnimationFrame(tick)
    }

    const sync = () => {
      const active =
        !button.disabled && (button.matches(':hover') || button.matches(':focus-visible'))

      if (!active) {
        stop()
        return
      }

      if (motionQuery.matches) {
        stop()
        draw(0)
        return
      }

      start()
    }

    sync()
    button.addEventListener('pointerenter', sync)
    button.addEventListener('pointerleave', sync)
    button.addEventListener('pointercancel', sync)
    button.addEventListener('focus', sync)
    button.addEventListener('blur', sync)
    motionQuery.addEventListener('change', sync)
    return () => {
      stop()
      button.removeEventListener('pointerenter', sync)
      button.removeEventListener('pointerleave', sync)
      button.removeEventListener('pointercancel', sync)
      button.removeEventListener('focus', sync)
      button.removeEventListener('blur', sync)
      motionQuery.removeEventListener('change', sync)
    }
  }, [cyanQuad, paused, quads])

  return (
    <span ref={rootRef} className="option-quads" aria-hidden="true">
      {quads.map((quad, index) => (
        <span
          key={quad.className}
          ref={(node) => {
            layerRefs.current[index] = node
          }}
          className={quad.className}
          style={{ clipPath: polygonAt(quad, 0) }}
        />
      ))}
      {children && (
        <span
          ref={invertRef}
          className="option-quad-invert"
          style={{ clipPath: polygonAt(cyanQuad, 0) }}
        >
          <span className="option-quad-copy">{children}</span>
        </span>
      )}
    </span>
  )
}
