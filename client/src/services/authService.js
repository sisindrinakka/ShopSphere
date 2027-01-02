
import api from './api'

export const registerUser = async (userData) => {
  const response = await api.post('/auth/register', userData)
  return response.data
}

export const loginUser = async (credentials) => {
  const response = await api.post('/auth/login', credentials)
  return response.data
}

export const getUserProfile = async () => {
  const response = await api.get('/auth/profile')
  return response.data
}

export const changeUserPassword = async (passwordData) => {
  const response = await api.post('/auth/change-password', passwordData)
  if (response.data.token) {
    localStorage.setItem('token', response.data.token)
  }
  return response.data
}

export const requestPasswordReset = async (email) => {
  const response = await api.post('/auth/forgot-password', { email })
  return response.data
}

export const verifyPasswordResetOtp = async (email, otp) => {
  const response = await api.post('/auth/verify-otp', { email, otp })
  return response.data
}

export const resetUserPassword = async (
  verificationToken,
  newPassword,
  confirmPassword
) => {
  const response = await api.post('/auth/reset-password', {
    verificationToken,
    newPassword,
    confirmPassword,
  })
  return response.data
}
