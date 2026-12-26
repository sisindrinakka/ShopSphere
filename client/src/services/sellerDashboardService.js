import api from './api'

export const getSellerDashboard = async () => {
  const response = await api.get('/seller/dashboard')
  return response.data
}
