import type { InputProps } from './Input.types'

export function Input({
  type = 'text',
  name,
  id,
  placeholder,
  value,
  defaultValue,
  size = 'md',
  disabled = false,
  readOnly = false,
  required = false,
  error = false,
  helperText,
  fullWidth = false,
  onChange,
  onFocus,
  onBlur,
  className = '',
  autoComplete
}: InputProps) {
  const baseStyles = 'block w-full rounded-md border bg-white text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 transition-colors duration-200'

  const sizeStyles = {
    sm: 'px-2 py-1.5 text-sm',
    md: 'px-3 py-2 text-base',
    lg: 'px-4 py-3 text-lg'
  }

  const errorStyles = error
    ? 'border-error focus:border-error focus:ring-error'
    : 'border-gray-300 focus:border-primary focus:ring-primary'

  const classes = `${baseStyles} ${sizeStyles[size]} ${errorStyles} ${fullWidth ? 'w-full' : ''} ${className}`

  return (
    <div className={fullWidth ? 'w-full' : ''}>
      <input
        type={type}
        name={name}
        id={id}
        placeholder={placeholder}
        value={value}
        defaultValue={defaultValue}
        disabled={disabled}
        readOnly={readOnly}
        required={required}
        autoComplete={autoComplete}
        onChange={onChange}
        onFocus={onFocus}
        onBlur={onBlur}
        className={classes}
      />
      {helperText && (
        <p className={`mt-1 text-sm ${error ? 'text-error' : 'text-gray-500'}`}>
          {helperText}
        </p>
      )}
    </div>
  )
}

export default Input
