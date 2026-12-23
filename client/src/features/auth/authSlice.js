
import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  user: null,
  isAuthenticated: false,
  authChecked: false,
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setUser: (state, action) => {
      state.user = action.payload
      state.isAuthenticated = Boolean(action.payload)
    },

    clearAuth: (state) => {
      state.user = null
      state.isAuthenticated = false
    },

    setAuthChecked: (state) => {
      state.authChecked = true
    },
  },
})

export const {
  setUser,
  clearAuth,
  setAuthChecked,
} = authSlice.actions

export default authSlice.reducer
