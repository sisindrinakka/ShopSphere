import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  Bell,
  ShoppingBag,
  AlertTriangle,
  CheckCircle,
  CheckCheck,
  Inbox,
} from 'lucide-react'

import {
  getSellerNotifications,
  markSellerNotificationRead,
  markAllSellerNotificationsRead,
} from '../../services/sellerNotificationService'
import styles from './SellerNotifications.module.css'

const getApiErrorMessage = (error, fallback) =>
  error?.response?.data?.message || fallback

const formatDate = (value) => {
  if (!value) return 'Date unavailable'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Date unavailable'
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function SellerNotifications() {
  const queryClient = useQueryClient()
  const [filter, setFilter] = useState('All')
  const [messageError, setMessageError] = useState('')

  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['seller-notifications'],
    queryFn: getSellerNotifications,
  })

  const markReadMutation = useMutation({
    mutationFn: markSellerNotificationRead,
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ['seller-notifications'],
      })
      setMessageError('')
    },
    onError: (mutationError) => {
      setMessageError(
        getApiErrorMessage(
          mutationError,
          'Unable to mark notification as read.',
        ),
      )
    },
  })

  const markAllMutation = useMutation({
    mutationFn: markAllSellerNotificationsRead,
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ['seller-notifications'],
      })
      setMessageError('')
    },
    onError: (mutationError) => {
      setMessageError(
        getApiErrorMessage(
          mutationError,
          'Unable to mark notifications as read.',
        ),
      )
    },
  })

  const payload = data?.data
  const notifications = payload?.notifications || []
  const unreadCount = payload?.unreadCount || 0

  const filteredNotifications = notifications.filter((notification) => {
    if (filter === 'Unread') return !notification.is_read
    if (filter === 'Read') return notification.is_read
    return true
  })

  const getIcon = (type) => {
    if (type === 'order') return <ShoppingBag size={20} />
    if (type === 'stock') return <AlertTriangle size={20} />
    if (type === 'success') return <CheckCircle size={20} />
    return <Bell size={20} />
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1>Notifications</h1>
          <p>Stay updated with your store activities.</p>
        </div>

        <button
          className={styles.markAllButton}
          onClick={() => markAllMutation.mutate()}
          disabled={unreadCount === 0 || markAllMutation.isPending}
        >
          <CheckCheck size={18} />
          {markAllMutation.isPending ? 'Updating...' : 'Mark All as Read'}
        </button>
      </div>

      {messageError && (
        <div className={styles.errorMessage} role="alert">
          {messageError}
        </div>
      )}

      {isLoading ? (
        <div className={styles.emptyState}>
          <Bell size={42} />
          <h3>Loading Notifications</h3>
        </div>
      ) : isError ? (
        <div className={styles.emptyState} role="alert">
          <Bell size={42} />
          <h3>Unable to Load Notifications</h3>
          <p>
            {getApiErrorMessage(error, 'Please try again.')}
          </p>
          <button type="button" onClick={() => refetch()}>
            Try Again
          </button>
        </div>
      ) : (
        <>
          <div className={styles.summaryCard}>
            <div className={styles.summaryIcon}>
              <Bell size={24} />
            </div>
            <div>
              <h2>{unreadCount} Unread Notifications</h2>
              <p>You have {payload?.totalCount || 0} notifications in total.</p>
            </div>
          </div>

          <div className={styles.notificationSection}>
            <div className={styles.sectionHeader}>
              <h2>All Notifications</h2>
              <div className={styles.filters}>
                {['All', 'Unread', 'Read'].map((item) => (
                  <button
                    key={item}
                    className={`${styles.filterButton} ${
                      filter === item ? styles.activeFilter : ''
                    }`}
                    onClick={() => setFilter(item)}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            <div className={styles.notificationList}>
              {filteredNotifications.length > 0 ? (
                filteredNotifications.map((notification) => (
                  <div
                    key={notification.notification_id}
                    className={`${styles.notificationItem} ${
                      !notification.is_read ? styles.unread : ''
                    }`}
                  >
                    <div
                      className={`${styles.notificationIcon} ${
                        styles[notification.type] || ''
                      }`}
                    >
                      {getIcon(notification.type)}
                    </div>

                    <div className={styles.notificationContent}>
                      <div className={styles.titleRow}>
                        <h3>{notification.title}</h3>
                        {!notification.is_read && (
                          <span className={styles.unreadDot} />
                        )}
                      </div>
                      <p>{notification.message}</p>
                      <span className={styles.time}>
                        {formatDate(notification.created_at)}
                      </span>
                    </div>

                    <div className={styles.actions}>
                      {!notification.is_read && (
                        <button
                          onClick={() =>
                            markReadMutation.mutate(
                              notification.notification_id,
                            )
                          }
                          disabled={markReadMutation.isPending}
                          title="Mark as read"
                          aria-label="Mark as read"
                        >
                          <CheckCheck size={17} />
                        </button>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className={styles.emptyState}>
                  <Inbox size={42} />
                  <h3>No notifications found</h3>
                  <p>There are no notifications in this section.</p>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  )
}

export default SellerNotifications
