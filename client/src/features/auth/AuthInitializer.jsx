
import { useEffect } from 'react'
import { useDispatch } from 'react-redux'
import { useQueryClient } from '@tanstack/react-query'

import { getUserProfile } from '../../services/authService'
import {
  setUser,
  clearAuth,
  setAuthChecked,
} from './authSlice'

function AuthInitializer({ children }) {
  const dispatch = useDispatch()
  const queryClient = useQueryClient()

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
      } catch (requestError) {
        const status = requestError?.response?.status
        if (status === 401 || status === 403) {
          localStorage.removeItem('token')
          dispatch(clearAuth())
          queryClient.clear()
        }
      } finally {
        dispatch(setAuthChecked())
      }
    }

    restoreSession()
  }, [dispatch, queryClient])

  return children
}

export default AuthInitializer
