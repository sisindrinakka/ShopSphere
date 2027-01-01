import api from './api'

export const getSellerReviews = async (params = {}) => {
  const response = await api.get('/seller/reviews', { params })
  return response.data
}

export const getSellerReviewSummary = async () => {
  const response = await api.get('/seller/reviews/summary')
  return response.data
}
