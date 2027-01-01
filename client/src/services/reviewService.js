import api from './api'

export const getProductReviews = async (productId, params = {}) => {
  const response = await api.get(`/products/${productId}/reviews`, {
    params,
  })

  return response.data
}

export const createProductReview = async (productId, reviewData) => {
  const response = await api.post(
    `/products/${productId}/reviews`,
    reviewData,
  )

  return response.data
}
