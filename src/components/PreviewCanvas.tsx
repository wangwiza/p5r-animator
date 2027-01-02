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
          Unofficial fan project. Persona 5 Royal and related characters are copyright ©
          ATLUS/SEGA. Character sprites are derived from the game and sourced from{' '}
          <a
            href="https://www.spriters-resource.com/playstation_4/persona5royal/"
            target="_blank"
            rel="noreferrer"
          >
            The Spriters Resource
          </a>
          . Textbox asset by{' '}
          <a
            href="https://www.youtube.com/@Vermilionaire/featured"
            target="_blank"
            rel="noreferrer"
          >
            Vermillionaire
          </a>
          . Not affiliated with or endorsed by ATLUS or SEGA. Rights remain with their respective
          owners.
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
            View source on GitHub
          </a>
        </p>
      </footer>
    </div>
  )
}
