
import { useEffect } from 'react'
import { useDispatch } from 'react-redux'

import { getUserProfile } from '../../services/authService'
import {
  setUser,
  clearAuth,
  setAuthChecked,
} from './authSlice'

function AuthInitializer({ children }) {
  const dispatch = useDispatch()

  useEffect(() => {
    const restoreSession = async () => {
      const token = localStorage.getItem('token')

      if (!token) {
        dispatch(setAuthChecked())
        return
      }

      try {
        const response = await getUserProfile()
        dispatch(setUser(response.user))
      } catch (error) {
        localStorage.removeItem('token')
        dispatch(clearAuth())
      } finally {
        dispatch(setAuthChecked())
      }
    }

    restoreSession()
  }, [dispatch])

  return children
}

export default AuthInitializer
