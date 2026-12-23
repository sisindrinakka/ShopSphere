
import { useState } from 'react'
import {
  TrendingUp,
  IndianRupee,
  ShoppingBag,
  Package,
  Download,
} from 'lucide-react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import styles from './SellerReports.module.css'

const monthlySales = [
  { month: 'Jul', sales: 25000 },
  { month: 'Aug', sales: 38000 },
  { month: 'Sep', sales: 32000 },
  { month: 'Oct', sales: 55000 },
  { month: 'Nov', sales: 47000 },
  { month: 'Dec', sales: 68000 },
]

const topProducts = [
  { name: 'Samsung Galaxy S25', sold: 35, revenue: 2799965 },
  { name: 'Nike Air Max Shoes', sold: 28, revenue: 167972 },
  { name: 'Wireless Headphones', sold: 24, revenue: 59976 },
  { name: 'Smart Watch', sold: 19, revenue: 66481 },
  { name: 'Bluetooth Speaker', sold: 15, revenue: 29985 },
]

function SellerReports() {
  const [period, setPeriod] = useState('6months')

  const handleDownload = () => {
    const csvContent = [
      ['Product', 'Units Sold', 'Revenue'],
      ...topProducts.map(product => [
        product.name,
        product.sold,
        product.revenue,
      ]),
    ]
      .map(row => row.join(','))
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
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1>Sales & Reports</h1>
          <p>Track your store performance and sales revenue.</p>
        </div>

        <button
          className={styles.downloadButton}
          onClick={handleDownload}
        >
          <Download size={18} />
          Download Report
        </button>
      </div>

      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={styles.statIcon}>
            <IndianRupee size={22} />
          </div>
          <div>
            <p>Total Revenue</p>
            <h2>₹2,45,800</h2>
            <span className={styles.positive}>
              <TrendingUp size={14} /> 12.5% growth
            </span>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.ordersIcon}`}>
            <ShoppingBag size={22} />
          </div>
          <div>
            <p>Total Orders</p>
            <h2>156</h2>
            <span className={styles.positive}>
              <TrendingUp size={14} /> 8.2% growth
            </span>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.productsIcon}`}>
            <Package size={22} />
          </div>
          <div>
            <p>Products Sold</p>
            <h2>342</h2>
            <span className={styles.positive}>
              <TrendingUp size={14} /> 10.4% growth
            </span>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.averageIcon}`}>
            <IndianRupee size={22} />
          </div>
          <div>
            <p>Average Order Value</p>
            <h2>₹1,576</h2>
            <span className={styles.neutral}>Per order</span>
          </div>
        </div>
      </div>

      <div className={styles.chartSection}>
        <div className={styles.sectionHeader}>
          <div>
            <h2>Sales Overview</h2>
            <p>Monthly revenue performance</p>
          </div>

          <select
            value={period}
            onChange={event => setPeriod(event.target.value)}
          >
            <option value="6months">Last 6 Months</option>
            <option value="3months">Last 3 Months</option>
            <option value="year">This Year</option>
          </select>
        </div>

        <div className={styles.chart}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={
              period === '3months'
                ? monthlySales.slice(-3)
                : monthlySales
            }>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip
                formatter={value => [
                  `₹${Number(value).toLocaleString('en-IN')}`,
                  'Revenue',
                ]}
              />
              <Bar
                dataKey="sales"
                fill="#0866e8"
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className={styles.productsSection}>
        <div className={styles.sectionHeader}>
          <div>
            <h2>Top Selling Products</h2>
            <p>Products generating the highest sales.</p>
          </div>
        </div>

        <div className={styles.tableWrapper}>
          <table>
            <thead>
              <tr>
                <th>Product Name</th>
                <th>Units Sold</th>
                <th>Total Revenue</th>
              </tr>
            </thead>

            <tbody>
              {topProducts.map((product, index) => (
                <tr key={product.name}>
                  <td>
                    <span className={styles.rank}>#{index + 1}</span>
                    {product.name}
                  </td>
                  <td>{product.sold}</td>
                  <td className={styles.revenue}>
                    ₹{product.revenue.toLocaleString('en-IN')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default SellerReports
