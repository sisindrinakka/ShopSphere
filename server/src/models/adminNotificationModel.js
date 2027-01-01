import pool from '../config/db.js'

export const getAdminNotifications = async () => {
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
     FROM admin_notifications
     ORDER BY created_at DESC, notification_id DESC`
  )

  const [[counts]] = await pool.execute(
    `SELECT
       COUNT(*) AS totalCount,
       SUM(CASE WHEN is_read = FALSE THEN 1 ELSE 0 END) AS unreadCount
     FROM admin_notifications`
  )

  return {
    notifications,
    totalCount: Number(counts.totalCount || 0),
    unreadCount: Number(counts.unreadCount || 0),
  }
}

export const markAdminNotificationRead = async (notificationId) => {
  const [result] = await pool.execute(
    `UPDATE admin_notifications
     SET is_read = TRUE
     WHERE notification_id = ?
       AND is_read = FALSE`,
    [notificationId]
  )

  if (result.affectedRows === 1) return { found: true }

  const [rows] = await pool.execute(
    `SELECT notification_id
     FROM admin_notifications
     WHERE notification_id = ?`,
    [notificationId]
  )

  return { found: rows.length === 1 }
}

export const markAllAdminNotificationsRead = async () => {
  const [result] = await pool.execute(
    `UPDATE admin_notifications
     SET is_read = TRUE
     WHERE is_read = FALSE`
  )

  return result.affectedRows
}
