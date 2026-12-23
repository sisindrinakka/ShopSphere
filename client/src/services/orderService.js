import api from './api'

export const placeOrder = async (addressId) => {
  const response = await api.post('/orders/checkout', {
    addressId,
  })

  return response.data
}

export const getMyOrders = async () => {
  const response = await api.get('/orders/my-orders')
  return response.data
}

export const getOrderDetails = async (orderId) => {
  const response = await api.get(`/orders/${orderId}`)
  return response.data
}

export const cancelOrder = async (orderId) => {
  const response = await api.post(`/orders/${orderId}/cancel`)
  return response.data
}