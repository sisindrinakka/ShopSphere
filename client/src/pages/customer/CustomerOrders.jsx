import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  Package,
  Search,
  CalendarDays,
  ArrowRight,
  ShoppingBag,
} from 'lucide-react'

import { getMyOrders } from '../../services/orderService'

import styles from './CustomerOrders.module.css'

const ORDERS_QUERY_KEY = ['orders']

function CustomerOrders() {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedStatus, setSelectedStatus] = useState('All')
  const {
    data: ordersResponse,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ORDERS_QUERY_KEY,
    queryFn: getMyOrders,
  })

  const orders = ordersResponse?.data || []
  const orderCount = ordersResponse?.count ?? orders.length

  const statuses = [
    'All',
    'Pending',
    'Processing',
    'Shipped',
    'Delivered',
    'Cancelled',
  ]

  const filteredOrders = orders.filter((order) => {
    const normalizedSearch = searchTerm.toLowerCase()
    const matchesSearch =
      String(order.order_id).toLowerCase().includes(normalizedSearch) ||
      String(order.shipping_address || '')
        .toLowerCase()
        .includes(normalizedSearch)

    const matchesStatus =
      selectedStatus === 'All' ||
      String(order.order_status).toLowerCase() ===
        selectedStatus.toLowerCase()

    return matchesSearch && matchesStatus
  })

  const formatDate = (dateValue) => {
    if (!dateValue) return 'Date unavailable'

    const date = new Date(dateValue)

    if (Number.isNaN(date.getTime())) return 'Date unavailable'

    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })
  }

  const getStatusLabel = (orderStatus) => {
    if (!orderStatus) return 'Unknown'

    return (
      orderStatus.charAt(0).toUpperCase() +
      orderStatus.slice(1).toLowerCase()
    )
  }

  const errorMessage =
    error?.response?.data?.message ||
    error?.response?.data?.errors?.[0]?.msg ||
    'Unable to load your orders. Please try again.'

  return (
    <div className={styles.ordersPage}>
      <div className={styles.pageHeader}>
        <div>
          <h1>My Orders</h1>
          <p>Track and manage all your ShopSphere orders.</p>
        </div>

        <div className={styles.orderCount}>
          <Package size={20} />
          <span>{isLoading ? 'Loading...' : `${orderCount} Orders`}</span>
        </div>
      </div>

      <div className={styles.filterSection}>
        <div className={styles.searchBox}>
          <Search size={19} />
          <input
            type="text"
            placeholder="Search by order ID or shipping address..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
        </div>

        <div className={styles.statusFilters}>
          {statuses.map((status) => (
            <button
              key={status}
              type="button"
              className={
                selectedStatus === status ? styles.activeFilter : ''
              }
              onClick={() => setSelectedStatus(status)}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className={styles.emptyState}>
          <Package size={55} />
          <h2>Loading Your Orders</h2>
          <p>Please wait while we retrieve your orders.</p>
        </div>
      ) : isError ? (
        <div className={styles.emptyState}>
          <Package size={55} />
          <h2>Unable to Load Orders</h2>
          <p>{errorMessage}</p>
          <button
            type="button"
            className={styles.retryButton}
            onClick={() => refetch()}
          >
            Try Again
          </button>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className={styles.emptyState}>
          <ShoppingBag size={55} />
          <h2>No Orders Found</h2>
          <p>
            {orders.length === 0
              ? 'You have not placed any orders yet.'
              : 'Try changing your search or status filter.'}
          </p>

          <Link to="/customer/products" className={styles.shopButton}>
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className={styles.ordersList}>
          {filteredOrders.map((order) => {
            const statusLabel = getStatusLabel(order.order_status)
            const statusClass =
              styles[String(order.order_status || '').toLowerCase()] || ''

            return (
              <article
                className={styles.orderCard}
                key={order.order_id}
              >
                <div className={styles.orderHeader}>
                  <div>
                    <span className={styles.label}>Order ID</span>
                    <h3>#{order.order_id}</h3>
                  </div>

                  <span className={`${styles.status} ${statusClass}`}>
                    {statusLabel}
                  </span>
                </div>

                <div className={styles.orderInformation}>
                  <div>
                    <CalendarDays size={17} />
                    <div>
                      <span className={styles.label}>Order Date</span>
                      <strong>{formatDate(order.created_at)}</strong>
                    </div>
                  </div>

                  <div>
                    <ShoppingBag size={17} />
                    <div>
                      <span className={styles.label}>Total Amount</span>
                      <strong>
                        ₹{Number(order.total_amount).toLocaleString('en-IN')}
                      </strong>
                    </div>
                  </div>
                </div>

                <div className={styles.productNames}>
                  <span className={styles.label}>Shipping Address</span>
                  <p>{order.shipping_address || 'Address unavailable'}</p>
                </div>

                <div className={styles.orderFooter}>
                  <span>
                    {statusLabel === 'Delivered'
                      ? 'Your order has been delivered.'
                      : statusLabel === 'Cancelled'
                        ? 'This order was cancelled.'
                        : 'Check your order for more information.'}
                  </span>

                  <Link
                    to={`/customer/orders/${order.order_id}`}
                    className={styles.detailsButton}
                  >
                    View Details
                    <ArrowRight size={16} />
                  </Link>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default CustomerOrders
