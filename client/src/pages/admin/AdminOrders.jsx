import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  Search,
  ShoppingBag,
  Clock,
  Truck,
  CheckCircle,
  Eye,
  X,
} from 'lucide-react'
import {
  getAdminOrder,
  getAdminOrders,
  updateAdminOrderStatus,
} from '../../services/adminService'
import styles from './AdminOrders.module.css'

const statusOptions = ['pending', 'processing', 'shipped', 'delivered', 'cancelled']
const allowedTransitions = {
  pending: ['processing', 'cancelled'],
  processing: ['shipped', 'cancelled'],
  shipped: ['delivered'],
  delivered: [],
  cancelled: [],
}
const getApiErrorMessage = (error, fallback) =>
  error?.response?.data?.message || fallback
const formatCurrency = (amount) =>
  `₹${Number(amount || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`
const formatDate = (value) => {
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? 'Date unavailable'
    : date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })
}
const titleCase = (value = '') =>
  value.charAt(0).toUpperCase() + value.slice(1)

function AdminOrders() {
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [selectedOrderId, setSelectedOrderId] = useState(null)
  const [mutationError, setMutationError] = useState('')
  const ordersQuery = useQuery({
    queryKey: ['admin-orders'],
    queryFn: getAdminOrders,
  })
  const detailsQuery = useQuery({
    queryKey: ['admin-order', selectedOrderId],
    queryFn: () => getAdminOrder(selectedOrderId),
    enabled: selectedOrderId !== null,
  })
  const statusMutation = useMutation({
    mutationFn: ({ orderId, status }) => updateAdminOrderStatus(orderId, status),
    onSuccess: async () => {
      setMutationError('')
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['admin-orders'] }),
        queryClient.invalidateQueries({ queryKey: ['admin-order', selectedOrderId] }),
        queryClient.invalidateQueries({ queryKey: ['admin-dashboard'] }),
      ])
    },
    onError: (error) => setMutationError(
      getApiErrorMessage(error, 'Unable to update order status.'),
    ),
  })

  const orders = ordersQuery.data || []
  const normalizedSearch = search.toLowerCase()
  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      String(order.order_id).includes(search) ||
      order.customer_name?.toLowerCase().includes(normalizedSearch) ||
      order.customer_email?.toLowerCase().includes(normalizedSearch)
    return matchesSearch &&
      (statusFilter === 'All' || order.order_status === statusFilter)
  })
  const pendingCount = orders.filter((order) => order.order_status === 'pending').length
  const processingCount = orders.filter((order) => order.order_status === 'processing').length
  const deliveredCount = orders.filter((order) => order.order_status === 'delivered').length
  const selectedOrder = detailsQuery.data

  return (
    <div className={styles.page}>
      <div className={styles.heading}>
        <h1>Order Management</h1>
        <p>Monitor customer orders and manage their delivery status.</p>
      </div>

      <div className={styles.summaryGrid}>
        <div className={styles.summaryCard}><ShoppingBag size={25} /><div><p>Total Orders</p><h2>{orders.length}</h2></div></div>
        <div className={styles.summaryCard}><Clock size={25} /><div><p>Pending Orders</p><h2>{pendingCount}</h2></div></div>
        <div className={styles.summaryCard}><Truck size={25} /><div><p>Processing Orders</p><h2>{processingCount}</h2></div></div>
        <div className={styles.summaryCard}><CheckCircle size={25} /><div><p>Delivered Orders</p><h2>{deliveredCount}</h2></div></div>
      </div>

      <section className={styles.content}>
        <div className={styles.toolbar}>
          <div className={styles.searchBox}>
            <Search size={19} />
            <input
              type="search"
              placeholder="Search order ID, customer or email..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} aria-label="Filter by order status">
            <option value="All">All Orders</option>
            {statusOptions.map((status) => <option key={status} value={status}>{titleCase(status)}</option>)}
          </select>
        </div>

        {mutationError && <p className={styles.errorMessage} role="alert">{mutationError}</p>}
        {ordersQuery.isLoading ? (
          <div className={styles.empty} role="status">Loading orders...</div>
        ) : ordersQuery.isError ? (
          <div className={styles.errorState} role="alert">
            <p>{getApiErrorMessage(ordersQuery.error, 'Unable to load orders.')}</p>
            <button type="button" onClick={() => ordersQuery.refetch()} disabled={ordersQuery.isFetching}>Try again</button>
          </div>
        ) : (
          <>
            <div className={styles.tableWrapper}>
              <table>
                <thead><tr><th>Order ID</th><th>Customer</th><th>Order Date</th><th>Items</th><th>Total Amount</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody>
                  {filteredOrders.map((order) => (
                    <tr key={order.order_id}>
                      <td><strong>#{order.order_id}</strong></td>
                      <td><div className={styles.customerCell}><strong>{order.customer_name}</strong><small>{order.customer_email}</small></div></td>
                      <td>{formatDate(order.created_at)}</td>
                      <td>{Number(order.item_count || 0)}</td>
                      <td>{formatCurrency(order.total_amount)}</td>
                      <td><span className={`${styles.status} ${styles[order.order_status] || ''}`}>{titleCase(order.order_status)}</span></td>
                      <td>
                        <button
                          className={styles.viewButton}
                          title="View order details"
                          aria-label={`View order ${order.order_id}`}
                          onClick={() => {
                            setSelectedOrderId(order.order_id)
                            setMutationError('')
                          }}
                        >
                          <Eye size={18} />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filteredOrders.length === 0 && <tr><td colSpan="7" className={styles.empty}>No orders found.</td></tr>}
                </tbody>
              </table>
            </div>
            <p className={styles.resultCount}>Showing {filteredOrders.length} of {orders.length} orders</p>
          </>
        )}
      </section>

      {selectedOrderId !== null && (
        <div className={styles.overlay} onClick={() => setSelectedOrderId(null)}>
          <div className={styles.modal} onClick={(event) => event.stopPropagation()}>
            <button className={styles.closeButton} onClick={() => setSelectedOrderId(null)} aria-label="Close order details"><X size={22} /></button>
            {detailsQuery.isLoading ? (
              <div className={styles.modalState} role="status">Loading order details...</div>
            ) : detailsQuery.isError ? (
              <div className={styles.modalState} role="alert">
                <p>{getApiErrorMessage(detailsQuery.error, 'Unable to load order details.')}</p>
                <button type="button" onClick={() => detailsQuery.refetch()}>Try again</button>
              </div>
            ) : selectedOrder ? (
              <>
                <div className={styles.modalIcon}><ShoppingBag size={28} /></div>
                <h2>Order #{selectedOrder.order_id}</h2>
                <p className={styles.modalSubtitle}>Order Information</p>
                <div className={styles.details}>
                  <div><span>Customer</span><strong>{selectedOrder.customer_name}</strong></div>
                  <div><span>Email</span><strong>{selectedOrder.customer_email}</strong></div>
                  <div><span>Order Date</span><strong>{formatDate(selectedOrder.created_at)}</strong></div>
                  <div><span>Total Amount</span><strong>{formatCurrency(selectedOrder.total_amount)}</strong></div>
                  <div><span>Shipping Address</span><strong>{selectedOrder.shipping_address || '—'}</strong></div>
                  <div><span>Current Status</span><strong className={`${styles.status} ${styles[selectedOrder.order_status] || ''}`}>{titleCase(selectedOrder.order_status)}</strong></div>
                </div>
                <div className={styles.orderItems}>
                  <h3>Items ({selectedOrder.items?.length || 0})</h3>
                  {(selectedOrder.items || []).map((item) => (
                    <div className={styles.orderItem} key={item.order_item_id}>
                      <span>{item.product_name} × {item.quantity}</span>
                      <strong>{formatCurrency(item.subtotal)}</strong>
                    </div>
                  ))}
                </div>
                {mutationError && <p className={styles.errorMessage} role="alert">{mutationError}</p>}
                <div className={styles.statusUpdate}>
                  <label htmlFor="orderStatus">Update Order Status</label>
                  <select
                    id="orderStatus"
                    value=""
                    onChange={(event) => {
                      if (event.target.value) {
                        statusMutation.mutate({
                          orderId: selectedOrder.order_id,
                          status: event.target.value,
                        })
                      }
                    }}
                    disabled={statusMutation.isPending || allowedTransitions[selectedOrder.order_status]?.length === 0}
                  >
                    <option value="">
                      {statusMutation.isPending
                        ? 'Updating...'
                        : allowedTransitions[selectedOrder.order_status]?.length
                          ? 'Select next status'
                          : 'No further status changes'}
                    </option>
                    {(allowedTransitions[selectedOrder.order_status] || []).map((status) => (
                      <option key={status} value={status}>{titleCase(status)}</option>
                    ))}
                  </select>
                </div>
              </>
            ) : (
              <div className={styles.modalState}>Order details are unavailable.</div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminOrders
