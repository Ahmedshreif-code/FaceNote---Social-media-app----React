import {
  createContext,
  type Dispatch,
  type SetStateAction
} from 'react'
import type { UserProfile } from '../../Interfaces/User'

type AuthContextType = {
  isAuthenticated: boolean
  setIsAuthenticated: Dispatch<SetStateAction<boolean>>
  user?: UserProfile
  setUser: Dispatch<SetStateAction<UserProfile | undefined>>
  logout?: () => void
  unreadNotificationsCount: number
  setUnreadNotificationsCount: Dispatch<SetStateAction<number>>
}

export const AuthContext = createContext<AuthContextType>({
  isAuthenticated: false,
  setIsAuthenticated: () => {},
  user: undefined,
  setUser: () => {},
  logout: () => {},
  unreadNotificationsCount: 0,
  setUnreadNotificationsCount: () => {}
})