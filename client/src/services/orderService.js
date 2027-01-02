import api from './api'

export const placeOrder = async (addressId, paymentMethod) => {
  const response = await api.post('/orders/checkout', {
    addressId,
    paymentMethod,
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

export const getSellerOrders = async () => {
  const response = await api.get('/seller/orders')
  return response.data
}

export const getSellerOrderDetails = async (sellerOrderId) => {
  const response = await api.get(`/seller/orders/${sellerOrderId}`)
  return response.data
}

export const updateSellerOrderStatus = async (
  sellerOrderId,
  status
) => {
  const response = await api.put(
    `/seller/orders/${sellerOrderId}/status`,
    { status },
  )
  return response.data
}