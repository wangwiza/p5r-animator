import type { ReactNode } from 'react'
import { RansomText } from './RansomText'

interface FieldProps {
  label: string
  children: ReactNode
  className?: string
}

export function Field({ label, children, className }: FieldProps) {
  return (
    <label className={className}>
      <RansomText text={label} />
      {children}
    </label>
  )
}
