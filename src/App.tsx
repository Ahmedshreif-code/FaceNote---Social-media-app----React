import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import MainLayout from './layout/MainLayout'
import Home from './Pages/Home'
import Login from './Pages/Login'
import Register from './Pages/Register'
import Notfound from './Pages/Notfound'
import AuthLayout from './layout/AuthLayout'
import toast, { ToastBar, Toaster } from 'react-hot-toast'
import Profile from './Pages/Profile'
import Notifications from './Pages/Notifications'
import ProtectedRoute from './Routes/ProtectedRoute'
import GuestRoute from './Routes/GuestRoute'
import AuthContextProvider from './Context/AuthContext/AuthContextProvider'
import PostDetails from './Pages/PostDetails'
import Settings from './Pages/Settings'

const router = createBrowserRouter([
  {
    path: '/404',
    element: <Notfound />
  },
  {
    path: '',
    element: <MainLayout />,
    children: [
      {
        index: true,
        element: (
          <ProtectedRoute>
            <Home />
          </ProtectedRoute>
        )
      },{
        path: "/:PostId",
        element: (
          <ProtectedRoute>
            <PostDetails />
          </ProtectedRoute>
        )
      },
      {
        path: 'profile',
        element: (
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        )
      },
      {
        path: 'notifications',
        element: (
          <ProtectedRoute>
            <Notifications />
          </ProtectedRoute>
        )
      },
      {
        path: 'settings',
        element: (
          <ProtectedRoute>
            <Settings />
          </ProtectedRoute>
        )
      }
    ]
  },
  {
    path: '/auth',
    element: <AuthLayout />,
    children: [
      {
        path: 'login',
        element: (
          <GuestRoute>
            <Login />
          </GuestRoute>
        )
      },
      {
        path: 'register',
        element: (
          <GuestRoute>
            <Register />
          </GuestRoute>
        )
      }
    ]
  },
  { path: '*', element: <Notfound /> }
])

function App () {
  return (
    <>
      <AuthContextProvider>
        <RouterProvider router={router} />
        <Toaster
          position='bottom-right'
          gutter={12}
          toastOptions={{
            duration: 3000,
            style: {
              maxWidth: 'min(380px, calc(100vw - 32px))',
              padding: '14px 18px',
              border: '1px solid #e5e7eb',
              borderRadius: '14px',
              background: '#ffffff',
              color: '#1f2937',
              boxShadow: '0 12px 32px rgba(15, 23, 42, 0.14)',
              fontSize: '14px',
              fontWeight: 500
            },
            success: {
              iconTheme: {
                primary: '#16a34a',
                secondary: '#f0fdf4'
              },
              style: {
                borderLeft: '4px solid #22c55e'
              }
            },
            error: {
              iconTheme: {
                primary: '#dc2626',
                secondary: '#fef2f2'
              },
              style: {
                borderLeft: '4px solid #ef4444'
              }
            }
          }}
        >
          {t => (
            <div
              role='button'
              tabIndex={0}
              aria-label='Dismiss notification'
              className='toast-progress-container cursor-pointer'
              onClick={() => toast.dismiss(t.id)}
              onKeyDown={event => {
                if (event.key === 'Escape' || event.key === ' ') {
                  event.preventDefault()
                  toast.dismiss(t.id)
                }
              }}
            >
              <ToastBar toast={t} />
              {t.visible && (
                <div className='toast-progress-track' aria-hidden='true'>
                  <span
                    className={`toast-progress-fill toast-progress-fill--${t.type}`}
                  />
                </div>
              )}
            </div>
          )}
        </Toaster>
      </AuthContextProvider>
    </>
  )
}

export default App
