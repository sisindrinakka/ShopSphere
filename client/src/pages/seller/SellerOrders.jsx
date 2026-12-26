import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  Search,
  Eye,
  Package,
  Clock,
  Truck,
  CheckCircle,
  X,
} from 'lucide-react'

import {
  getSellerOrders,
  updateSellerOrderStatus,
} from '../../services/orderService'
import styles from './SellerOrders.module.css'

const getApiErrorMessage = (error, fallback) =>
  error?.response?.data?.message ||
  error?.response?.data?.errors?.[0]?.msg ||
  fallback

const statusTransitions = {
  pending: 'processing',
  processing: 'shipped',
  shipped: 'delivered',
}

function SellerOrders() {
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [message, setMessage] = useState('')
  const [messageError, setMessageError] = useState('')

  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['seller-orders'],
    queryFn: getSellerOrders,
  })

  const statusMutation = useMutation({
    mutationFn: ({ sellerOrderId, status }) =>
      updateSellerOrderStatus(sellerOrderId, status),
    onSuccess: async (response) => {
      await queryClient.invalidateQueries({
        queryKey: ['seller-orders'],
      })
      setMessage(response.message || 'Order status updated successfully.')
      setMessageError('')
    },
    onError: (mutationError) => {
      setMessage('')
      setMessageError(
        getApiErrorMessage(
          mutationError,
          'Unable to update order status.',
        ),
      )
    },
  })

  const rows = data?.data || []
  const ordersMap = new Map()

  rows.forEach((row) => {
    const key = row.seller_order_id
    if (!ordersMap.has(key)) {
      ordersMap.set(key, {
        sellerOrderId: row.seller_order_id,
        orderId: row.order_id,
        subtotal: row.subtotal,
        status: row.seller_order_status,
        parentStatus: row.order_status,
        date: row.created_at,
        shippingAddress: row.shipping_address,
        items: [],
      })
    }

    ordersMap.get(key).items.push({
      orderItemId: row.order_item_id,
      productId: row.product_id,
      productName: row.product_name,
      unitPrice: row.unit_price,
      quantity: row.quantity,
      subtotal: row.item_subtotal,
    })
  })

  const orders = Array.from(ordersMap.values())

  const filteredOrders = orders.filter((order) => {
    const normalizedSearch = search.toLowerCase()
    const matchesSearch =
      String(order.orderId).includes(normalizedSearch) ||
      String(order.sellerOrderId).includes(normalizedSearch) ||
      String(order.shippingAddress || '').toLowerCase().includes(normalizedSearch) ||
      order.items.some((item) =>
        item.productName.toLowerCase().includes(normalizedSearch),
      )
    const matchesStatus =
      statusFilter === 'All' ||
      String(order.status).toLowerCase() === statusFilter.toLowerCase()

    return matchesSearch && matchesStatus
  })

  const formatDate = (value) => {
    if (!value) return 'Date unavailable'
    const date = new Date(value)
    if (Number.isNaN(date.getTime())) return 'Date unavailable'
    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })
  }

  const statusLabel = (status) =>
    status
      ? `${status.charAt(0).toUpperCase()}${status.slice(1)}`
      : 'Unknown'

  const pendingCount = orders.filter(
    (order) => order.status === 'pending',
  ).length
  const processingCount = orders.filter(
    (order) => order.status === 'processing',
  ).length
  const shippedCount = orders.filter(
    (order) => order.status === 'shipped',
  ).length
  const deliveredCount = orders.filter(
    (order) => order.status === 'delivered',
  ).length

  const handleStatusChange = (order, nextStatus) => {
    statusMutation.mutate({
      sellerOrderId: order.sellerOrderId,
      status: nextStatus,
    })
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1>My Orders</h1>
          <p>Manage and track your customer orders.</p>
        </div>
      </div>

      {message && (
        <div className={styles.successMessage} role="status" aria-live="polite">
          {message}
          <button type="button" onClick={() => setMessage('')} aria-label="Dismiss">
            <X size={16} />
          </button>
        </div>
      )}
      {messageError && (
        <div className={styles.errorMessage} role="alert">
          {messageError}
        </div>
      )}

      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={styles.statIcon}><Package size={21} /></div>
          <div><p>Total Orders</p><h2>{orders.length}</h2></div>
        </div>
        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.pendingIcon}`}><Clock size={21} /></div>
          <div><p>Pending</p><h2>{pendingCount}</h2></div>
        </div>
        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.processingIcon}`}><Package size={21} /></div>
          <div><p>Processing</p><h2>{processingCount}</h2></div>
        </div>
        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.shippedIcon}`}><Truck size={21} /></div>
          <div><p>Shipped</p><h2>{shippedCount}</h2></div>
        </div>
        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.deliveredIcon}`}><CheckCircle size={21} /></div>
          <div><p>Delivered</p><h2>{deliveredCount}</h2></div>
        </div>
      </div>

      <div className={styles.ordersSection}>
        <div className={styles.sectionHeader}>
          <div><h2>Order List</h2><p>View and manage all your orders.</p></div>
        </div>

        <div className={styles.filters}>
          <div className={styles.searchBox}>
            <Search size={18} />
            <input
              type="text"
              placeholder="Search order, address or product..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="All">All Status</option>
            <option value="Pending">Pending</option>
            <option value="Processing">Processing</option>
            <option value="Shipped">Shipped</option>
            <option value="Delivered">Delivered</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>

        {isLoading ? (
          <div className={styles.emptyMessage}>Loading your orders...</div>
        ) : isError ? (
          <div className={styles.emptyMessage} role="alert">
            <p>{getApiErrorMessage(error, 'Unable to load orders.')}</p>
            <button type="button" onClick={() => refetch()}>Try Again</button>
          </div>
        ) : (
          <div className={styles.tableWrapper}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Seller Order</th>
                  <th>Order ID</th>
                  <th>Products</th>
                  <th>Date</th>
                  <th>Subtotal</th>
                  <th>Status</th>
                  <th>Update Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((order) => {
                  const nextStatus = statusTransitions[order.status]
                  return (
                    <tr key={order.sellerOrderId}>
                      <td className={styles.orderId}>#{order.sellerOrderId}</td>
                      <td>#{order.orderId}</td>
                      <td>
                        {order.items.map((item) =>
                          `${item.productName} × ${item.quantity}`,
                        ).join(', ')}
                      </td>
                      <td>{formatDate(order.date)}</td>
                      <td className={styles.amount}>
                        ₹{Number(order.subtotal).toLocaleString('en-IN')}
                      </td>
                      <td>
                        <span className={`${styles.status} ${styles[order.status] || ''}`}>
                          {statusLabel(order.status)}
                        </span>
                      </td>
                      <td>
                        {nextStatus ? (
                          <button
                            type="button"
                            className={styles.statusSelectButton}
                            onClick={() =>
                              handleStatusChange(order, nextStatus)
                            }
                            disabled={statusMutation.isPending}
                          >
                            Mark {statusLabel(nextStatus)}
                          </button>
                        ) : (
                          <span>{statusLabel(order.status)}</span>
                        )}
                      </td>
                      <td>
                        <Link
                          to={`/seller/orders/${order.sellerOrderId}`}
                          className={styles.viewButton}
                          title="View Order"
                        >
                          <Eye size={17} />
                        </Link>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>

            {filteredOrders.length === 0 && (
              <div className={styles.emptyMessage}>
                <Package size={35} />
                <h3>No Orders Found</h3>
                <p>Try changing your search or status filter.</p>
              </div>
            )}
          </div>
        )}
        <div className={styles.resultCount}>
          Showing {filteredOrders.length} of {orders.length} orders
        </div>
      </div>
    </div>
  )
}

export default SellerOrders
