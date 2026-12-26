
import { Link, useLocation } from 'react-router-dom'
import {
  CheckCircle,
  Package,
  MapPin,
  ShoppingBag,
  ArrowRight,
} from 'lucide-react'

import styles from './CustomerOrderConfirmation.module.css'

function CustomerOrderConfirmation() {
  const { state } = useLocation()

  const hasOrderId =
    state?.orderId !== undefined &&
    state?.orderId !== null &&
    String(state.orderId).trim() !== ''
  const hasOrderTotal =
    state?.totalAmount !== undefined &&
    state?.totalAmount !== null &&
    String(state.totalAmount).trim() !== '' &&
    Number.isFinite(Number(state.totalAmount))
  const order = hasOrderId && hasOrderTotal ? state : null

  if (!order) {
    return (
      <div className={styles.emptyState}>
        <Package size={55} />
        <h2>Order Confirmation Unavailable</h2>
        <p>
          Confirmation details are not available in this page navigation.
        </p>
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

  const address = order.address || {}
  const products = Array.isArray(order.products) ? order.products : []
  const locality = [address.city, address.state].filter(Boolean).join(', ')
  const localityAndPostalCode = [
    locality,
    address.pincode ? `PIN ${address.pincode}` : '',
  ]
    .filter(Boolean)
    .join(' - ')

  return (
    <div className={styles.confirmationPage}>
      <section className={styles.successSection}>
        <div className={styles.successIcon}>
          <CheckCircle size={55} />
        </div>

        <h1>Order Placed Successfully!</h1>

        <p>
          Thank you for shopping with ShopSphere. Your order has been received.
        </p>

        {order.orderId && (
          <span className={styles.orderReference}>
            Order ID: {order.orderId}
          </span>
        )}
      </section>

      <div className={styles.orderContent}>
        <section className={styles.infoCard}>
          <h2>
            <MapPin size={21} />
            Delivery Address
          </h2>

          <div className={styles.addressDetails}>
            <h3>{address.fullName || 'Recipient name unavailable'}</h3>
            <p>{address.address || 'Street address unavailable'}</p>
            {localityAndPostalCode && <p>{localityAndPostalCode}</p>}
            {address.country && <p>{address.country}</p>}
            <p>Phone: {address.phone || 'Phone number unavailable'}</p>
          </div>
        </section>

        <section className={styles.infoCard}>
          <h2>
            <ShoppingBag size={21} />
            Ordered Products
          </h2>

          <div className={styles.productList}>
            {products.length === 0 ? (
              <p className={styles.missingDetails}>
                Product details are unavailable in this confirmation.
              </p>
            ) : (
              products.map((product, index) => {
                const price = Number(product.price)
                const quantity = Number(product.quantity)
                const hasPrice =
                  product.price !== null &&
                  product.price !== undefined &&
                  Number.isFinite(price)
                const hasQuantity =
                  product.quantity !== null &&
                  product.quantity !== undefined &&
                  Number.isFinite(quantity)
                const itemSubtotal =
                  hasPrice && hasQuantity
                    ? Number((price * quantity).toFixed(2))
                    : null

                return (
                  <div
                    className={styles.productItem}
                    key={product.id || product.product_id || index}
                  >
                    <div className={styles.productImage}>
                      {product.image_url ? (
                        <img
                          src={product.image_url}
                          alt={product.name || 'Product image'}
                        />
                      ) : (
                        <Package size={28} />
                      )}
                    </div>

                    <div className={styles.productInfo}>
                      <h3>{product.name || 'Product name unavailable'}</h3>
                      <p>
                        Quantity: {hasQuantity ? quantity : 'Unavailable'}
                      </p>
                      <span>
                        {hasPrice
                          ? `₹${price.toLocaleString('en-IN')} each`
                          : 'Price unavailable'}
                      </span>
                    </div>

                    <strong>
                      {itemSubtotal === null
                        ? 'Subtotal unavailable'
                        : `₹${itemSubtotal.toLocaleString('en-IN')}`}
                    </strong>
                  </div>
                )
              })
            )}
          </div>
        </section>

        <section className={styles.totalCard}>
          <span>Total Amount</span>
          <h2>₹{Number(order.totalAmount).toLocaleString('en-IN')}</h2>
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
