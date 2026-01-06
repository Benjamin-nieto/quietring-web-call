import type { FormContainerProps } from './FormContainer.types'

export function FormContainer({
  children,
  title,
  description,
  actions,
  onSubmit,
  className = '',
  loading = false
}: FormContainerProps) {
  return (
    <div className={`max-w-2xl mx-auto ${className}`}>
      <div className="bg-white shadow-sm rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          {title && (
            <h2 className="text-xl font-semibold text-gray-900">
              {title}
            </h2>
          )}
          {description && (
            <p className="mt-1 text-sm text-gray-500">
              {description}
            </p>
          )}
        </div>
        <form onSubmit={onSubmit} className="px-6 py-6 space-y-6">
          {children}
          {actions && (
            <div className="pt-4 border-t border-gray-200">
              <div className="flex items-center justify-end space-x-3">
                {actions}
              </div>
            </div>
          )}
        </form>
      </div>
      {loading && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white rounded-lg p-6 shadow-xl">
            <div className="flex items-center space-x-3">
              <svg className="animate-spin h-5 w-5 text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <span className="text-gray-900 font-medium">Loading...</span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default FormContainer
