import { useMemo, useState } from 'react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import {
  IndianRupee,
  ShoppingBag,
  TrendingUp,
  Package,
  Download,
} from 'lucide-react'
import styles from './AdminReports.module.css'

const reportData = {
  '3': [
    { month: 'Oct', revenue: 85000 },
    { month: 'Nov', revenue: 112000 },
    { month: 'Dec', revenue: 145000 },
  ],
  '6': [
    { month: 'Jul', revenue: 65000 },
    { month: 'Aug', revenue: 72000 },
    { month: 'Sep', revenue: 78000 },
    { month: 'Oct', revenue: 85000 },
    { month: 'Nov', revenue: 112000 },
    { month: 'Dec', revenue: 145000 },
  ],
  '12': [
    { month: 'Jan', revenue: 35000 },
    { month: 'Feb', revenue: 42000 },
    { month: 'Mar', revenue: 48000 },
    { month: 'Apr', revenue: 52000 },
    { month: 'May', revenue: 58000 },
    { month: 'Jun', revenue: 61000 },
    { month: 'Jul', revenue: 65000 },
    { month: 'Aug', revenue: 72000 },
    { month: 'Sep', revenue: 78000 },
    { month: 'Oct', revenue: 85000 },
    { month: 'Nov', revenue: 112000 },
    { month: 'Dec', revenue: 145000 },
  ],
}

const topProducts = [
  {
    id: 1,
    name: 'Samsung Galaxy S25',
    category: 'Electronics',
    sold: 125,
    revenue: 9375000,
  },
  {
    id: 2,
    name: 'Nike Running Shoes',
    category: 'Fashion',
    sold: 98,
    revenue: 294000,
  },
  {
    id: 3,
    name: 'Wireless Headphones',
    category: 'Electronics',
    sold: 86,
    revenue: 172000,
  },
  {
    id: 4,
    name: 'Smart Watch',
    category: 'Electronics',
    sold: 72,
    revenue: 216000,
  },
  {
    id: 5,
    name: 'Travel Backpack',
    category: 'Fashion',
    sold: 54,
    revenue: 81000,
  },
]

const orderStatuses = [
  { name: 'Delivered', count: 420, color: '#16a34a' },
  { name: 'Processing', count: 85, color: '#0866e8' },
  { name: 'Shipped', count: 65, color: '#12b8f5' },
  { name: 'Pending', count: 35, color: '#f59e0b' },
  { name: 'Cancelled', count: 18, color: '#ef4444' },
]

function formatCurrency(amount) {
  return `₹${Number(amount).toLocaleString('en-IN')}`
}

function AdminReports() {
  const [period, setPeriod] = useState('6')

  const chartData = reportData[period]

  const totalRevenue = useMemo(
    () => chartData.reduce((total, item) => total + item.revenue, 0),
    [chartData],
  )

  const totalOrders = orderStatuses.reduce(
    (total, item) => total + item.count,
    0,
  )

  const averageOrderValue = Math.round(totalRevenue / totalOrders)

  const exportReport = () => {
    const rows = [
      ['Product', 'Category', 'Units Sold', 'Revenue'],
      ...topProducts.map((product) => [
        product.name,
        product.category,
        product.sold,
        product.revenue,
      ]),
    ]

    const csvContent = rows
      .map((row) => row.map((value) => `"${value}"`).join(','))
      .join('\n')

    const blob = new Blob([csvContent], {
      type: 'text/csv;charset=utf-8;',
    })

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = 'shopsphere-sales-report.csv'
    link.click()

    URL.revokeObjectURL(url)
  }

  return (
    <div className={styles.reportsPage}>
      <div className={styles.pageHeader}>
        <div>
          <h1>Sales & Reports</h1>
          <p>Track revenue, orders and product performance.</p>
        </div>

        <button className={styles.exportButton} onClick={exportReport}>
          <Download size={18} />
          Export CSV
        </button>
      </div>

      <div className={styles.periodSection}>
        <label htmlFor="reportPeriod">Report Period</label>

        <select
          id="reportPeriod"
          value={period}
          onChange={(event) => setPeriod(event.target.value)}
        >
          <option value="3">Last 3 Months</option>
          <option value="6">Last 6 Months</option>
          <option value="12">Last 12 Months</option>
        </select>
      </div>

      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.blue}`}>
            <IndianRupee size={23} />
          </div>
          <div>
            <p>Total Revenue</p>
            <h2>{formatCurrency(totalRevenue)}</h2>
            <span>Selected period</span>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.green}`}>
            <ShoppingBag size={23} />
          </div>
          <div>
            <p>Total Orders</p>
            <h2>{totalOrders}</h2>
            <span>All order statuses</span>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.cyan}`}>
            <TrendingUp size={23} />
          </div>
          <div>
            <p>Average Order Value</p>
            <h2>{formatCurrency(averageOrderValue)}</h2>
            <span>Revenue per order</span>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.orange}`}>
            <Package size={23} />
          </div>
          <div>
            <p>Products Sold</p>
            <h2>
              {topProducts.reduce(
                (total, product) => total + product.sold,
                0,
              )}
            </h2>
            <span>Top 5 products</span>
          </div>
        </div>
      </div>

      <div className={styles.chartCard}>
        <div className={styles.sectionHeader}>
          <div>
            <h2>Monthly Revenue</h2>
            <p>Revenue generated during the selected period.</p>
          </div>
        </div>

        <div className={styles.chartContainer}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 15, right: 15, left: 5, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="month" />
              <YAxis
                tickFormatter={(value) => `₹${value / 1000}k`}
              />
              <Tooltip
                formatter={(value) => [formatCurrency(value), 'Revenue']}
              />
              <Bar
                dataKey="revenue"
                fill="#0866e8"
                radius={[6, 6, 0, 0]}
                maxBarSize={55}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className={styles.bottomGrid}>
        <div className={styles.tableCard}>
          <div className={styles.sectionHeader}>
            <div>
              <h2>Top Selling Products</h2>
              <p>Products with the highest sales.</p>
            </div>
          </div>

          <div className={styles.tableWrapper}>
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Units Sold</th>
                  <th>Revenue</th>
                </tr>
              </thead>

              <tbody>
                {topProducts.map((product) => (
                  <tr key={product.id}>
                    <td>
                      <strong>{product.name}</strong>
                      <span className={styles.category}>
                        {product.category}
                      </span>
                    </td>
                    <td>{product.sold}</td>
                    <td>{formatCurrency(product.revenue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className={styles.statusCard}>
          <div className={styles.sectionHeader}>
            <div>
              <h2>Order Status</h2>
              <p>Overview of all orders.</p>
            </div>
          </div>

          <div className={styles.statusList}>
            {orderStatuses.map((status) => (
              <div className={styles.statusItem} key={status.name}>
                <div className={styles.statusInfo}>
                  <span
                    className={styles.statusDot}
                    style={{ backgroundColor: status.color }}
                  />
                  <span>{status.name}</span>
                </div>

                <strong>{status.count}</strong>
              </div>
            ))}
          </div>

          <div className={styles.totalOrders}>
            <span>Total Orders</span>
            <strong>{totalOrders}</strong>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AdminReports