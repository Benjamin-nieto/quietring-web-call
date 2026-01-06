import type { CardProps } from './Card.types'

export function Card({
  children,
  className = '',
  padding = 'md',
  shadow = 'sm',
  hover = false,
  bordered = false,
  onClick
}: CardProps) {
  const baseStyles = 'rounded-lg bg-white transition-all duration-200'

  const paddingStyles = {
    none: '',
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8'
  }

  const shadowStyles = {
    none: '',
    sm: 'shadow-sm',
    md: 'shadow-md',
    lg: 'shadow-lg'
  }

  const hoverStyles = hover ? 'hover:shadow-lg hover:scale-[1.02] cursor-pointer' : ''

  const borderStyles = bordered ? 'border border-gray-200' : ''

  const clickableStyles = onClick ? 'cursor-pointer' : ''

  const classes = `${baseStyles} ${paddingStyles[padding]} ${shadowStyles[shadow]} ${hoverStyles} ${borderStyles} ${clickableStyles} ${className}`

  const content = <div className={classes} onClick={onClick}>{children}</div>

  return content
}

export default Card
