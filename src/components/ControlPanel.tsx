import { useEffect, useRef, useState } from 'react'
import type { AssetStore } from '../assets/AssetStore'
import type { ExportController } from '../app/useExport'
import type { AnimatorFormState } from '../domain/form'
import { BackgroundControls } from './BackgroundControls'
import { CharacterControls } from './CharacterControls'
import { DialogueControls } from './DialogueControls'
import { ExportPanel } from './ExportPanel'

interface ControlPanelProps {
  store: AssetStore | null
  form: AnimatorFormState
  updateForm: (patch: Partial<AnimatorFormState>) => void
  exportState: ExportController
  error: string
}

export function ControlPanel({
  store,
  form,
  updateForm,
  exportState,
  error,
}: ControlPanelProps) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const scrollContentRef = useRef<HTMLDivElement>(null)
  const [canScrollDown, setCanScrollDown] = useState(false)

  useEffect(() => {
    const scroller = scrollRef.current
    if (!scroller) return

    const updateScrollHint = () => {
      const remaining = scroller.scrollHeight - scroller.clientHeight - scroller.scrollTop
      setCanScrollDown(scroller.scrollHeight > scroller.clientHeight + 1 && remaining > 2)
    }

    updateScrollHint()
    scroller.addEventListener('scroll', updateScrollHint, { passive: true })
    window.addEventListener('resize', updateScrollHint)
    const observer = new ResizeObserver(updateScrollHint)
    observer.observe(scroller)
    if (scrollContentRef.current) observer.observe(scrollContentRef.current)

    return () => {
      scroller.removeEventListener('scroll', updateScrollHint)
      window.removeEventListener('resize', updateScrollHint)
      observer.disconnect()
    }
  }, [store])

  const scrollDown = () => {
    const scroller = scrollRef.current
    if (!scroller) return
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    scroller.scrollBy({
      top: Math.max(160, scroller.clientHeight * 0.75),
      behavior: reduceMotion ? 'auto' : 'smooth',
    })
  }

  return (
    <section className="controls">
      {!store ? (
        <p>Loading assets…</p>
      ) : (
        <>
          <div className={`controls-scroll-wrap${canScrollDown ? ' has-more' : ''}`}>
            <div className="controls-scroll" ref={scrollRef}>
              <div ref={scrollContentRef}>
                <BackgroundControls store={store} form={form} updateForm={updateForm} />
                <CharacterControls store={store} form={form} updateForm={updateForm} />
                <DialogueControls form={form} updateForm={updateForm} />
              </div>
            </div>
            <button
              type="button"
              className="scroll-hint"
              onClick={scrollDown}
              aria-label="Scroll down for more settings"
            >
              <svg className="scroll-hint-arrow" viewBox="0 0 52 54" aria-hidden="true">
                <path d="M20 6H32V23H44L26 46L8 23H20Z" />
              </svg>
            </button>
          </div>
          <ExportPanel state={exportState} error={error} />
        </>
      )}
    </section>
  )
}
