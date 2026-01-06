export interface ValidationRule {
  required?: boolean
  minLength?: number
  maxLength?: number
  pattern?: RegExp
  email?: boolean
  custom?: (value: string) => boolean | string
}

export interface ValidationRules {
  [key: string]: ValidationRule
}

export interface ValidationErrors {
  [key: string]: string[]
}

export function validateField(value: string, rules: ValidationRule): string[] {
  const errors: string[] = []

  if (rules.required && !value.trim()) {
    errors.push('This field is required')
  }

  if (rules.minLength && value.length < rules.minLength) {
    errors.push(`Must be at least ${rules.minLength} characters`)
  }

  if (rules.maxLength && value.length > rules.maxLength) {
    errors.push(`Must be at most ${rules.maxLength} characters`)
  }

  if (rules.pattern && !rules.pattern.test(value)) {
    errors.push('Invalid format')
  }

  if (rules.email && !isValidEmail(value)) {
    errors.push('Invalid email address')
  }

  if (rules.custom) {
    const result = rules.custom(value)
    if (result !== true) {
      errors.push(typeof result === 'string' ? result : 'Invalid value')
    }
  }

  return errors
}

export function validateForm(data: Record<string, string>, rules: ValidationRules): ValidationErrors {
  const errors: ValidationErrors = {}

  Object.keys(rules).forEach((field) => {
    const fieldErrors = validateField(data[field] || '', rules[field])
    if (fieldErrors.length > 0) {
      errors[field] = fieldErrors
    }
  })

  return errors
}

export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

export function isValidPassword(password: string): boolean {
  return password.length >= 8
}

export function hasErrors(errors: ValidationErrors): boolean {
  return Object.keys(errors).some((key) => errors[key]?.length > 0)
}
