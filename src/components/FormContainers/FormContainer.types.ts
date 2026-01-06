import type { ReactNode } from 'react'

export interface FormContainerProps {
  children: ReactNode
  title?: string
  description?: string
  actions?: ReactNode
  onSubmit?: (event: React.FormEvent) => void
  className?: string
  loading?: boolean
}
