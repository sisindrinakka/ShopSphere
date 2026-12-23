
import { useState } from 'react'
import {
  Search,
  ShoppingBag,
  Clock,
  Truck,
  CheckCircle,
  Eye,
  X,
} from 'lucide-react'
import styles from './AdminOrders.module.css'

const initialOrders = [
  {
    id: 1025,
    customer: 'Rahul Kumar',
    email: 'rahul@example.com',
    date: '22 Dec 2026',
    items: 2,
    amount: 2499,
    address: 'Hyderabad, Telangana',
    status: 'Delivered',
  },
  {
    id: 1024,
    customer: 'Priya Sharma',
    email: 'priya@example.com',
    date: '21 Dec 2026',
    items: 1,
    amount: 1899,
    address: 'Vijayawada, Andhra Pradesh',
    status: 'Processing',
  },
  {
    id: 1023,
    customer: 'Arjun Reddy',
    email: 'arjun@example.com',
    date: '20 Dec 2026',
    items: 3,
    amount: 4599,
    address: 'Warangal, Telangana',
    status: 'Pending',
  },
  {
    id: 1022,
    customer: 'Sneha Rao',
    email: 'sneha@example.com',
    date: '19 Dec 2026',
    items: 1,
    amount: 999,
    address: 'Bengaluru, Karnataka',
    status: 'Shipped',
  },
  {
    id: 1021,
    customer: 'Kiran Kumar',
    email: 'kiran@example.com',
    date: '18 Dec 2026',
    items: 2,
    amount: 3299,
    address: 'Hyderabad, Telangana',
    status: 'Cancelled',
  },
]

const statusOptions = [
  'Pending',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled',
]

function AdminOrders() {
  const [orders, setOrders] = useState(initialOrders)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [selectedOrder, setSelectedOrder] = useState(null)

  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      String(order.id).includes(search) ||
      order.customer.toLowerCase().includes(search.toLowerCase()) ||
      order.email.toLowerCase().includes(search.toLowerCase())

    const matchesStatus =
      statusFilter === 'All' || order.status === statusFilter

    return matchesSearch && matchesStatus
  })

  const updateStatus = (orderId, newStatus) => {
    setOrders((previousOrders) =>
      previousOrders.map((order) =>
        order.id === orderId
          ? { ...order, status: newStatus }
          : order,
      ),
    )

    setSelectedOrder((previous) =>
      previous?.id === orderId
        ? { ...previous, status: newStatus }
        : previous,
    )
  }

  const pendingCount = orders.filter((order) => order.status === 'Pending').length
  const processingCount = orders.filter((order) => order.status === 'Processing').length
  const deliveredCount = orders.filter((order) => order.status === 'Delivered').length

  const getStatusClass = (status) => {
    return styles[status.toLowerCase()]
  }

  return (
    <div className={styles.page}>
      <div className={styles.heading}>
        <div>
          <h1>Order Management</h1>
          <p>Monitor customer orders and manage their delivery status.</p>
        </div>
      </div>

      <div className={styles.summaryGrid}>
        <div className={styles.summaryCard}>
          <ShoppingBag size={25} />
          <div><p>Total Orders</p><h2>{orders.length}</h2></div>
        </div>
        <div className={styles.summaryCard}>
          <Clock size={25} />
          <div><p>Pending Orders</p><h2>{pendingCount}</h2></div>
        </div>
        <div className={styles.summaryCard}>
          <Truck size={25} />
          <div><p>Processing Orders</p><h2>{processingCount}</h2></div>
        </div>
        <div className={styles.summaryCard}>
          <CheckCircle size={25} />
          <div><p>Delivered Orders</p><h2>{deliveredCount}</h2></div>
        </div>
      </div>

      <section className={styles.content}>
        <div className={styles.toolbar}>
          <div className={styles.searchBox}>
            <Search size={19} />
            <input
              type="text"
              placeholder="Search order ID, customer or email..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="All">All Orders</option>
            {statusOptions.map((status) => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
        </div>

        <div className={styles.tableWrapper}>
          <table>
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Order Date</th>
                <th>Items</th>
                <th>Total Amount</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map((order) => (
                <tr key={order.id}>
                  <td><strong>#{order.id}</strong></td>
                  <td>
                    <div className={styles.customerCell}>
                      <strong>{order.customer}</strong>
                      <small>{order.email}</small>
                    </div>
                  </td>
                  <td>{order.date}</td>
                  <td>{order.items}</td>
                  <td>₹{order.amount.toLocaleString('en-IN')}</td>
                  <td>
                    <span className={`${styles.status} ${getStatusClass(order.status)}`}>
                      {order.status}
                    </span>
                  </td>
                  <td>
                    <button
                      className={styles.viewButton}
                      title="View order details"
                      onClick={() => setSelectedOrder(order)}
                    >
                      <Eye size={18} />
                    </button>
                  </td>
                </tr>
              ))}

              {filteredOrders.length === 0 && (
                <tr>
                  <td colSpan="7" className={styles.empty}>No orders found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <p className={styles.resultCount}>
          Showing {filteredOrders.length} of {orders.length} orders
        </p>
      </section>

      {selectedOrder && (
        <div className={styles.overlay} onClick={() => setSelectedOrder(null)}>
          <div className={styles.modal} onClick={(event) => event.stopPropagation()}>
            <button className={styles.closeButton} onClick={() => setSelectedOrder(null)}>
              <X size={22} />
            </button>

            <div className={styles.modalIcon}>
              <ShoppingBag size={28} />
            </div>
            <h2>Order #{selectedOrder.id}</h2>
            <p className={styles.modalSubtitle}>Order Information</p>

            <div className={styles.details}>
              <div><span>Customer</span><strong>{selectedOrder.customer}</strong></div>
              <div><span>Email</span><strong>{selectedOrder.email}</strong></div>
              <div><span>Order Date</span><strong>{selectedOrder.date}</strong></div>
              <div><span>Items</span><strong>{selectedOrder.items}</strong></div>
              <div><span>Total Amount</span><strong>₹{selectedOrder.amount.toLocaleString('en-IN')}</strong></div>
              <div><span>Shipping Address</span><strong>{selectedOrder.address}</strong></div>
              <div>
                <span>Current Status</span>
                <strong className={`${styles.status} ${getStatusClass(selectedOrder.status)}`}>
                  {selectedOrder.status}
                </strong>
              </div>
            </div>

            <div className={styles.statusUpdate}>
              <label htmlFor="orderStatus">Update Order Status</label>
              <select
                id="orderStatus"
                value={selectedOrder.status}
                onChange={(event) => updateStatus(selectedOrder.id, event.target.value)}
              >
                {statusOptions.map((status) => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminOrders
