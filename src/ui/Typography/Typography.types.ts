export type TypographyVariant = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'body' | 'lead' | 'small' | 'caption'

export type TypographyColor = 'primary' | 'secondary' | 'success' | 'error' | 'warning' | 'gray'

export interface TypographyProps {
  children: React.ReactNode
  variant?: TypographyVariant
  color?: TypographyColor
  className?: string
  align?: 'left' | 'center' | 'right'
  weight?: 'normal' | 'medium' | 'semibold' | 'bold'
  gutterBottom?: boolean
}
