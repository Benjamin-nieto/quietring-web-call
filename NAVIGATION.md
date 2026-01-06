# Navigation Configuration

This project uses **react-router-dom** for client-side routing.

## Installation

```bash
npm install react-router-dom
npm install -D @types/react-router-dom
```

## Routing Structure

### Routes Definition (`/src/routes/index.tsx`)

Routes are defined in a centralized configuration file:

```tsx
export interface RouteConfig {
  path: string
  component: React.LazyExoticComponent<React.ComponentType>
  protected?: boolean
  title?: string
}

export const routes: RouteConfig[] = [
  {
    path: '/login',
    component: LoginView,
    protected: false,
    title: 'Login'
  },
  {
    path: '/dashboard',
    component: DashboardView,
    protected: true,
    title: 'Dashboard'
  },
  {
    path: '/profile',
    component: ProfileView,
    protected: true,
    title: 'Profile'
  }
]
```

### Protected Routes (`/src/components/ProtectedRoute/ProtectedRoute.tsx`)

Protected routes check for authentication before rendering:

```tsx
export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const isAuthenticated = localStorage.getItem('isAuthenticated') === 'true'

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  return <>{children}</>
}
```

## Router Setup (`/src/App.tsx`)

The main App component configures the Router:

```tsx
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { routes } from './routes'
import { ProtectedRoute } from './components/ProtectedRoute/ProtectedRoute'

function App() {
  return (
    <Router>
      <Suspense fallback={<div>Loading...</div>}>
        <Routes>
          {routes.map((route) => (
            <Route
              key={route.path}
              path={route.path}
              element={
                route.protected ? (
                  <ProtectedRoute>
                    <route.component />
                  </ProtectedRoute>
                ) : (
                  <route.component />
                )
              }
            />
          ))}
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </Suspense>
    </Router>
  )
}
```

## Navigation in Components

### Using `useNavigate`

```tsx
import { useNavigate } from 'react-router-dom'

function MyComponent() {
  const navigate = useNavigate()

  const handleClick = () => {
    navigate('/dashboard')
  }

  return <button onClick={handleClick}>Go to Dashboard</button>
}
```

### Using `useLocation`

```tsx
import { useLocation } from 'react-router-dom'

function MyComponent() {
  const location = useLocation()

  return <div>Current path: {location.pathname}</div>
}
```

### Using `Link`

```tsx
import { Link } from 'react-router-dom'

function Navigation() {
  return (
    <nav>
      <Link to="/dashboard">Dashboard</Link>
      <Link to="/profile">Profile</Link>
    </nav>
  )
}
```

## Current Routes

| Path | Component | Protected | Description |
|------|-----------|-----------|-------------|
| `/` | Redirect | - | Redirects to `/login` |
| `/login` | LoginView | No | Login page |
| `/dashboard` | DashboardView | Yes | Main dashboard |
| `/profile` | ProfileView | Yes | User profile settings |
| `*` | Redirect | - | Catch-all redirects to `/login` |

## Authentication Flow

1. User navigates to any page
2. If route is protected, `ProtectedRoute` checks authentication
3. If not authenticated, redirects to `/login`
4. On successful login, sets `localStorage.setItem('isAuthenticated', 'true')`
5. User can now access protected routes
6. On logout, removes authentication flag and redirects to `/login`

## Adding New Routes

1. Create your view component in `/src/views/`
2. Add route configuration in `/src/routes/index.tsx`:

```tsx
export const routes: RouteConfig[] = [
  // ... existing routes
  {
    path: '/settings',
    component: lazy(() => import('../views/SettingsView/SettingsView')),
    protected: true,
    title: 'Settings'
  }
]
```

## Lazy Loading

All route components are lazy loaded for better performance:

```tsx
const DashboardView = lazy(() => import('../views/DashboardView/DashboardView'))
```

## Best Practices

- **Always use lazy loading** for route components
- **Use protected routes** for authenticated pages
- **Use `navigate()`** for programmatic navigation
- **Use `<Link />`** for declarative navigation (better for SEO and accessibility)
- **Handle authentication** consistently with `localStorage`
- **Provide fallback UI** for Suspense loading states

## Example: Navigation in Sidebar

```tsx
import { useNavigate } from 'react-router-dom'
import type { MenuItem } from '../../components/Sidebar/Sidebar.types'

export function DashboardView() {
  const navigate = useNavigate()
  const [activeMenuItem, setActiveMenuItem] = useState('dashboard')

  const menuItems: MenuItem[] = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      active: activeMenuItem === 'dashboard',
      onClick: () => navigate('/dashboard')
    },
    {
      id: 'profile',
      label: 'Profile',
      active: activeMenuItem === 'profile',
      onClick: () => navigate('/profile')
    }
  ]

  return (
    <Layout
      header={<Header title="Dashboard" />}
      sidebar={
        <Sidebar
          menuItems={menuItems}
          onItemClick={(item) => {
            setActiveMenuItem(item.id)
            if (item.onClick) item.onClick()
          }}
        />
      }
    >
      {/* Content */}
    </Layout>
  )
}
```
