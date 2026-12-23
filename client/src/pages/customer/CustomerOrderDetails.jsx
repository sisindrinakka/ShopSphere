
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  Package,
  MapPin,
  CreditCard,
  CalendarDays,
  CheckCircle,
  Truck,
  Clock,
  XCircle,
  ArrowLeft,
} from 'lucide-react'

import styles from './CustomerOrderDetails.module.css'

const demoOrders = [
  {
    id: 'SS1001',
    date: '2026-12-18',
    status: 'Delivered',
    payment: 'Cash on Delivery',
    address: {
      name: 'Customer Name',
      phone: '9876543210',
      street: '123, Main Road',
      city: 'Hyderabad',
      pincode: '500001',
    },
    products: [
      {
        id: 1,
        name: 'Samsung Galaxy S25',
        image: '📱',
        price: 74999,
        quantity: 1,
      },
    ],
    subtotal: 74999,
    delivery: 0,
    total: 74999,
  },
  {
    id: 'SS1002',
    date: '2026-12-15',
    status: 'Shipped',
    payment: 'Demo Online Payment',
    address: {
      name: 'Customer Name',
      phone: '9876543210',
      street: '123, Main Road',
      city: 'Hyderabad',
      pincode: '500001',
    },
    products: [
      {
        id: 2,
        name: 'Running Shoes',
        image: '👟',
        price: 1999,
        quantity: 1,
      },
      {
        id: 3,
        name: 'Smart Speaker',
        image: '🔊',
        price: 1500,
        quantity: 1,
      },
    ],
    subtotal: 3499,
    delivery: 0,
    total: 3499,
  },
  {
    id: 'SS1003',
    date: '2026-12-12',
    status: 'Processing',
    payment: 'Cash on Delivery',
    address: {
      name: 'Customer Name',
      phone: '9876543210',
      street: '123, Main Road',
      city: 'Hyderabad',
      pincode: '500001',
    },
    products: [
      {
        id: 4,
        name: 'Table Lamp',
        image: '💡',
        price: 1599,
        quantity: 1,
      },
    ],
    subtotal: 1599,
    delivery: 0,
    total: 1599,
  },
  {
    id: 'SS1004',
    date: '2026-12-08',
    status: 'Cancelled',
    payment: 'Cash on Delivery',
    address: {
      name: 'Customer Name',
      phone: '9876543210',
      street: '123, Main Road',
      city: 'Hyderabad',
      pincode: '500001',
    },
    products: [
      {
        id: 5,
        name: 'Wireless Headphones',
        image: '🎧',
        price: 2499,
        quantity: 1,
      },
    ],
    subtotal: 2499,
    delivery: 0,
    total: 2499,
  },
]

const progressSteps = [
  { label: 'Order Placed', icon: CheckCircle },
  { label: 'Processing', icon: Package },
  { label: 'Shipped', icon: Truck },
  { label: 'Delivered', icon: CheckCircle },
]

function CustomerOrderDetails() {
  const { orderId } = useParams()

  const [orders, setOrders] = useState(demoOrders)
  const [showCancelConfirm, setShowCancelConfirm] = useState(false)

  const order = orders.find((item) => item.id === orderId)

  if (!order) {
    return (
      <div className={styles.notFound}>
        <Package size={55} />
        <h2>Order Not Found</h2>
        <p>We could not find the requested order.</p>
        <Link to="/customer/orders" className={styles.backButton}>
          <ArrowLeft size={17} />
          Back to My Orders
        </Link>
      </div>
    )
  }

  const statusIndex = {
    Pending: 0,
    Processing: 1,
    Shipped: 2,
    Delivered: 3,
  }

  const currentStep = statusIndex[order.status]

  const formatDate = (date) =>
    new Date(`${date}T00:00:00`).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    })

  const cancelOrder = () => {
    setOrders((previousOrders) =>
      previousOrders.map((item) =>
        item.id === order.id
          ? { ...item, status: 'Cancelled' }
          : item,
      ),
    )

    setShowCancelConfirm(false)
  }

  return (
    <div className={styles.detailsPage}>
      <Link to="/customer/orders" className={styles.backLink}>
        <ArrowLeft size={18} />
        Back to My Orders
      </Link>

      <div className={styles.pageHeader}>
        <div>
          <h1>Order Details</h1>
          <p>Order #{order.id}</p>
        </div>

        <span
          className={`${styles.status} ${
            styles[order.status.toLowerCase()]
          }`}
        >
          {order.status}
        </span>
      </div>

      <section className={styles.infoCard}>
        <div className={styles.orderMeta}>
          <div>
            <CalendarDays size={20} />
            <div>
              <span>Order Date</span>
              <strong>{formatDate(order.date)}</strong>
            </div>
          </div>

          <div>
            <Package size={20} />
            <div>
              <span>Order ID</span>
              <strong>#{order.id}</strong>
            </div>
          </div>
        </div>
      </section>

      {order.status !== 'Cancelled' && (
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

      {order.status === 'Cancelled' && (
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
          {order.products.map((product) => (
            <div className={styles.productItem} key={product.id}>
              <div className={styles.productImage}>{product.image}</div>

              <div className={styles.productInfo}>
                <h3>{product.name}</h3>
                <p>Quantity: {product.quantity}</p>
                <span>
                  ₹{product.price.toLocaleString('en-IN')} each
                </span>
              </div>

              <strong>
                ₹{(product.price * product.quantity).toLocaleString('en-IN')}
              </strong>
            </div>
          ))}
        </div>
      </section>

      <div className={styles.twoColumn}>
        <section className={styles.infoCard}>
          <h2>
            <MapPin size={21} />
            Delivery Address
          </h2>

          <h3>{order.address.name}</h3>
          <p>{order.address.street}</p>
          <p>
            {order.address.city} - {order.address.pincode}
          </p>
          <p>Phone: {order.address.phone}</p>
        </section>

        <section className={styles.infoCard}>
          <h2>
            <CreditCard size={21} />
            Payment Information
          </h2>

          <p className={styles.paymentLabel}>Payment Method</p>
          <strong>{order.payment}</strong>
          <p className={styles.demoNote}>
            Demo payment information. No real payment was processed.
          </p>
        </section>
      </div>

      <section className={styles.infoCard}>
        <h2>Price Summary</h2>

        <div className={styles.priceRow}>
          <span>Subtotal</span>
          <span>₹{order.subtotal.toLocaleString('en-IN')}</span>
        </div>

        <div className={styles.priceRow}>
          <span>Delivery Charge</span>
          <span>
            {order.delivery === 0
              ? 'Free'
              : `₹${order.delivery.toLocaleString('en-IN')}`}
          </span>
        </div>

        <div className={styles.totalRow}>
          <strong>Total Amount</strong>
          <strong>₹{order.total.toLocaleString('en-IN')}</strong>
        </div>
      </section>

      {['Pending', 'Processing'].includes(order.status) && (
        <div className={styles.cancelSection}>
          <button
            type="button"
            className={styles.cancelButton}
            onClick={() => setShowCancelConfirm(true)}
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
              Are you sure you want to cancel order #{order.id}?
            </p>

            <div className={styles.modalButtons}>
              <button
                type="button"
                className={styles.keepButton}
                onClick={() => setShowCancelConfirm(false)}
              >
                Keep Order
              </button>

              <button
                type="button"
                className={styles.confirmCancelButton}
                onClick={cancelOrder}
              >
                Yes, Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default CustomerOrderDetails
