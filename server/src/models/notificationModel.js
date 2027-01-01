import pool from '../config/db.js'

export const getSellerNotifications = async (sellerId) => {
  const [notifications] = await pool.execute(
    `SELECT
       notification_id,
       type,
       title,
       message,
       reference_type,
       reference_id,
       is_read,
       created_at
     FROM seller_notifications
     WHERE seller_id = ?
     ORDER BY created_at DESC, notification_id DESC`,
    [sellerId]
  )

  const [[counts]] = await pool.execute(
    `SELECT
       COUNT(*) AS totalCount,
       SUM(CASE WHEN is_read = FALSE THEN 1 ELSE 0 END) AS unreadCount
     FROM seller_notifications
     WHERE seller_id = ?`,
    [sellerId]
  )

  return {
    notifications,
    totalCount: Number(counts.totalCount || 0),
    unreadCount: Number(counts.unreadCount || 0),
  }
}

export const markSellerNotificationRead = async (
  sellerId,
  notificationId
) => {
  const [result] = await pool.execute(
    `UPDATE seller_notifications
     SET is_read = TRUE
     WHERE notification_id = ?
       AND seller_id = ?`,
    [notificationId, sellerId]
  )

  return result.affectedRows
}

export const markAllSellerNotificationsRead = async (sellerId) => {
  const [result] = await pool.execute(
    `UPDATE seller_notifications
     SET is_read = TRUE
     WHERE seller_id = ?
       AND is_read = FALSE`,
    [sellerId]
  )

  return result.affectedRows
}

export const createSellerNotification = async (
  connection,
  sellerId,
  type,
  title,
  message,
  referenceType = null,
  referenceId = null,
  eventKey = ''
) => {
  await connection.execute(
    `INSERT IGNORE INTO seller_notifications
     (seller_id, type, title, message, reference_type, reference_id, event_key)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [sellerId, type, title, message, referenceType, referenceId, eventKey]
  )
}
