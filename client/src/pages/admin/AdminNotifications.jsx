import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  Bell,
  ShoppingBag,
  UserPlus,
  Store,
  CheckCheck,
  Filter,
  Inbox,
} from 'lucide-react'
import {
  getAdminNotifications,
  markAdminNotificationRead,
  markAllAdminNotificationsRead,
} from '../../services/adminService'
import styles from './AdminNotifications.module.css'

const getApiErrorMessage = (error, fallback) =>
  error?.response?.data?.message || fallback

const formatDate = (value) => {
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

function AdminNotifications() {
  const queryClient = useQueryClient()
  const [filter, setFilter] = useState('all')
  const [mutationError, setMutationError] = useState('')
  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ['admin-notifications'],
    queryFn: getAdminNotifications,
  })

  const refreshNotifications = async () => {
    await queryClient.invalidateQueries({
      queryKey: ['admin-notifications'],
    })
    setMutationError('')
  }

  const markReadMutation = useMutation({
    mutationFn: markAdminNotificationRead,
    onSuccess: refreshNotifications,
    onError: (requestError) => {
      setMutationError(
        getApiErrorMessage(requestError, 'Unable to update notification.'),
      )
    },
  })

  const markAllMutation = useMutation({
    mutationFn: markAllAdminNotificationsRead,
    onSuccess: refreshNotifications,
    onError: (requestError) => {
      setMutationError(
        getApiErrorMessage(requestError, 'Unable to update notifications.'),
      )
    },
  })

  const notifications = data?.notifications || []
  const unreadCount = data?.unreadCount || 0
  const filteredNotifications = notifications.filter((notification) => {
    if (filter === 'unread') return !notification.is_read
    if (filter === 'read') return Boolean(notification.is_read)
    return true
  })

  const getIcon = (type) => {
    if (type === 'seller_registration') return Store
    if (type === 'customer_registration') return UserPlus
    return ShoppingBag
  }

  return (
    <div className={styles.notificationsPage}>
      <div className={styles.pageHeader}>
        <div>
          <h1>Notifications</h1>
          <p>Stay updated with important ShopSphere activities.</p>
        </div>
        <button
          className={styles.markAllButton}
          onClick={() => markAllMutation.mutate()}
          disabled={unreadCount === 0 || markAllMutation.isPending || isLoading}
        >
          <CheckCheck size={17} />
          {markAllMutation.isPending ? 'Updating...' : 'Mark all as read'}
        </button>
      </div>

      {mutationError && (
        <div className={styles.errorMessage} role="alert">
          {mutationError}
        </div>
      )}

      {isLoading ? (
        <div className={styles.emptyState} role="status">
          <Bell size={38} />
          <h3>Loading notifications</h3>
        </div>
      ) : isError ? (
        <div className={styles.emptyState} role="alert">
          <Bell size={38} />
          <h3>Unable to load notifications</h3>
          <p>{getApiErrorMessage(error, 'Please try again.')}</p>
          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
          >
            {isFetching ? 'Retrying...' : 'Try again'}
          </button>
        </div>
      ) : (
        <>
          <div className={styles.summaryCard}>
            <div className={styles.summaryIcon}><Bell size={24} /></div>
            <div>
              <h2>{unreadCount} Unread Notifications</h2>
              <p>You have {data?.totalCount || 0} total notifications.</p>
            </div>
          </div>

          <div className={styles.filterBar}>
            <div className={styles.filterTitle}><Filter size={17} />Filter:</div>
            {['all', 'unread', 'read'].map((item) => (
              <button
                key={item}
                className={`${styles.filterButton} ${
                  filter === item ? styles.activeFilter : ''
                }`}
                onClick={() => setFilter(item)}
              >
                {item.charAt(0).toUpperCase() + item.slice(1)}
              </button>
            ))}
          </div>

          <div className={styles.notificationList}>
            {filteredNotifications.length === 0 ? (
              <div className={styles.emptyState}>
                <Inbox size={38} />
                <h3>No notifications found</h3>
                <p>There are no notifications in this category.</p>
              </div>
            ) : filteredNotifications.map((notification) => {
              const Icon = getIcon(notification.type)
              const isRead = Boolean(notification.is_read)

              return (
                <div
                  key={notification.notification_id}
                  className={`${styles.notificationCard} ${
                    !isRead ? styles.unread : ''
                  }`}
                >
                  <div className={styles.notificationIcon}>
                    <Icon size={21} />
                  </div>
                  <div className={styles.notificationContent}>
                    <div className={styles.notificationTitle}>
                      <h3>{notification.title}</h3>
                      {!isRead && <span className={styles.unreadBadge}>New</span>}
                    </div>
                    <p>{notification.message}</p>
                    <span className={styles.time}>
                      {formatDate(notification.created_at)}
                    </span>
                  </div>
                  {!isRead && (
                    <div className={styles.notificationActions}>
                      <button
                        title="Mark as read"
                        aria-label="Mark as read"
                        onClick={() =>
                          markReadMutation.mutate(notification.notification_id)
                        }
                        disabled={markReadMutation.isPending}
                      >
                        <CheckCheck size={18} />
                      </button>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}

export default AdminNotifications
