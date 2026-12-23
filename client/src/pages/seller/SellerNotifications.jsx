
import { useState } from 'react'
import {
  Bell,
  ShoppingBag,
  Package,
  AlertTriangle,
  CheckCircle,
  CheckCheck,
  Trash2,
  Inbox,
} from 'lucide-react'
import styles from './SellerNotifications.module.css'

const initialNotifications = [
  {
    id: 1,
    type: 'order',
    title: 'New Order Received',
    message: 'You received a new order for Samsung Galaxy S25.',
    time: '10 minutes ago',
    read: false,
  },
  {
    id: 2,
    type: 'stock',
    title: 'Low Stock Alert',
    message: 'Nike Air Max Shoes has only 3 items remaining.',
    time: '1 hour ago',
    read: false,
  },
  {
    id: 3,
    type: 'success',
    title: 'Order Delivered',
    message: 'Order ORD-1004 was successfully delivered.',
    time: '3 hours ago',
    read: true,
  },
  {
    id: 4,
    type: 'order',
    title: 'Order Status Updated',
    message: 'Order ORD-1003 is now marked as shipped.',
    time: 'Yesterday',
    read: true,
  },
  {
    id: 5,
    type: 'account',
    title: 'Account Update',
    message: 'Your seller account information was reviewed.',
    time: '2 days ago',
    read: true,
  },
]

function SellerNotifications() {
  const [notifications, setNotifications] = useState(initialNotifications)
  const [filter, setFilter] = useState('All')

  const unreadCount = notifications.filter(
    notification => !notification.read,
  ).length

  const filteredNotifications = notifications.filter(notification => {
    if (filter === 'Unread') return !notification.read
    if (filter === 'Read') return notification.read
    return true
  })

  const markAsRead = id => {
    setNotifications(prev =>
      prev.map(notification =>
        notification.id === id
          ? { ...notification, read: true }
          : notification,
      ),
    )
  }

  const markAllAsRead = () => {
    setNotifications(prev =>
      prev.map(notification => ({
        ...notification,
        read: true,
      })),
    )
  }

  const deleteNotification = id => {
    setNotifications(prev =>
      prev.filter(notification => notification.id !== id),
    )
  }

  const getIcon = type => {
    switch (type) {
      case 'order':
        return <ShoppingBag size={20} />
      case 'stock':
        return <AlertTriangle size={20} />
      case 'success':
        return <CheckCircle size={20} />
      case 'account':
        return <Package size={20} />
      default:
        return <Bell size={20} />
    }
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
          onClick={markAllAsRead}
          disabled={unreadCount === 0}
        >
          <CheckCheck size={18} />
          Mark All as Read
        </button>
      </div>

      <div className={styles.summaryCard}>
        <div className={styles.summaryIcon}>
          <Bell size={24} />
        </div>

        <div>
          <h2>{unreadCount} Unread Notifications</h2>
          <p>You have {notifications.length} notifications in total.</p>
        </div>
      </div>

      <div className={styles.notificationSection}>
        <div className={styles.sectionHeader}>
          <h2>All Notifications</h2>

          <div className={styles.filters}>
            {['All', 'Unread', 'Read'].map(item => (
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
            filteredNotifications.map(notification => (
              <div
                key={notification.id}
                className={`${styles.notificationItem} ${
                  !notification.read ? styles.unread : ''
                }`}
              >
                <div
                  className={`${styles.notificationIcon} ${
                    styles[notification.type]
                  }`}
                >
                  {getIcon(notification.type)}
                </div>

                <div className={styles.notificationContent}>
                  <div className={styles.titleRow}>
                    <h3>{notification.title}</h3>
                    {!notification.read && (
                      <span className={styles.unreadDot} />
                    )}
                  </div>

                  <p>{notification.message}</p>
                  <span className={styles.time}>{notification.time}</span>
                </div>

                <div className={styles.actions}>
                  {!notification.read && (
                    <button
                      onClick={() => markAsRead(notification.id)}
                      title="Mark as read"
                      aria-label="Mark as read"
                    >
                      <CheckCheck size={17} />
                    </button>
                  )}

                  <button
                    onClick={() => deleteNotification(notification.id)}
                    title="Delete notification"
                    aria-label="Delete notification"
                  >
                    <Trash2 size={17} />
                  </button>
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
    </div>
  )
}

export default SellerNotifications
