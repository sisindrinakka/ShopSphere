
import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Search,
  Eye,
  Package,
  Clock,
  Truck,
  CheckCircle,
} from 'lucide-react'
import styles from './SellerOrders.module.css'

const initialOrders = [
  {
    id: 'ORD-1001',
    customer: 'Rahul Sharma',
    product: 'Samsung Galaxy S25',
    date: '20 Dec 2026',
    amount: 79999,
    status: 'Pending',
  },
  {
    id: 'ORD-1002',
    customer: 'Priya Reddy',
    product: 'Nike Air Max Shoes',
    date: '19 Dec 2026',
    amount: 5999,
    status: 'Processing',
  },
  {
    id: 'ORD-1003',
    customer: 'Arjun Kumar',
    product: 'Wireless Headphones',
    date: '18 Dec 2026',
    amount: 2499,
    status: 'Shipped',
  },
  {
    id: 'ORD-1004',
    customer: 'Sneha Rao',
    product: 'Smart Watch',
    date: '17 Dec 2026',
    amount: 3499,
    status: 'Delivered',
  },
  {
    id: 'ORD-1005',
    customer: 'Kiran Reddy',
    product: 'Bluetooth Speaker',
    date: '16 Dec 2026',
    amount: 1999,
    status: 'Pending',
  },
]

function SellerOrders() {
  const [orders, setOrders] = useState(initialOrders)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')

  const filteredOrders = orders.filter(order => {
    const matchesSearch =
      order.id.toLowerCase().includes(search.toLowerCase()) ||
      order.customer.toLowerCase().includes(search.toLowerCase()) ||
      order.product.toLowerCase().includes(search.toLowerCase())

    const matchesStatus =
      statusFilter === 'All' || order.status === statusFilter

    return matchesSearch && matchesStatus
  })

  const updateStatus = (orderId, newStatus) => {
    setOrders(prev =>
      prev.map(order =>
        order.id === orderId
          ? { ...order, status: newStatus }
          : order,
      ),
    )
  }

  const pendingCount = orders.filter(
    order => order.status === 'Pending',
  ).length

  const processingCount = orders.filter(
    order => order.status === 'Processing',
  ).length

  const shippedCount = orders.filter(
    order => order.status === 'Shipped',
  ).length

  const deliveredCount = orders.filter(
    order => order.status === 'Delivered',
  ).length

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1>My Orders</h1>
          <p>Manage and track your customer orders.</p>
        </div>
      </div>

      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={styles.statIcon}>
            <Package size={21} />
          </div>
          <div>
            <p>Total Orders</p>
            <h2>{orders.length}</h2>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.pendingIcon}`}>
            <Clock size={21} />
          </div>
          <div>
            <p>Pending</p>
            <h2>{pendingCount}</h2>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.processingIcon}`}>
            <Package size={21} />
          </div>
          <div>
            <p>Processing</p>
            <h2>{processingCount}</h2>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.shippedIcon}`}>
            <Truck size={21} />
          </div>
          <div>
            <p>Shipped</p>
            <h2>{shippedCount}</h2>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.deliveredIcon}`}>
            <CheckCircle size={21} />
          </div>
          <div>
            <p>Delivered</p>
            <h2>{deliveredCount}</h2>
          </div>
        </div>
      </div>

      <div className={styles.ordersSection}>
        <div className={styles.sectionHeader}>
          <div>
            <h2>Order List</h2>
            <p>View and manage all your orders.</p>
          </div>
        </div>

        <div className={styles.filters}>
          <div className={styles.searchBox}>
            <Search size={18} />
            <input
              type="text"
              placeholder="Search order, customer or product..."
              value={search}
              onChange={event => setSearch(event.target.value)}
            />
          </div>

          <select
            value={statusFilter}
            onChange={event => setStatusFilter(event.target.value)}
          >
            <option value="All">All Status</option>
            <option value="Pending">Pending</option>
            <option value="Processing">Processing</option>
            <option value="Shipped">Shipped</option>
            <option value="Delivered">Delivered</option>
          </select>
        </div>

        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Product</th>
                <th>Date</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Update Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredOrders.length > 0 ? (
                filteredOrders.map(order => (
                  <tr key={order.id}>
                    <td className={styles.orderId}>{order.id}</td>
                    <td>{order.customer}</td>
                    <td>{order.product}</td>
                    <td>{order.date}</td>
                    <td className={styles.amount}>
                      ₹{order.amount.toLocaleString('en-IN')}
                    </td>
                    <td>
                      <span
                        className={`${styles.status} ${
                          styles[order.status.toLowerCase()]
                        }`}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td>
                      <select
                        className={styles.statusSelect}
                        value={order.status}
                        onChange={event =>
                          updateStatus(order.id, event.target.value)
                        }
                        disabled={order.status === 'Delivered'}
                      >
                        <option value="Pending">Pending</option>
                        <option value="Processing">Processing</option>
                        <option value="Shipped">Shipped</option>
                        <option value="Delivered">Delivered</option>
                      </select>
                    </td>
                    <td>
                      <Link
                        to={`/seller/orders/${order.id}`}
                        className={styles.viewButton}
                        title="View Order"
                      >
                        <Eye size={17} />
                      </Link>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" className={styles.emptyMessage}>
                    No orders found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className={styles.resultCount}>
          Showing {filteredOrders.length} of {orders.length} orders
        </div>
      </div>
    </div>
  )
}

export default SellerOrders
