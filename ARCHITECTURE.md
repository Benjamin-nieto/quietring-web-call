# Project Architecture

## Structure Overview

This project follows a **UI/Components/View** architecture pattern with strong separation of concerns:

```
src/
├── ui/                 # Atomic components (lowest level)
├── components/         # Composed components (UI + business logic)
├── views/             # Page-level components
├── hooks/             # Custom React hooks
├── routes/            # Application routing configuration
├── services/          # API and external service integrations
├── types/             # TypeScript type definitions
├── styles/            # Global styles and design tokens
└── utils/             # Pure utility functions
```

## Layer Descriptions

### 1. UI Layer (`/ui`)

**Purpose**: Atomic, reusable components that have NO business logic

**Contains**: Button, Input, Card, Modal, Typography

**Characteristics**:
- Pure presentational components
- Receive all data via props
- No direct service calls
- No routing logic
- Highly reusable across the application

**Example**:
```tsx
// UI component - presentational only
<Button variant="primary" onClick={onClick}>
  Submit
</Button>
```

### 2. Components Layer (`/components`)

**Purpose**: Composed components that combine UI elements with common patterns

**Contains**: Layout, Header, Sidebar, Navbar, FormContainer

**Characteristics**:
- Combine multiple UI components
- May contain business logic for composition
- Handle state management for component-level concerns
- Still reusable across different views

**Example**:
```tsx
// Composed component - combines UI elements
<Layout header={<Header />} sidebar={<Sidebar />}>
  {children}
</Layout>
```

### 3. Views Layer (`/views`)

**Purpose**: Page-level components representing complete screens

**Contains**: LoginView, DashboardView, ProfileView

**Characteristics**:
- Consume components (NEVER UI directly)
- Manage page-level state
- Handle routing logic
- Orchestrate data fetching
- Coordinate multiple components

**Example**:
```tsx
// View - orchestrates components
function DashboardView() {
  const [data, setData] = useState()
  return (
    <Layout header={<Header />} sidebar={<Sidebar />}>
      <Card>{/* content */}</Card>
    </Layout>
  )
}
```

## Style System

### Variables (`/styles/variables.css`)

Complete design token system including:
- **Colors**: Primary (#EA592D), Secondary (#334295), Semantic colors
- **Typography**: Font sizes, weights, line heights, letter spacing
- **Spacing**: Consistent spacing scale (0-24)
- **Border Radius**: Sm, Md, Lg, Xl, Full
- **Shadows**: Xs to 2xl
- **Z-Index**: Layer management
- **Breakpoints**: Responsive design tokens

### Global Styles (`/styles/global.css`)

Includes:
- CSS reset and normalization
- Base HTML element styles
- Utility classes (flex, grid, spacing, etc.)
- Container system
- Typography defaults

## Hooks (`/hooks`)

Custom hooks following React best practices:
- **useLocalStorage**: Persistent state management
- **useToggle**: Boolean state with helper methods
- **useDebounce**: Debounced values
- **useFetch**: Data fetching with loading/error states

## Services (`/services`)

API integration layer:
- **api.ts**: Centralized HTTP client with methods (GET, POST, PUT, PATCH, DELETE)
- Error handling and response parsing
- Configuration via environment variables

## Types (`/types`)

TypeScript definitions:
- **user.ts**: User, Auth, Login/Register types
- **api.ts**: API response, Error, Pagination types

## Routes (`/routes`)

Application routing configuration:
- Route definitions with lazy loading
- Route protection flags
- Component mapping

## Utils (`/utils`)

Pure utility functions:
- **date.ts**: Date formatting and relative time
- **validation.ts**: Form validation utilities
- **string.ts**: String manipulation and formatting

## Design Principles

### 1. Single Responsibility
Each layer has a clear, focused purpose
- UI: Presentation only
- Components: Composition
- Views: Page orchestration

### 2. Dependency Direction
```
Views → Components → UI
  ↓         ↓
Hooks     Utils
  ↓
Services
```

**Rules**:
- Views use Components (never UI directly)
- Components use UI
- UI never calls Services
- Hooks are used in Views or Components
- Utils can be used anywhere

### 3. Reusability
- UI components are highly reusable
- Components are reusable across views
- Views are unique to each page

### 4. Scalability
- Easy to add new UI components
- Simple to create new views
- Straightforward to add services
- Maintainable with clear structure

## Usage Guidelines

### When to create a UI component:
- Simple, presentational element
- Used in multiple places
- No business logic
- Example: Button, Input, Card

### When to create a Component:
- Combines multiple UI elements
- Has some business logic
- Reusable pattern
- Example: Layout, Sidebar, FormContainer

### When to create a View:
- Represents a complete page/route
- Orchestrates multiple components
- Manages page state
- Example: LoginView, DashboardView

## Development Workflow

1. **Add UI component**: For new atomic elements
2. **Add Component**: For reusable patterns
3. **Add View**: For new pages
4. **Add Hook**: For reusable stateful logic
5. **Add Service**: For API integrations
6. **Add Type**: For TypeScript definitions
7. **Add Utility**: For pure functions

## Best Practices

✅ **DO**:
- Type all props explicitly
- Use custom hooks for stateful logic
- Keep components small and focused
- Use CSS variables instead of hardcoded values
- Follow the dependency direction rules

❌ **DON'T**:
- Put business logic in UI components
- Call services from UI components
- Mix UI and Components in Views (only use Components)
- Duplicate code - extract to Components or UI
- Use inline styles (use utility classes or CSS modules)

## Color Palette

### Primary
- Primary: #EA592D
- Hover: #d14a22
- Light: rgba(234, 89, 45, 0.1)
- On Primary: #FFFFFF

### Secondary
- Secondary: #334295
- Hover: #2a3578
- Light: rgba(51, 66, 149, 0.1)
- On Secondary: #FFFFFF

### Neutral Scale
- 50-900: Grayscale for backgrounds, text, borders

## Next Steps

This architecture provides:
✅ Clean, modular structure
✅ Clear separation of concerns
✅ Consistent design system
✅ Scalable foundation
✅ Strong TypeScript typing
✅ Reusable components and utilities

Ready to build any React application!
