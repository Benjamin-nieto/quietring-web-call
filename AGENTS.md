# AGENTS.md

## Build & Development Commands

### Core Commands
- `npm run dev` - Start development server with hot module replacement
- `npm run build` - Build for production (runs TypeScript compiler and Vite bundler)
- `npm run lint` - Run ESLint on the codebase
- `npm run preview` - Preview production build locally

### Type Checking
- `npx tsc --noEmit` - Type check without emitting files
- `npx tsc -b` - Build project with TypeScript compiler (used in build script)

### Testing
This project does not have a test framework configured yet.
When adding tests, consider using Vitest, Jest, or React Testing Library.
Update this file with test commands after framework setup.

## Code Style Guidelines

### File Structure
- Use `.tsx` extension for React components
- Use `.ts` extension for non-React TypeScript files
- All source files located in `src/` directory
- Public assets in `public/` directory
- TypeScript configuration in root: `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`

### Imports
- Use named imports from React: `import { useState, useEffect } from 'react'`
- Use absolute imports from `/` for root public assets: `import viteLogo from '/vite.svg'`
- Use relative imports with extensions for local files: `import App from './App.tsx'`
- Always include file extensions in imports (required by `verbatimModuleSyntax`)
- Group imports: React/external libraries first, local imports last
- Example import order:
  ```tsx
  import { useState, useEffect } from 'react'
  import reactLogo from './assets/react.svg'
  import viteLogo from '/vite.svg'
  import './App.css'
  ```

### TypeScript
- Strict mode enabled (`strict: true`)
- Target: ES2022, Modules: ESNext
- Type all function parameters and return types
- Use explicit types for complex objects
- Use non-null assertion operator (`!`) only when certain of non-null values
- Unused locals/parameters are prohibited (`noUnusedLocals`, `noUnusedParameters`)
- No fallthrough cases in switch statements
- Verbatim module syntax enabled: imports must include `.ts`/`.tsx` extensions
- Use `interface` for object shapes, `type` for unions/aliases
- Type example:
  ```tsx
  interface UserProps {
    name: string
    age: number
    onUpdate: (user: UserProps) => void
  }

  function User({ name, age, onUpdate }: UserProps) {
    // component logic
  }
  ```

### React
- Use functional components exclusively (no class components)
- Use hooks for state management: `useState`, `useEffect`, `useMemo`, `useCallback`
- Inline arrow functions for event handlers: `onClick={() => setCount(count + 1)}`
- Use `react-jsx` transform (no need to import React at top of files)
- Wrap root in `StrictMode` for development checks
- Avoid side effects in render body (use `useEffect` or `useLayoutEffect`)
- Component example:
  ```tsx
  function App() {
    const [count, setCount] = useState(0)
    const [isLoading, setIsLoading] = useState(false)

    useEffect(() => {
      document.title = `Count: ${count}`
    }, [count])

    return (
      <>
        <div className="card">
          <button onClick={() => setCount((prev) => prev + 1)}>
            count is {count}
          </button>
        </div>
      </>
    )
  }

  export default App
  ```

### Component Patterns
- Export default for main component: `export default App`
- Export named for utilities and types: `export interface Props`, `export const utils`
- Use fragments (`<>...</>`) to avoid wrapper divs when possible
- Descriptive prop names and component names (PascalCase)
- Keep components small and focused (single responsibility)
- Extract repeated logic into custom hooks or utility functions
- Props interface should be defined above component:
  ```tsx
  interface ButtonProps {
    label: string
    onClick: () => void
    variant?: 'primary' | 'secondary'
  }

  function Button({ label, onClick, variant = 'primary' }: ButtonProps) {
    return <button onClick={onClick}>{label}</button>
  }
  ```

### Error Handling
- Use TypeScript strict mode to catch type errors at compile time
- Prop validation through TypeScript interfaces/types
- For async operations, use try-catch blocks with proper error types
- Consider error boundaries for component-level error handling
- Example:
  ```tsx
  async function fetchData() {
    try {
      const response = await fetch('/api/data')
      if (!response.ok) {
        throw new Error('Network response was not ok')
      }
      return await response.json()
    } catch (error) {
      console.error('Failed to fetch data:', error)
      throw error
    }
  }
  ```

### Formatting
- Follow ESLint configuration
- Use ES2022 syntax
- Consistent indentation (2 or 4 spaces - maintain existing style)
- No trailing whitespace
- Max line length: typically 80-100 characters (use judgment)
- Use semicolons
- Use single quotes for strings unless string contains single quotes

### Naming Conventions
- Components: PascalCase (`App`, `UserProfile`, `Button`)
- Functions/variables: camelCase (`getUserData`, `isLoading`, `handleSubmit`)
- Constants: UPPER_SNAKE_CASE (`API_BASE_URL`, `MAX_RETRY_COUNT`)
- Interfaces/Types: PascalCase (`UserProps`, `ApiResponse`, `ConfigType`)
- Boolean variables: prefix with `is/has/should/can` (`isLoading`, `hasError`, `shouldUpdate`, `canEdit`)
- Custom hooks: prefix with `use` (`useFetchData`, `useLocalStorage`)
- Event handlers: prefix with `handle` (`handleClick`, `handleSubmit`, `handleChange`)
- File names: PascalCase for components (`Button.tsx`), camelCase for utilities (`utils.ts`, `api.ts`)

### Linting Rules
- ESLint config includes: TypeScript recommended, React Hooks rules, React Refresh
- Files in `dist/` and `node_modules/` are ignored by linter
- React Hooks rules enforce proper hook usage and dependency arrays
- Type-aware linting can be enabled for production (see README)
- Run `npm run lint` to check all files
- Fix auto-fixable issues with `npm run lint -- --fix`

### Development Notes
- React 19.2.0 with SWC for fast refresh (@vitejs/plugin-react-swc)
- Vite 7.2.4 as build tool
- Run `npm run lint` before committing changes
- Build process fails if TypeScript errors exist
- SWC compiler is faster than Babel for React transformations
- Use `npm run dev` for local development with HMR
- Use `npm run build` before deploying to production
- Preview production build locally with `npm run preview`
