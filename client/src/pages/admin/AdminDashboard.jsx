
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
import styles from './AdminDashboard.module.css'

const stats = [
  { title: 'Total Users', value: '1,250', icon: Users, color: 'blue' },
  { title: 'Total Sellers', value: '186', icon: Store, color: 'purple' },
  { title: 'Pending Approvals', value: '12', icon: Clock, color: 'orange' },
  { title: 'Total Products', value: '845', icon: Package, color: 'cyan' },
  { title: 'Total Orders', value: '2,430', icon: ShoppingBag, color: 'green' },
  { title: 'Total Revenue', value: '₹8,45,600', icon: IndianRupee, color: 'pink' },
]

const recentOrders = [
  { id: '#ORD1025', customer: 'Rahul Kumar', amount: '₹2,499', status: 'Delivered' },
  { id: '#ORD1024', customer: 'Priya Sharma', amount: '₹1,899', status: 'Processing' },
  { id: '#ORD1023', customer: 'Arjun Reddy', amount: '₹4,599', status: 'Pending' },
  { id: '#ORD1022', customer: 'Sneha Rao', amount: '₹999', status: 'Shipped' },
]

const recentSellers = [
  { name: 'Tech World', email: 'techworld@example.com', date: '22 Dec 2026' },
  { name: 'Fashion Hub', email: 'fashion@example.com', date: '21 Dec 2026' },
  { name: 'Home Essentials', email: 'home@example.com', date: '20 Dec 2026' },
]

function AdminDashboard() {
  return (
    <div className={styles.dashboard}>
      <div className={styles.heading}>
        <div>
          <h1>Admin Dashboard</h1>
          <p>Welcome back! Here's what's happening in ShopSphere.</p>
        </div>
        <span className={styles.adminBadge}>Administrator</span>
      </div>

      <div className={styles.statsGrid}>
        {stats.map((item) => {
          const Icon = item.icon

          return (
            <div className={styles.statCard} key={item.title}>
              <div className={`${styles.statIcon} ${styles[item.color]}`}>
                <Icon size={23} />
              </div>
              <div>
                <p>{item.title}</p>
                <h2>{item.value}</h2>
              </div>
            </div>
          )
        })}
      </div>

      <div className={styles.contentGrid}>
        <section className={styles.section}>
          <div className={styles.sectionHeading}>
            <div>
              <h2>Recent Orders</h2>
              <p>Latest customer orders</p>
            </div>
            <button className={styles.viewButton}>
              View All <ArrowUpRight size={16} />
            </button>
          </div>

          <div className={styles.tableWrapper}>
            <table>
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((order) => (
                  <tr key={order.id}>
                    <td>{order.id}</td>
                    <td>{order.customer}</td>
                    <td>{order.amount}</td>
                    <td>
                      <span className={`${styles.status} ${styles[order.status.toLowerCase()]}`}>
                        {order.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className={styles.section}>
          <div className={styles.sectionHeading}>
            <div>
              <h2>Recent Seller Registrations</h2>
              <p>New seller applications</p>
            </div>
            <span className={styles.pendingCount}>3 New</span>
          </div>

          <div className={styles.sellerList}>
            {recentSellers.map((seller) => (
              <div className={styles.sellerItem} key={seller.email}>
                <div className={styles.sellerIcon}>
                  <Store size={20} />
                </div>
                <div className={styles.sellerInfo}>
                  <h3>{seller.name}</h3>
                  <p>{seller.email}</p>
                  <small>{seller.date}</small>
                </div>
                <button className={styles.reviewButton} title="Review seller">
                  <Eye size={18} />
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className={styles.quickSection}>
        <h2>Quick Overview</h2>
        <div className={styles.quickGrid}>
          <div>
            <CheckCircle size={22} />
            <span>Platform Status</span>
            <strong>Active</strong>
          </div>
          <div>
            <Users size={22} />
            <span>Registered Users</span>
            <strong>1,250</strong>
          </div>
          <div>
            <ShoppingBag size={22} />
            <span>Orders This Month</span>
            <strong>320</strong>
          </div>
        </div>
      </section>
    </div>
  )
}

export default AdminDashboard
