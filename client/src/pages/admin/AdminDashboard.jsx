import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import {
  Users,
  Store,
  Clock,
  Package,
  ShoppingBag,
  IndianRupee,
  ArrowUpRight,
  Eye,
  CheckCircle,
} from 'lucide-react'
import { getAdminDashboardData } from '../../services/adminService'
import styles from './AdminDashboard.module.css'

const getApiErrorMessage = (error) =>
  error?.response?.data?.message || 'Unable to load dashboard data.'

const formatCurrency = (amount) =>
  `₹${Number(amount || 0).toLocaleString('en-IN', {
    maximumFractionDigits: 2,
  })}`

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

function AdminDashboard() {
  const navigate = useNavigate()
  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: getAdminDashboardData,
  })
  const stats = data?.stats || {}
  const orders = (data?.orders || []).slice(0, 4)
  const sellers = (data?.sellers || []).slice(0, 3)

  const cards = [
    { title: 'Total Users', value: Number(stats.total_users || 0).toLocaleString('en-IN'), icon: Users, color: 'blue' },
    { title: 'Total Sellers', value: Number(stats.total_sellers || 0).toLocaleString('en-IN'), icon: Store, color: 'purple' },
    { title: 'Pending Approvals', value: Number(stats.pending_sellers || 0).toLocaleString('en-IN'), icon: Clock, color: 'orange' },
    { title: 'Active Products', value: Number(stats.total_products || 0).toLocaleString('en-IN'), icon: Package, color: 'cyan' },
    { title: 'Total Orders', value: Number(stats.total_orders || 0).toLocaleString('en-IN'), icon: ShoppingBag, color: 'green' },
    { title: 'Delivered Revenue', value: formatCurrency(stats.total_revenue), icon: IndianRupee, color: 'pink' },
  ]

  if (isLoading) {
    return <div className={styles.dashboardState} role="status">Loading dashboard...</div>
  }

  if (isError) {
    return (
      <div className={styles.dashboardState} role="alert">
        <h2>Unable to load dashboard</h2>
        <p>{getApiErrorMessage(error)}</p>
        <button type="button" onClick={() => refetch()} disabled={isFetching}>
          {isFetching ? 'Retrying...' : 'Try again'}
        </button>
      </div>
    )
  }

  const orderCountThisMonth = (data?.orders || []).filter((order) => {
    const date = new Date(order.created_at)
    const now = new Date()
    return date.getFullYear() === now.getFullYear() &&
      date.getMonth() === now.getMonth()
  }).length

  return (
    <div className={styles.dashboard}>
      <div className={styles.heading}>
        <div>
          <h1>Admin Dashboard</h1>
          <p>Welcome back! Here&apos;s what&apos;s happening in ShopSphere.</p>
        </div>
        <span className={styles.adminBadge}>Administrator</span>
      </div>

      <div className={styles.statsGrid}>
        {cards.map((item) => {
          const Icon = item.icon
          return (
            <div className={styles.statCard} key={item.title}>
              <div className={`${styles.statIcon} ${styles[item.color]}`}><Icon size={23} /></div>
              <div><p>{item.title}</p><h2>{item.value}</h2></div>
            </div>
          )
        })}
      </div>

      <div className={styles.contentGrid}>
        <section className={styles.section}>
          <div className={styles.sectionHeading}>
            <div><h2>Recent Orders</h2><p>Latest customer orders</p></div>
            <button className={styles.viewButton} onClick={() => navigate('/admin/orders')}>
              View All <ArrowUpRight size={16} />
            </button>
          </div>
          <div className={styles.tableWrapper}>
            <table>
              <thead><tr><th>Order ID</th><th>Customer</th><th>Amount</th><th>Status</th></tr></thead>
              <tbody>
                {orders.map((order) => {
                  const status = order.order_status
                  return (
                    <tr key={order.order_id}>
                      <td>#{order.order_id}</td>
                      <td>{order.customer_name}</td>
                      <td>{formatCurrency(order.total_amount)}</td>
                      <td><span className={`${styles.status} ${styles[status] || ''}`}>{status}</span></td>
                    </tr>
                  )
                })}
                {orders.length === 0 && <tr><td colSpan="4" className={styles.empty}>No orders yet.</td></tr>}
              </tbody>
            </table>
          </div>
        </section>

        <section className={styles.section}>
          <div className={styles.sectionHeading}>
            <div><h2>Recent Seller Registrations</h2><p>Latest seller accounts</p></div>
            <button className={styles.viewButton} onClick={() => navigate('/admin/sellers')}>
              View All <ArrowUpRight size={16} />
            </button>
          </div>
          <div className={styles.sellerList}>
            {sellers.map((seller) => (
              <div className={styles.sellerItem} key={seller.user_id}>
                <div className={styles.sellerIcon}><Store size={20} /></div>
                <div className={styles.sellerInfo}>
                  <h3>{seller.full_name}</h3>
                  <p>{seller.email}</p>
                  <small>{formatDate(seller.created_at)} · {seller.seller_status}</small>
                </div>
                <button
                  className={styles.reviewButton}
                  title="Review sellers"
                  onClick={() => navigate('/admin/sellers')}
                >
                  <Eye size={18} />
                </button>
              </div>
            ))}
            {sellers.length === 0 && <p className={styles.listEmpty}>No seller accounts yet.</p>}
          </div>
        </section>
      </div>

      <section className={styles.quickSection}>
        <h2>Quick Overview</h2>
        <div className={styles.quickGrid}>
          <div><CheckCircle size={22} /><span>Platform Status</span><strong>Active</strong></div>
          <div><Users size={22} /><span>Registered Users</span><strong>{Number(stats.total_users || 0).toLocaleString('en-IN')}</strong></div>
          <div><ShoppingBag size={22} /><span>Orders This Month</span><strong>{orderCountThisMonth}</strong></div>
        </div>
      </section>
    </div>
  )
}

export default AdminDashboard
