import { Link, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ArrowLeft } from 'lucide-react'

import { getSellerOrderDetails } from '../../services/orderService'
import styles from './SellerOrders.module.css'

const getApiErrorMessage = (error, fallback) =>
  error?.response?.data?.message ||
  fallback

function SellerOrderDetails() {
  const { sellerOrderId } = useParams()
  const isValidId =
    /^\d+$/.test(sellerOrderId || '') &&
    Number(sellerOrderId) > 0

  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['seller-order', sellerOrderId],
    queryFn: () => getSellerOrderDetails(sellerOrderId),
    enabled: isValidId,
  })

  const order = data?.data

  if (!isValidId) {
    return (
      <div className={styles.page}>
        <div className={styles.emptyMessage}>
          <h2>Invalid Seller Order ID</h2>
          <Link to="/seller/orders" className={styles.viewButton}>
            <ArrowLeft size={17} />
          </Link>
        </div>
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className={styles.page}>
        <div className={styles.emptyMessage}>Loading order details...</div>
      </div>
    )
  }

  if (isError) {
    return (
      <div className={styles.page}>
        <div className={styles.emptyMessage} role="alert">
          <p>{getApiErrorMessage(error, 'Unable to load order details.')}</p>
          <button type="button" onClick={() => refetch()}>Try Again</button>
        </div>
      </div>
    )
  }

  if (!order) {
    return (
      <div className={styles.page}>
        <div className={styles.emptyMessage}>
          <h2>Order Not Found</h2>
          <Link to="/seller/orders" className={styles.statusSelectButton}>
            Back to Orders
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className={styles.page}>
      <Link to="/seller/orders" className={styles.statusSelectButton}>
        <ArrowLeft size={16} />
        Back to Orders
      </Link>

      <div className={styles.header} style={{ marginTop: 20 }}>
        <h1>Seller Order #{order.seller_order_id}</h1>
        <p>Parent Order #{order.order_id}</p>
      </div>

      <div className={styles.ordersSection}>
        <div className={styles.sectionHeader}>
          <h2>Shipping Address</h2>
          <p>{order.shipping_address || 'Address unavailable'}</p>
        </div>

        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Product</th>
                <th>Quantity</th>
                <th>Unit Price</th>
                <th>Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {(order.items || []).map((item) => (
                <tr key={item.order_item_id}>
                  <td>{item.product_name}</td>
                  <td>{item.quantity}</td>
                  <td>₹{Number(item.unit_price).toLocaleString('en-IN')}</td>
                  <td>₹{Number(item.subtotal).toLocaleString('en-IN')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className={styles.resultCount}>
          Seller subtotal: ₹{Number(order.subtotal).toLocaleString('en-IN')}
        </div>
      </div>
    </div>
  )
}

export default SellerOrderDetails
