import { useEffect, useState, type ReactNode } from 'react'
import { AuthContext } from './AuthContext'
import axios from 'axios'
import toast from 'react-hot-toast'
import notificationService from '../../Services/NotificationServices'
import { apiBaseUrl } from '../../Services/api'
import type { UserProfile } from '../../Interfaces/User'

type AuthContextProviderProps = {
  children: ReactNode
}

export default function AuthContextProvider ({
  children
}: AuthContextProviderProps) {
  const [isAuthenticated, setIsAuthenticated] = useState(
    !!localStorage.getItem('token')
  )
  const [user, setUser] = useState<UserProfile | undefined>(undefined)
  const [unreadNotificationsCount, setUnreadNotificationsCount] = useState(0)
  function GetuserProfile () {
    axios
      .get(`${apiBaseUrl}/users/profile-data`, {
        headers: {
          token: localStorage.getItem('token')
        }
      })
      .then(res => {
        setUser(res.data.data.user)
      })
      .catch(err => {
        if (err.response && err.response.status === 401) {
          localStorage.removeItem('token')
          toast.error('Session expired. Please log in again.', {
            id: 'session-expired'
          })
          setUnreadNotificationsCount(0)
          setIsAuthenticated(false)
        }
      })
  }
  function logout () {
    localStorage.removeItem('token')
    setIsAuthenticated(false)
    setUser(undefined)
    setUnreadNotificationsCount(0)
    toast.success('Logged out successfully.')
  }
  useEffect(() => {
    if (localStorage.getItem('token')) {
      GetuserProfile()
    }
  }, [isAuthenticated])

  useEffect(() => {
    if (!isAuthenticated) return

    let isActive = true
    const loadUnreadNotificationsCount = async () => {
      try {
        const response =
          await notificationService.getUnreadNotificationsCount()
        if (isActive) {
          setUnreadNotificationsCount(response.data.unreadCount)
          toast.dismiss('unread-notifications-count-error')
        }
      } catch (error) {
        if (!isActive) return

        const message =
          axios.isAxiosError(error) &&
          typeof error.response?.data?.message === 'string'
            ? error.response.data.message
            : 'Unable to load unread notifications.'
        toast.error(message, { id: 'unread-notifications-count-error' })
      }
    }

    void loadUnreadNotificationsCount()
    const intervalId = window.setInterval(
      () => void loadUnreadNotificationsCount(),
      30_000
    )

    return () => {
      isActive = false
      window.clearInterval(intervalId)
    }
  }, [isAuthenticated])

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        setIsAuthenticated,
        user,
        setUser,
        logout,
        unreadNotificationsCount,
        setUnreadNotificationsCount
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
