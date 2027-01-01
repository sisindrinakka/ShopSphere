import api from './api'

export const getAdminDashboardData = async () => {
  const [dashboardResponse, ordersResponse, sellersResponse] =
    await Promise.all([
      api.get('/admin/dashboard'),
      api.get('/admin/orders'),
      api.get('/admin/sellers'),
    ])

  return {
    stats: dashboardResponse.data.data,
    orders: ordersResponse.data.data,
    sellers: sellersResponse.data.data,
  }
}

export const getAdminUsers = async (params) => {
  const response = await api.get('/admin/users', { params })
  return response.data.data
}

export const updateAdminUserStatus = async (userId, isActive) => {
  const response = await api.patch(`/admin/users/${userId}/status`, {
    is_active: isActive,
  })
  return response.data
}

export const getAdminSellers = async (params = {}) => {
  const response = await api.get('/admin/sellers', { params })
  return response.data.data
}

export const updateAdminSellerStatus = async (sellerId, status) => {
  const response = await api.patch(`/admin/sellers/${sellerId}/status`, {
    status,
  })
  return response.data
}

export const getAdminProducts = async () => {
  const response = await api.get('/admin/products')
  return response.data.data
}

export const updateAdminProduct = async (productId, product) => {
  const response = await api.put(`/admin/products/${productId}`, product)
  return response.data
}

export const updateAdminProductStatus = async (productId, isActive) => {
  const response = await api.patch(`/admin/products/${productId}/status`, {
    is_active: isActive,
  })
  return response.data
}

export const deactivateAdminProduct = async (productId) => {
  const response = await api.delete(`/admin/products/${productId}`)
  return response.data
}

export const getAdminOrders = async () => {
  const response = await api.get('/admin/orders')
  return response.data.data
}

export const getAdminOrder = async (orderId) => {
  const response = await api.get(`/admin/orders/${orderId}`)
  return response.data.data
}

export const updateAdminOrderStatus = async (orderId, status) => {
  const response = await api.patch(`/admin/orders/${orderId}/status`, {
    status,
  })
  return response.data
}

export const getAdminCategories = async () => {
  const response = await api.get('/admin/categories')
  return response.data.data
}

export const createAdminCategory = async (category) => {
  const response = await api.post('/admin/categories', category)
  return response.data
}

export const updateAdminCategory = async (categoryId, category) => {
  const response = await api.put(`/admin/categories/${categoryId}`, category)
  return response.data
}

export const deleteAdminCategory = async (categoryId) => {
  const response = await api.delete(`/admin/categories/${categoryId}`)
  return response.data
}

export const getAdminNotifications = async () => {
  const response = await api.get('/admin/notifications')
  return response.data.data
}

export const markAdminNotificationRead = async (notificationId) => {
  const response = await api.patch(
    `/admin/notifications/${notificationId}/read`,
  )
  return response.data
}

export const markAllAdminNotificationsRead = async () => {
  const response = await api.patch('/admin/notifications/read-all')
  return response.data
}
