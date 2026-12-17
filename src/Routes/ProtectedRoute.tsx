import { Navigate } from 'react-router-dom'
import type { RouteProps } from '../Types/RouteProps'
import { useContext } from 'react'
import { AuthContext } from '../Context/AuthContext/AuthContext'

export default function ProtectedRoute ({ children }: RouteProps) {
  const { isAuthenticated } = useContext(AuthContext)
  return isAuthenticated ? children : <Navigate to={'/auth/login'} />
}
