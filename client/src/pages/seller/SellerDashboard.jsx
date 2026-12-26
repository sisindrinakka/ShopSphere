import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  Package,
  ShoppingBag,
  Clock,
  IndianRupee,
  Plus,
  ArrowRight,
  TrendingUp,
  Eye,
} from 'lucide-react'

import { getSellerDashboard } from '../../services/sellerDashboardService'
import styles from './SellerDashboard.module.css'

const getApiErrorMessage = (error, fallback) =>
  error?.response?.data?.message ||
  fallback

const formatDate = (value) => {
  if (!value) return 'Date unavailable'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Date unavailable'
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

function SellerDashboard() {
  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['seller-dashboard'],
    queryFn: getSellerDashboard,
  })

  const dashboard = data?.data

  const stats = dashboard
    ? [
        {
          title: 'Total Products',
          value: dashboard.totalProducts,
          icon: Package,
          color: 'blue',
          change: `${dashboard.activeProducts} active · ${dashboard.inactiveProducts} inactive`,
        },
        {
          title: 'Total Orders',
          value: dashboard.totalOrders,
          icon: ShoppingBag,
          color: 'purple',
          change: 'Seller orders received',
        },
        {
          title: 'Pending Orders',
          value: dashboard.pendingOrders,
          icon: Clock,
          color: 'orange',
          change: 'Waiting for processing',
        },
        {
          title: 'Total Revenue',
          value: `₹${Number(dashboard.totalRevenue).toLocaleString('en-IN')}`,
          icon: IndianRupee,
          color: 'green',
          change: 'Delivered seller orders',
        },
      ]
    : []

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <p className={styles.eyebrow}>SELLER PANEL</p>
          <h1>Dashboard</h1>
          <p className={styles.subtitle}>
            Welcome back! Here's an overview of your store.
          </p>
        </div>

        <Link to="/seller/products/add" className={styles.addButton}>
          <Plus size={18} />
          Add Product
        </Link>
      </div>

      {isLoading ? (
        <div className={styles.dashboardState} aria-live="polite">
          Loading dashboard data...
        </div>
      ) : isError ? (
        <div className={styles.dashboardState} role="alert">
          <p>
            {getApiErrorMessage(error, 'Unable to load seller dashboard.')}
          </p>
          <button type="button" onClick={() => refetch()}>
            Try Again
          </button>
        </div>
      ) : !dashboard ? (
        <div className={styles.dashboardState}>
          Dashboard data is unavailable.
        </div>
      ) : (
        <>
          <section className={styles.statsGrid}>
            {stats.map((stat) => {
              const Icon = stat.icon
              return (
                <div className={styles.statCard} key={stat.title}>
                  <div className={`${styles.statIcon} ${styles[stat.color]}`}>
                    <Icon size={23} />
                  </div>
                  <p>{stat.title}</p>
                  <h2>{stat.value}</h2>
                  <span>{stat.change}</span>
                </div>
              )
            })}
          </section>

          <section className={styles.quickActions}>
            <h2>Quick Actions</h2>
            <div className={styles.actionGrid}>
              <Link to="/seller/products/add" className={styles.actionCard}>
                <Plus size={21} />
                <span>Add New Product</span>
                <ArrowRight size={17} />
              </Link>
              <Link to="/seller/products" className={styles.actionCard}>
                <Package size={21} />
                <span>Manage Products</span>
                <ArrowRight size={17} />
              </Link>
              <Link to="/seller/orders" className={styles.actionCard}>
                <ShoppingBag size={21} />
                <span>View Orders</span>
                <ArrowRight size={17} />
              </Link>
              <Link to="/seller/reports" className={styles.actionCard}>
                <TrendingUp size={21} />
                <span>View Reports</span>
                <ArrowRight size={17} />
              </Link>
            </div>
          </section>

          <div className={styles.contentGrid}>
            <section className={styles.panel}>
              <div className={styles.panelHeader}>
                <div>
                  <h2>Recent Orders</h2>
                  <p>Latest orders received by your store</p>
                </div>
                <Link to="/seller/orders">View All</Link>
              </div>

              {dashboard.recentOrders.length === 0 ? (
                <div className={styles.dashboardEmpty}>
                  No recent orders found.
                </div>
              ) : (
                <div className={styles.tableWrapper}>
                  <table className={styles.table}>
                    <thead>
                      <tr>
                        <th>Seller Order</th>
                        <th>Products</th>
                        <th>Date</th>
                        <th>Amount</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {dashboard.recentOrders.map((order) => (
                        <tr key={order.sellerOrderId}>
                          <td>
                            <Link to={`/seller/orders/${order.sellerOrderId}`}>
                              #{order.sellerOrderId}
                            </Link>
                          </td>
                          <td>
                            {order.products
                              .map(
                                (item) =>
                                  `${item.productName} × ${item.quantity}`,
                              )
                              .join(', ')}
                          </td>
                          <td>{formatDate(order.createdAt)}</td>
                          <td>
                            ₹{Number(order.subtotal).toLocaleString('en-IN')}
                          </td>
                          <td>
                            <span
                              className={`${styles.status} ${
                                styles[String(order.status).toLowerCase()] || ''
                              }`}
                            >
                              {String(order.status).charAt(0).toUpperCase() +
                                String(order.status).slice(1)}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            <section className={styles.panel}>
              <div className={styles.panelHeader}>
                <div>
                  <h2>Product Summary</h2>
                  <p>Your active and inactive inventory</p>
                </div>
                <TrendingUp size={20} />
              </div>

              <div className={styles.productList}>
                <div className={styles.productItem}>
                  <div className={styles.productNumber}>A</div>
                  <div className={styles.productInfo}>
                    <h3>Active Products</h3>
                    <p>Available in the customer catalog</p>
                  </div>
                  <strong>{dashboard.activeProducts}</strong>
                </div>
                <div className={styles.productItem}>
                  <div className={styles.productNumber}>I</div>
                  <div className={styles.productInfo}>
                    <h3>Inactive Products</h3>
                    <p>Soft-deactivated by the seller</p>
                  </div>
                  <strong>{dashboard.inactiveProducts}</strong>
                </div>
              </div>

              <Link to="/seller/products" className={styles.viewProducts}>
                <Eye size={17} />
                View All Products
              </Link>
            </section>
          </div>
        </>
      )}
    </div>
  )
}

export default SellerDashboard
