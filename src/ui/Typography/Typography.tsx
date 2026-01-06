import type { TypographyProps } from './Typography.types'

const Typography = ({
  children,
  variant = 'body',
  color = 'gray',
  className = '',
  align = 'left',
  weight = 'normal',
  gutterBottom = false
}: TypographyProps) => {
  const variantStyles = {
    h1: 'text-4xl font-semibold tracking-tight',
    h2: 'text-3xl font-semibold tracking-tight',
    h3: 'text-2xl font-semibold',
    h4: 'text-xl font-semibold',
    h5: 'text-lg font-semibold',
    h6: 'text-base font-semibold',
    body: 'text-base font-normal',
    lead: 'text-lg font-normal leading-relaxed',
    small: 'text-sm font-normal',
    caption: 'text-xs font-normal'
  }

  const colorStyles = {
    primary: 'text-primary',
    secondary: 'text-secondary',
    success: 'text-success',
    error: 'text-error',
    warning: 'text-warning',
    gray: 'text-gray-900'
  }

  const alignStyles = {
    left: 'text-left',
    center: 'text-center',
    right: 'text-right'
  }

  const weightStyles = {
    normal: 'font-normal',
    medium: 'font-medium',
    semibold: 'font-semibold',
    bold: 'font-bold'
  }

  const gutterStyle = gutterBottom ? 'mb-4' : ''

  const classes = `${variantStyles[variant]} ${colorStyles[color]} ${alignStyles[align]} ${weightStyles[weight]} ${gutterStyle} ${className}`

  if (variant === 'h1') return <h1 className={classes}>{children}</h1>
  if (variant === 'h2') return <h2 className={classes}>{children}</h2>
  if (variant === 'h3') return <h3 className={classes}>{children}</h3>
  if (variant === 'h4') return <h4 className={classes}>{children}</h4>
  if (variant === 'h5') return <h5 className={classes}>{children}</h5>
  if (variant === 'h6') return <h6 className={classes}>{children}</h6>

  return <p className={classes}>{children}</p>
}

export default Typography
