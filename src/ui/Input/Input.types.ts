export type InputType = 'text' | 'email' | 'password' | 'number' | 'tel' | 'url' | 'search'

export type InputSize = 'sm' | 'md' | 'lg'

export interface InputProps {
  type?: InputType
  name?: string
  id?: string
  placeholder?: string
  value?: string | number
  defaultValue?: string | number
  size?: InputSize
  disabled?: boolean
  readOnly?: boolean
  required?: boolean
  error?: boolean
  helperText?: string
  fullWidth?: boolean
  onChange?: (event: React.ChangeEvent<HTMLInputElement>) => void
  onFocus?: (event: React.FocusEvent<HTMLInputElement>) => void
  onBlur?: (event: React.FocusEvent<HTMLInputElement>) => void
  className?: string
  autoComplete?: string
}
