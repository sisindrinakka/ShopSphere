
import { Link } from 'react-router-dom'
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

import styles from './SellerDashboard.module.css'

const stats = [
  {
    title: 'Total Products',
    value: '24',
    icon: Package,
    color: 'blue',
    change: 'Products listed in your store',
  },
  {
    title: 'Total Orders',
    value: '156',
    icon: ShoppingBag,
    color: 'purple',
    change: 'Orders received so far',
  },
  {
    title: 'Pending Orders',
    value: '12',
    icon: Clock,
    color: 'orange',
    change: 'Orders waiting for action',
  },
  {
    title: 'Total Revenue',
    value: '₹2,45,800',
    icon: IndianRupee,
    color: 'green',
    change: 'Total demo sales revenue',
  },
]

const recentOrders = [
  {
    id: 'SS5001',
    customer: 'Rahul Sharma',
    product: 'Samsung Galaxy S25',
    date: '22 Dec 2026',
    amount: '₹74,999',
    status: 'Processing',
  },
  {
    id: 'SS5002',
    customer: 'Priya Reddy',
    product: 'Running Shoes',
    date: '21 Dec 2026',
    amount: '₹3,499',
    status: 'Pending',
  },
  {
    id: 'SS5003',
    customer: 'Arjun Kumar',
    product: 'Wireless Headphones',
    date: '20 Dec 2026',
    amount: '₹2,499',
    status: 'Shipped',
  },
  {
    id: 'SS5004',
    customer: 'Sneha Rao',
    product: 'Smart Speaker',
    date: '19 Dec 2026',
    amount: '₹4,999',
    status: 'Delivered',
  },
]

const topProducts = [
  { name: 'Samsung Galaxy S25', sold: 45, revenue: '₹33,74,955' },
  { name: 'Running Shoes', sold: 32, revenue: '₹1,11,968' },
  { name: 'Wireless Headphones', sold: 28, revenue: '₹69,972' },
]

function SellerDashboard() {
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

          <div className={styles.tableWrapper}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Product</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {recentOrders.map((order) => (
                  <tr key={order.id}>
                    <td>{order.id}</td>
                    <td>{order.customer}</td>
                    <td>{order.product}</td>
                    <td>{order.amount}</td>
                    <td>
                      <span
                        className={`${styles.status} ${
                          styles[order.status.toLowerCase()]
                        }`}
                      >
                        {order.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Top Selling Products</h2>
              <p>Your best performing products</p>
            </div>
            <TrendingUp size={20} />
          </div>

          <div className={styles.productList}>
            {topProducts.map((product, index) => (
              <div className={styles.productItem} key={product.name}>
                <div className={styles.productNumber}>{index + 1}</div>

                <div className={styles.productInfo}>
                  <h3>{product.name}</h3>
                  <p>{product.sold} units sold</p>
                </div>

                <strong>{product.revenue}</strong>
              </div>
            ))}
          </div>

          <Link to="/seller/products" className={styles.viewProducts}>
            <Eye size={17} />
            View All Products
          </Link>
        </section>
      </div>
    </div>
  )
}

export default SellerDashboard
