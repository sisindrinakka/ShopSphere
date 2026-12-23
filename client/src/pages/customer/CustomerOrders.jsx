
import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Package,
  Search,
  CalendarDays,
  ArrowRight,
  ShoppingBag,
} from 'lucide-react'

import styles from './CustomerOrders.module.css'

const initialOrders = [
  {
    id: 'SS1001',
    date: '2026-12-18',
    status: 'Delivered',
    total: 74999,
    items: 1,
    products: ['Samsung Galaxy S25'],
  },
  {
    id: 'SS1002',
    date: '2026-12-15',
    status: 'Shipped',
    total: 3499,
    items: 2,
    products: ['Running Shoes', 'Smart Speaker'],
  },
  {
    id: 'SS1003',
    date: '2026-12-12',
    status: 'Processing',
    total: 1599,
    items: 1,
    products: ['Table Lamp'],
  },
  {
    id: 'SS1004',
    date: '2026-12-08',
    status: 'Cancelled',
    total: 2499,
    items: 1,
    products: ['Wireless Headphones'],
  },
]

function CustomerOrders() {
  const [orders] = useState(initialOrders)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedStatus, setSelectedStatus] = useState('All')

  const statuses = [
    'All',
    'Pending',
    'Processing',
    'Shipped',
    'Delivered',
    'Cancelled',
  ]

  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      order.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.products.some((product) =>
        product.toLowerCase().includes(searchTerm.toLowerCase()),
      )

    const matchesStatus =
      selectedStatus === 'All' || order.status === selectedStatus

    return matchesSearch && matchesStatus
  })

  const formatDate = (date) =>
    new Date(`${date}T00:00:00`).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })

  return (
    <div className={styles.ordersPage}>
      <div className={styles.pageHeader}>
        <div>
          <h1>My Orders</h1>
          <p>Track and manage all your ShopSphere orders.</p>
        </div>

        <div className={styles.orderCount}>
          <Package size={20} />
          <span>{orders.length} Orders</span>
        </div>
      </div>

      <div className={styles.filterSection}>
        <div className={styles.searchBox}>
          <Search size={19} />
          <input
            type="text"
            placeholder="Search by order ID or product..."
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

      {filteredOrders.length === 0 ? (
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
          {filteredOrders.map((order) => (
            <article className={styles.orderCard} key={order.id}>
              <div className={styles.orderHeader}>
                <div>
                  <span className={styles.label}>Order ID</span>
                  <h3>#{order.id}</h3>
                </div>

                <span
                  className={`${styles.status} ${
                    styles[order.status.toLowerCase()]
                  }`}
                >
                  {order.status}
                </span>
              </div>

              <div className={styles.orderInformation}>
                <div>
                  <CalendarDays size={17} />
                  <div>
                    <span className={styles.label}>Order Date</span>
                    <strong>{formatDate(order.date)}</strong>
                  </div>
                </div>

                <div>
                  <Package size={17} />
                  <div>
                    <span className={styles.label}>Items</span>
                    <strong>{order.items} Items</strong>
                  </div>
                </div>

                <div>
                  <ShoppingBag size={17} />
                  <div>
                    <span className={styles.label}>Total Amount</span>
                    <strong>
                      ₹{order.total.toLocaleString('en-IN')}
                    </strong>
                  </div>
                </div>
              </div>

              <div className={styles.productNames}>
                <span className={styles.label}>Products</span>
                <p>{order.products.join(', ')}</p>
              </div>

              <div className={styles.orderFooter}>
                <span>
                  {order.status === 'Delivered'
                    ? 'Your order has been delivered.'
                    : order.status === 'Cancelled'
                      ? 'This order was cancelled.'
                      : 'Check your order for more information.'}
                </span>

                <Link
                  to={`/customer/orders/${order.id}`}
                  className={styles.detailsButton}
                >
                  View Details
                  <ArrowRight size={16} />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}

export default CustomerOrders
