
import { useState } from 'react'
import {
  Bell,
  ShoppingBag,
  UserPlus,
  Store,
  Package,
  CheckCheck,
  Trash2,
  Filter,
} from 'lucide-react'
import styles from './AdminNotifications.module.css'

const initialNotifications = [
  {
    id: 1,
    type: 'seller',
    title: 'New Seller Registration',
    message: 'A new seller has submitted an application for approval.',
    time: '5 minutes ago',
    read: false,
  },
  {
    id: 2,
    type: 'order',
    title: 'New Order Received',
    message: 'A new customer order has been placed on ShopSphere.',
    time: '25 minutes ago',
    read: false,
  },
  {
    id: 3,
    type: 'user',
    title: 'New Customer Registered',
    message: 'A new customer has successfully registered.',
    time: '1 hour ago',
    read: true,
  },
  {
    id: 4,
    type: 'stock',
    title: 'Low Stock Alert',
    message: 'Samsung Galaxy S25 has low available stock.',
    time: '3 hours ago',
    read: false,
  },
  {
    id: 5,
    type: 'order',
    title: 'Order Delivered',
    message: 'An order has been marked as delivered.',
    time: 'Yesterday',
    read: true,
  },
  {
    id: 6,
    type: 'seller',
    title: 'Seller Application Updated',
    message: 'A seller application is waiting for admin review.',
    time: 'Yesterday',
    read: true,
  },
]

const notificationIcons = {
  seller: Store,
  order: ShoppingBag,
  user: UserPlus,
  stock: Package,
}

function AdminNotifications() {
  const [notifications, setNotifications] = useState(
    initialNotifications,
  )
  const [filter, setFilter] = useState('all')

  const unreadCount = notifications.filter(
    (notification) => !notification.read,
  ).length

  const filteredNotifications = notifications.filter(
    (notification) => {
      if (filter === 'unread') return !notification.read
      if (filter === 'read') return notification.read
      return true
    },
  )

  const markAsRead = (id) => {
    setNotifications((previous) =>
      previous.map((notification) =>
        notification.id === id
          ? { ...notification, read: true }
          : notification,
      ),
    )
  }

  const markAllAsRead = () => {
    setNotifications((previous) =>
      previous.map((notification) => ({
        ...notification,
        read: true,
      })),
    )
  }

  const deleteNotification = (id) => {
    setNotifications((previous) =>
      previous.filter((notification) => notification.id !== id),
    )
  }

  const getIcon = (type) => {
    return notificationIcons[type] || Bell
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
          onClick={markAllAsRead}
          disabled={unreadCount === 0}
        >
          <CheckCheck size={17} />
          Mark all as read
        </button>
      </div>

      <div className={styles.summaryCard}>
        <div className={styles.summaryIcon}>
          <Bell size={24} />
        </div>

        <div>
          <h2>{unreadCount} Unread Notifications</h2>
          <p>You have {notifications.length} total notifications.</p>
        </div>
      </div>

      <div className={styles.filterBar}>
        <div className={styles.filterTitle}>
          <Filter size={17} />
          Filter:
        </div>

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
            <Bell size={38} />
            <h3>No notifications found</h3>
            <p>There are no notifications in this category.</p>
          </div>
        ) : (
          filteredNotifications.map((notification) => {
            const Icon = getIcon(notification.type)

            return (
              <div
                key={notification.id}
                className={`${styles.notificationCard} ${
                  !notification.read ? styles.unread : ''
                }`}
              >
                <div className={styles.notificationIcon}>
                  <Icon size={21} />
                </div>

                <div className={styles.notificationContent}>
                  <div className={styles.notificationTitle}>
                    <h3>{notification.title}</h3>
                    {!notification.read && (
                      <span className={styles.unreadBadge}>New</span>
                    )}
                  </div>

                  <p>{notification.message}</p>
                  <span className={styles.time}>{notification.time}</span>
                </div>

                <div className={styles.notificationActions}>
                  {!notification.read && (
                    <button
                      title="Mark as read"
                      onClick={() => markAsRead(notification.id)}
                    >
                      <CheckCheck size={18} />
                    </button>
                  )}

                  <button
                    title="Delete notification"
                    onClick={() =>
                      deleteNotification(notification.id)
                    }
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}

export default AdminNotifications
