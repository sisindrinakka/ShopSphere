import api from './api'

export const updateSellerProfile = async (profileData) => {
  const response = await api.put('/seller/profile', profileData)
  return response.data
}
