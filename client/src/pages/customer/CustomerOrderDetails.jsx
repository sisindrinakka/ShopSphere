import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import {
  Package,
  MapPin,
  CalendarDays,
  CheckCircle,
  Truck,
  Clock,
  XCircle,
  ArrowLeft,
} from 'lucide-react'

import {
  cancelOrder as cancelOrderRequest,
  getOrderDetails,
} from '../../services/orderService'

import styles from './CustomerOrderDetails.module.css'

const ORDERS_QUERY_KEY = ['orders']
const progressSteps = [
  { label: 'Order Placed', icon: CheckCircle },
  { label: 'Processing', icon: Package },
  { label: 'Shipped', icon: Truck },
  { label: 'Delivered', icon: CheckCircle },
]

function CustomerOrderDetails() {
  const { orderId } = useParams()
  const queryClient = useQueryClient()
  const [showCancelConfirm, setShowCancelConfirm] = useState(false)

  const isValidOrderId =
    /^\d+$/.test(orderId || '') && /[1-9]/.test(orderId || '')

  const {
    data: orderResponse,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['order', orderId],
    queryFn: () => getOrderDetails(orderId),
    enabled: isValidOrderId,
    staleTime: 0,
  })

  const cancelMutation = useMutation({
    mutationFn: () => cancelOrderRequest(orderId),
    onSuccess: async () => {
      setShowCancelConfirm(false)
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ORDERS_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: ['order', orderId] }),
      ])
    },
  })

  const errorMessage =
    error?.response?.data?.message ||
    error?.response?.data?.errors?.[0]?.msg ||
    'Unable to load this order. Please try again.'

  const formatDate = (dateValue) => {
    if (!dateValue) return 'Date unavailable'

    const date = new Date(dateValue)

    if (Number.isNaN(date.getTime())) return 'Date unavailable'

    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    })
  }

  if (!isValidOrderId) {
    return (
      <div className={styles.notFound}>
        <Package size={55} />
        <h2>Invalid Order ID</h2>
        <p>Enter a valid order ID to view its details.</p>
        <Link to="/customer/orders" className={styles.backButton}>
          <ArrowLeft size={17} />
          Back to My Orders
        </Link>
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className={styles.notFound}>
        <Package size={55} />
        <h2>Loading Order Details</h2>
        <p>Please wait while we retrieve this order.</p>
      </div>
    )
  }

  if (isError) {
    return (
      <div className={styles.notFound}>
        <Package size={55} />
        <h2>Unable to Load Order</h2>
        <p>{errorMessage}</p>
        <button
          type="button"
          className={styles.backButton}
          onClick={() => refetch()}
        >
          Try Again
        </button>
        <Link to="/customer/orders" className={styles.backLink}>
          <ArrowLeft size={17} />
          Back to My Orders
        </Link>
      </div>
    )
  }

  const order = orderResponse?.data

  if (!order) {
    return (
      <div className={styles.notFound}>
        <Package size={55} />
        <h2>Order Not Found</h2>
        <p>We could not find an order matching this ID.</p>
        <Link to="/customer/orders" className={styles.backButton}>
          <ArrowLeft size={17} />
          Back to My Orders
        </Link>
      </div>
    )
  }

  const orderStatus = String(order.order_status || '').toLowerCase()
  const statusLabel = orderStatus
    ? orderStatus.charAt(0).toUpperCase() + orderStatus.slice(1)
    : 'Unknown'
  const statusIndex = {
    pending: 0,
    processing: 1,
    shipped: 2,
    delivered: 3,
  }
  const currentStep = statusIndex[orderStatus]
  const orderItems = Array.isArray(order.items) ? order.items : []
  const cancelErrorMessage =
    cancelMutation.error?.response?.data?.message ||
    cancelMutation.error?.response?.data?.errors?.[0]?.msg ||
    'Unable to cancel this order. Please try again.'

  return (
    <div className={styles.detailsPage}>
      <Link to="/customer/orders" className={styles.backLink}>
        <ArrowLeft size={18} />
        Back to My Orders
      </Link>

      <div className={styles.pageHeader}>
        <div>
          <h1>Order Details</h1>
          <p>Order #{order.order_id}</p>
        </div>

        <span
          className={`${styles.status} ${
            styles[orderStatus] || ''
          }`}
        >
          {statusLabel}
        </span>
      </div>

      <section className={styles.infoCard}>
        <div className={styles.orderMeta}>
          <div>
            <CalendarDays size={20} />
            <div>
              <span>Order Date</span>
              <strong>{formatDate(order.created_at)}</strong>
            </div>
          </div>

          <div>
            <Package size={20} />
            <div>
              <span>Order ID</span>
              <strong>#{order.order_id}</strong>
            </div>
          </div>
        </div>
      </section>

      {currentStep !== undefined && (
        <section className={styles.infoCard}>
          <h2>Order Tracking</h2>

          <div className={styles.progressContainer}>
            {progressSteps.map((step, index) => {
              const StepIcon = step.icon
              const completed = index <= currentStep

              return (
                <div className={styles.progressStep} key={step.label}>
                  <div
                    className={`${styles.progressIcon} ${
                      completed ? styles.completed : ''
                    }`}
                  >
                    <StepIcon size={20} />
                  </div>

                  <span className={completed ? styles.activeLabel : ''}>
                    {step.label}
                  </span>
                </div>
              )
            })}
          </div>
        </section>
      )}

      {orderStatus === 'cancelled' && (
        <section className={styles.cancelledMessage}>
          <XCircle size={24} />
          <div>
            <strong>Order Cancelled</strong>
            <p>This order is no longer being processed.</p>
          </div>
        </section>
      )}

      <section className={styles.infoCard}>
        <h2>
          <Package size={21} />
          Ordered Products
        </h2>

        <div className={styles.productList}>
          {orderItems.length === 0 ? (
            <p className={styles.emptyItems}>
              No product details are available for this order.
            </p>
          ) : (
            orderItems.map((item) => (
              <div className={styles.productItem} key={item.order_item_id}>
                <div className={styles.productImage}>
                  <Package size={28} />
                </div>

                <div className={styles.productInfo}>
                  <h3>{item.product_name}</h3>
                  <p>Quantity: {item.quantity}</p>
                  <span>
                    ₹{Number(item.unit_price).toLocaleString('en-IN')} each
                  </span>
                </div>

                <strong>
                  ₹{Number(item.subtotal).toLocaleString('en-IN')}
                </strong>
              </div>
            ))
          )}
        </div>
      </section>

      <div className={styles.twoColumn}>
        <section className={styles.infoCard}>
          <h2>
            <MapPin size={21} />
            Delivery Address
          </h2>

          <p className={styles.shippingAddress}>
            {order.shipping_address || 'Shipping address unavailable'}
          </p>
        </section>

        <section className={styles.infoCard}>
          <h2>Price Summary</h2>

          <div className={styles.totalRow}>
            <strong>Total Amount</strong>
            <strong>
              ₹{Number(order.total_amount).toLocaleString('en-IN')}
            </strong>
          </div>
        </section>
      </div>

      {orderStatus === 'pending' && (
        <div className={styles.cancelSection}>
          <button
            type="button"
            className={styles.cancelButton}
            onClick={() => {
              cancelMutation.reset()
              setShowCancelConfirm(true)
            }}
            disabled={isFetching || cancelMutation.isPending}
          >
            <XCircle size={17} />
            Cancel Order
          </button>
        </div>
      )}

      {showCancelConfirm && (
        <div className={styles.modalOverlay}>
          <div className={styles.confirmModal}>
            <Clock size={35} />
            <h2>Cancel This Order?</h2>
            <p>
              Only pending orders can be cancelled. Are you sure you want to
              cancel order #{order.order_id}?
            </p>

            {cancelMutation.isError && (
              <p className={styles.cancelError}>{cancelErrorMessage}</p>
            )}

            <div className={styles.modalButtons}>
              <button
                type="button"
                className={styles.keepButton}
                onClick={() => setShowCancelConfirm(false)}
                disabled={cancelMutation.isPending}
              >
                Keep Order
              </button>

              <button
                type="button"
                className={styles.confirmCancelButton}
                onClick={() => cancelMutation.mutate()}
                disabled={cancelMutation.isPending}
              >
                {cancelMutation.isPending ? 'Cancelling...' : 'Yes, Cancel'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default CustomerOrderDetails
