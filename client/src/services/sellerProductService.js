import api from './api'

export const getSellerProducts = async () => {
  const response = await api.get('/seller/products')
  return response.data
}

export const addSellerProduct = async (productData) => {
  const response = await api.post('/seller/products', productData)
  return response.data
}

export const updateSellerProduct = async (productId, productData) => {
  const response = await api.put(`/seller/products/${productId}`, productData)
  return response.data
}

export const deactivateSellerProduct = async (productId) => {
  const response = await api.delete(`/seller/products/${productId}`)
  return response.data
}

export const reactivateSellerProduct = async (productId) => {
  const response = await api.patch(
    `/seller/products/${productId}/reactivate`,
  )
  return response.data
}
