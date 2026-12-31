import { useRef, type ChangeEvent } from 'react'

interface UploadButtonProps {
  ariaLabel: string
  accept: string
  onChange: (url: string) => void
}

export function UploadButton({ ariaLabel, accept, onChange }: UploadButtonProps) {
  const inputRef = useRef<HTMLInputElement>(null)

  const readFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    event.target.value = ''

    const reader = new FileReader()
    reader.onload = () => onChange(String(reader.result))
    reader.readAsDataURL(file)
  }

  return (
    <>
      <button
        type="button"
        className="upload-button"
        aria-label={ariaLabel}
        title={ariaLabel}
        onClick={() => inputRef.current?.click()}
      >
        <svg className="upload-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <path
            d="M12 16V4m0 0L7 9m5-5 5 5M5 15v1a3 3 0 0 0 3 3h8a3 3 0 0 0 3-3v-1"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
      <input ref={inputRef} type="file" accept={accept} hidden onChange={readFile} />
    </>
  )
}
