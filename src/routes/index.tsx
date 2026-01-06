import { lazy } from 'react'

const LoginView = lazy(() => import('../views/LoginView/LoginView'))
const FaceCaptureView = lazy(() => import('../views/FaceCaptureView/FaceCaptureView'))
const VideoCallView = lazy(() => import('../views/VideoCallView/VideoCallView'))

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
    path: '/face-capture',
    component: FaceCaptureView,
    protected: false,
    title: 'Face Capture'
  },
  {
    path: '/video-call',
    component: VideoCallView,
    protected: true,
    title: 'Video Call'
  }
]

export default routes
