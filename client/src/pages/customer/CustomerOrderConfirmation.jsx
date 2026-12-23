
import { Link, useLocation } from 'react-router-dom'
import {
  CheckCircle,
  Package,
  MapPin,
  CreditCard,
  ShoppingBag,
  ArrowRight,
} from 'lucide-react'

import styles from './CustomerOrderConfirmation.module.css'

function CustomerOrderConfirmation() {
  const { state } = useLocation()

  const order = state || null

  if (!order) {
    return (
      <div className={styles.emptyState}>
        <Package size={55} />
        <h2>Order Details Not Found</h2>
        <p>Please place an order to view the confirmation.</p>
        <Link to="/customer/products" className={styles.primaryButton}>
          Explore Products
        </Link>
      </div>
    )
  }

  const paymentLabel =
    order.paymentMethod === 'cod'
      ? 'Cash on Delivery'
      : 'Demo Online Payment'

  return (
    <div className={styles.confirmationPage}>
      <section className={styles.successSection}>
        <div className={styles.successIcon}>
          <CheckCircle size={55} />
        </div>

        <h1>Order Placed Successfully!</h1>

        <p>
          Thank you for shopping with ShopSphere. Your demo order
          confirmation is ready.
        </p>

        <span className={styles.demoLabel}>Demo Order Confirmation</span>
      </section>

      <div className={styles.orderContent}>
        <section className={styles.infoCard}>
          <h2>
            <MapPin size={21} />
            Delivery Address
          </h2>

          <div className={styles.addressDetails}>
            <h3>{order.address?.fullName || 'Customer'}</h3>
            <p>{order.address?.address || 'Address not available'}</p>
            <p>
              {order.address?.city || ''} - {order.address?.pincode || ''}
            </p>
            <p>Phone: {order.address?.phone || 'Not available'}</p>
          </div>
        </section>

        <section className={styles.infoCard}>
          <h2>
            <CreditCard size={21} />
            Payment Information
          </h2>

          <div className={styles.paymentDetails}>
            <span>Payment Method</span>
            <strong>{paymentLabel}</strong>
          </div>

          <p className={styles.paymentNote}>
            {order.paymentMethod === 'online'
              ? 'This is a simulated online payment. No actual payment was processed.'
              : 'You can pay when your order is delivered.'}
          </p>
        </section>

        <section className={styles.infoCard}>
          <h2>
            <ShoppingBag size={21} />
            Ordered Products
          </h2>

          <div className={styles.productList}>
            {(order.products || []).map((product, index) => (
              <div
                className={styles.productItem}
                key={product.id || product.product_id || index}
              >
                <div className={styles.productImage}>
                  {product.image || '📦'}
                </div>

                <div className={styles.productInfo}>
                  <h3>{product.name}</h3>
                  <p>Quantity: {product.quantity}</p>
                </div>

                <strong>
                  ₹{(
                    Number(product.price || 0) *
                    Number(product.quantity || 1)
                  ).toLocaleString('en-IN')}
                </strong>
              </div>
            ))}
          </div>
        </section>

        <section className={styles.totalCard}>
          <span>Total Amount</span>
          <h2>₹{Number(order.total || 0).toLocaleString('en-IN')}</h2>
        </section>
      </div>

      <div className={styles.actionButtons}>
        <Link to="/customer/products" className={styles.secondaryButton}>
          Continue Shopping
        </Link>

        <Link to="/customer/orders" className={styles.primaryButton}>
          View My Orders
          <ArrowRight size={18} />
        </Link>
      </div>
    </div>
  )
}

export default CustomerOrderConfirmation
