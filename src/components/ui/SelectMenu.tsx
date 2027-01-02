import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react'
import { createPortal } from 'react-dom'

export interface SelectOption {
  value: string
  label: string
  disabled?: boolean
}

interface SelectMenuProps {
  value: string
  options: SelectOption[]
  onChange: (value: string) => void
  ariaLabel: string
  disabled?: boolean
}

interface MenuPosition {
  left: number
  top: number
  width: number
  maxHeight: number
}

const MENU_GAP = 4
const VIEWPORT_MARGIN = 8
const MAX_MENU_HEIGHT = 320

export function SelectMenu({
  value,
  options,
  onChange,
  ariaLabel,
  disabled = false,
}: SelectMenuProps) {
  const id = useId()
  const listboxId = `${id}-listbox`
  const optionId = (index: number) => `${id}-option-${index}`

  const triggerRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLUListElement>(null)
  const optionRefs = useRef<Array<HTMLLIElement | null>>([])

  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const [position, setPosition] = useState<MenuPosition | null>(null)

  const selectedIndex = options.findIndex((option) => option.value === value)
  const selectedOption = selectedIndex >= 0 ? options[selectedIndex] : undefined

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current
    if (!trigger) return

    const rect = trigger.getBoundingClientRect()
    const viewportWidth = window.innerWidth
    const viewportHeight = window.innerHeight
    if (rect.bottom <= 0 || rect.top >= viewportHeight) {
      setOpen(false)
      return
    }

    const width = Math.min(rect.width, Math.max(0, viewportWidth - VIEWPORT_MARGIN * 2))
    const maxLeft = Math.max(VIEWPORT_MARGIN, viewportWidth - width - VIEWPORT_MARGIN)
    const left = Math.min(Math.max(rect.left, VIEWPORT_MARGIN), maxLeft)
    const menu = menuRef.current
    const naturalHeight = menu
      ? Math.min(menu.scrollHeight, MAX_MENU_HEIGHT)
      : MAX_MENU_HEIGHT
    const below = Math.max(0, viewportHeight - rect.bottom - MENU_GAP - VIEWPORT_MARGIN)
    const above = Math.max(0, rect.top - MENU_GAP - VIEWPORT_MARGIN)
    const openAbove = below < naturalHeight && above > below
    const available = openAbove ? above : below
    const maxHeight = Math.min(MAX_MENU_HEIGHT, available)
    const height = Math.min(naturalHeight, maxHeight)
    const top = openAbove ? rect.top - MENU_GAP - height : rect.bottom + MENU_GAP

    setPosition({ left, top, width, maxHeight })
  }, [])

  const getInitialActiveIndex = useCallback(() => {
    if (selectedIndex >= 0 && !options[selectedIndex].disabled) return selectedIndex
    return options.findIndex((option) => !option.disabled)
  }, [options, selectedIndex])

  const openMenu = useCallback(() => {
    if (disabled || options.length === 0) return
    setActiveIndex(getInitialActiveIndex())
    setOpen(true)
  }, [disabled, getInitialActiveIndex, options.length])

  const selectOption = useCallback(
    (index: number) => {
      const option = options[index]
      if (!option || option.disabled) return
      setOpen(false)
      if (option.value !== value) onChange(option.value)
      triggerRef.current?.focus()
    },
    [onChange, options, value],
  )

  const moveActive = useCallback(
    (direction: 1 | -1) => {
      if (options.length === 0) return
      let next = activeIndex
      for (let step = 0; step < options.length; step += 1) {
        next = (next + direction + options.length) % options.length
        if (!options[next].disabled) {
          setActiveIndex(next)
          return
        }
      }
    },
    [activeIndex, options],
  )

  useLayoutEffect(() => {
    if (!open) return
    updatePosition()
  }, [open, options.length, updatePosition])

  useEffect(() => {
    if (!open) return

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target
      if (!(target instanceof Node)) return
      if (triggerRef.current?.contains(target) || menuRef.current?.contains(target)) return
      setOpen(false)
    }

    const handleScroll = (event: Event) => {
      const target = event.target
      if (target instanceof Node && menuRef.current?.contains(target)) return
      updatePosition()
    }

    const handleResize = () => updatePosition()
    const handleWindowBlur = () => setOpen(false)
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      setOpen(false)
      triggerRef.current?.focus()
    }

    document.addEventListener('pointerdown', handlePointerDown, true)
    document.addEventListener('keydown', handleKeyDown)
    window.addEventListener('scroll', handleScroll, true)
    window.addEventListener('resize', handleResize)
    window.addEventListener('blur', handleWindowBlur)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown, true)
      document.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('scroll', handleScroll, true)
      window.removeEventListener('resize', handleResize)
      window.removeEventListener('blur', handleWindowBlur)
    }
  }, [open, updatePosition])

  useEffect(() => {
    if (!open || activeIndex < 0 || !position) return
    optionRefs.current[activeIndex]?.scrollIntoView({ block: 'nearest' })
  }, [activeIndex, open, position])

  const handleTriggerKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return

    if (!open) {
      if (
        event.key === 'ArrowDown' ||
        event.key === 'ArrowUp' ||
        event.key === 'Enter' ||
        event.key === ' '
      ) {
        event.preventDefault()
        openMenu()
      }
      return
    }

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault()
        moveActive(1)
        break
      case 'ArrowUp':
        event.preventDefault()
        moveActive(-1)
        break
      case 'Home':
        event.preventDefault()
        setActiveIndex(options.findIndex((option) => !option.disabled))
        break
      case 'End':
        event.preventDefault()
        for (let index = options.length - 1; index >= 0; index -= 1) {
          if (!options[index].disabled) {
            setActiveIndex(index)
            break
          }
        }
        break
      case 'Enter':
      case ' ':
        event.preventDefault()
        selectOption(activeIndex)
        break
      case 'Escape':
        event.preventDefault()
        setOpen(false)
        break
      case 'Tab':
        setOpen(false)
        break
      default:
        break
    }
  }

  return (
    <div className="select-menu">
      <button
        ref={triggerRef}
        type="button"
        className="select-trigger"
        role="combobox"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listboxId : undefined}
        aria-activedescendant={open && activeIndex >= 0 ? optionId(activeIndex) : undefined}
        disabled={disabled}
        onClick={() => {
          if (open) setOpen(false)
          else openMenu()
        }}
        onKeyDown={handleTriggerKeyDown}
      >
        <span className="select-value">{selectedOption?.label ?? ''}</span>
        <svg
          className={`select-chevron${open ? ' select-chevron--open' : ''}`}
          viewBox="0 0 12 8"
          aria-hidden="true"
          focusable="false"
        >
          <path d="M1 1l5 5 5-5" />
        </svg>
      </button>

      {open &&
        position &&
        createPortal(
          <ul
            ref={menuRef}
            id={listboxId}
            className="select-options"
            role="listbox"
            aria-label={ariaLabel}
            style={{
              left: position.left,
              top: position.top,
              width: position.width,
              maxHeight: position.maxHeight,
            }}
          >
            {options.map((option, index) => (
              <li
                key={option.value}
                ref={(node) => {
                  optionRefs.current[index] = node
                }}
                id={optionId(index)}
                className={`select-option${index === activeIndex ? ' is-active' : ''}`}
                role="option"
                aria-selected={option.value === value}
                aria-disabled={option.disabled || undefined}
                onPointerEnter={() => {
                  if (!option.disabled) setActiveIndex(index)
                }}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => selectOption(index)}
              >
                {option.label}
              </li>
            ))}
          </ul>,
          document.body,
        )}
    </div>
  )
}
