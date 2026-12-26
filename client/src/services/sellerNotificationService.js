import api from './api'

export const getSellerNotifications = async () => {
  const response = await api.get('/seller/notifications')
  return response.data
}

export const markSellerNotificationRead = async (notificationId) => {
  const response = await api.patch(
    `/seller/notifications/${notificationId}/read`,
  )
  return response.data
}

export const markAllSellerNotificationsRead = async () => {
  const response = await api.patch('/seller/notifications/read-all')
  return response.data
}
