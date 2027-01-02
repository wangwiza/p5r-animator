import type { ReactNode, RefObject } from 'react'
import { CANVAS_HEIGHT, CANVAS_WIDTH } from '../domain/constants'

interface PreviewCanvasProps {
  canvasRef: RefObject<HTMLCanvasElement | null>
  children?: ReactNode
}

export function PreviewCanvas({ canvasRef, children }: PreviewCanvasProps) {
  return (
    <div className="preview-column">
      <section className="preview">
        <div className="preview-viewport">
          <canvas ref={canvasRef} width={CANVAS_WIDTH} height={CANVAS_HEIGHT} />
        </div>
      </section>
      {children}
      <footer className="preview-meta">
        <p className="preview-legal">
          Unofficial fan project, not affiliated with ATLUS or SEGA. Persona 5 Royal assets ©
          ATLUS/SEGA. Sprites:{' '}
          <a
            href="https://www.spriters-resource.com/playstation_4/persona5royal/"
            target="_blank"
            rel="noreferrer"
          >
            The Spriters Resource
          </a>
          . Textbox:{' '}
          <a
            href="https://www.youtube.com/@Vermilionaire/featured"
            target="_blank"
            rel="noreferrer"
          >
            Vermillionaire
          </a>
          .
        </p>
        <p className="preview-repo">
          Built by{' '}
          <a href="https://github.com/wangwiza" target="_blank" rel="noreferrer">
            wangwiza
          </a>
          {' · '}
          <a
            href="https://github.com/wangwiza/p5r-animator"
            target="_blank"
            rel="noreferrer"
          >
            Source on GitHub
          </a>
        </p>
      </footer>
    </div>
  )
}
