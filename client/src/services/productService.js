
import api from './api'

export const getProducts = async (filters = {}) => {
  const response = await api.get('/products', {
    params: filters,
  })

  return response.data
}

export const getProductById = async (productId) => {
  const response = await api.get(`/products/${productId}`)

  return response.data
}
