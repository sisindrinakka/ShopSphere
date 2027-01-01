import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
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
import { getAdminReportData } from '../../services/adminReportService'
import styles from './AdminReports.module.css'

const ORDER_STATUS_DEFINITIONS = [
  { key: 'delivered', name: 'Delivered', color: '#16a34a' },
  { key: 'processing', name: 'Processing', color: '#0866e8' },
  { key: 'shipped', name: 'Shipped', color: '#12b8f5' },
  { key: 'pending', name: 'Pending', color: '#f59e0b' },
  { key: 'cancelled', name: 'Cancelled', color: '#ef4444' },
]

function formatCurrency(amount) {
  return `₹${Number(amount || 0).toLocaleString('en-IN', {
    maximumFractionDigits: 2,
  })}`
}

function getMonthlyChartData(monthCount, monthlyRevenue) {
  const revenueByMonth = new Map(
    monthlyRevenue.map((item) => [
      String(item.month),
      Number(item.revenue) || 0,
    ]),
  )
  const currentMonth = new Date()

  return Array.from({ length: monthCount }, (_, index) => {
    const date = new Date(
      currentMonth.getFullYear(),
      currentMonth.getMonth() - monthCount + index + 1,
      1,
    )
    const monthKey = `${date.getFullYear()}-${String(
      date.getMonth() + 1,
    ).padStart(2, '0')}`

    return {
      month: date.toLocaleDateString('en-IN', { month: 'short' }),
      revenue: revenueByMonth.get(monthKey) || 0,
    }
  })
}

function getApiErrorMessage(error) {
  return (
    error?.response?.data?.message ||
    'Unable to load reports. Please try again.'
  )
}

function AdminReports() {
  const [period, setPeriod] = useState('6')
  const monthCount = Number(period)
  const {
    data: report,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ['admin-reports', monthCount],
    queryFn: () => getAdminReportData(monthCount),
  })

  const monthlyRevenue = report?.monthlyRevenue
  const chartData = useMemo(
    () => getMonthlyChartData(monthCount, monthlyRevenue || []),
    [monthCount, monthlyRevenue],
  )
  const topProducts = (report?.topProducts || [])
    .slice(0, 5)
    .map((product) => ({
      id: product.product_id,
      name: product.product_name,
      category: product.category || 'Uncategorized',
      sold: Number(product.totalQuantitySold) || 0,
      revenue: Number(product.totalRevenue) || 0,
    }))
  const statusCounts = new Map(
    (report?.orderStatistics || []).map((item) => [
      item.order_status,
      Number(item.totalOrders) || 0,
    ]),
  )
  const orderStatuses = ORDER_STATUS_DEFINITIONS.map((status) => ({
    ...status,
    count: statusCounts.get(status.key) || 0,
  }))
  const totalRevenue = chartData.reduce(
    (total, item) => total + item.revenue,
    0,
  )
  const totalOrders = orderStatuses.reduce(
    (total, item) => total + item.count,
    0,
  )
  const topProductUnitsSold = topProducts.reduce(
    (total, product) => total + product.sold,
    0,
  )
  const hasReportData =
    totalOrders > 0 ||
    Number(report?.salesSummary?.totalRevenue) > 0 ||
    topProducts.length > 0

  const exportReport = () => {
    if (topProducts.length === 0) return

    const escapeCsvValue = (value) => {
      const text = String(value ?? '')
      const safeText = /^[\t\r ]*[=+\-@]/.test(text)
        ? `'${text}`
        : text

      return `"${safeText.replace(/"/g, '""')}"`
    }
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
      .map((row) => row.map(escapeCsvValue).join(','))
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
          <h1>Sales &amp; Reports</h1>
          <p>Track revenue, orders and product performance.</p>
        </div>

        <button
          className={styles.exportButton}
          onClick={exportReport}
          disabled={isLoading || isError || topProducts.length === 0}
        >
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

      {isLoading ? (
        <div className={styles.reportState} role="status">
          <h2>Loading reports</h2>
          <p>Report data is being loaded from ShopSphere.</p>
        </div>
      ) : isError ? (
        <div className={styles.reportState} role="alert">
          <h2>Unable to load reports</h2>
          <p>{getApiErrorMessage(error)}</p>
          <button
            className={styles.retryButton}
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
          >
            {isFetching ? 'Retrying...' : 'Try Again'}
          </button>
        </div>
      ) : !hasReportData ? (
        <div className={styles.reportState} role="status">
          <h2>No report data yet</h2>
          <p>Sales and order reports will appear here when orders are available.</p>
        </div>
      ) : (
        <>
          <div className={styles.statsGrid}>
            <div className={styles.statCard}>
              <div className={`${styles.statIcon} ${styles.blue}`}>
                <IndianRupee size={23} />
              </div>
              <div>
                <p>Total Revenue</p>
                <h2>{formatCurrency(totalRevenue)}</h2>
                <span>Selected period, delivered orders</span>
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
                <h2>
                  {formatCurrency(report?.salesSummary?.averageOrderValue)}
                </h2>
                <span>Delivered orders, all time</span>
              </div>
            </div>

            <div className={styles.statCard}>
              <div className={`${styles.statIcon} ${styles.orange}`}>
                <Package size={23} />
              </div>
              <div>
                <p>Products Sold</p>
                <h2>{topProductUnitsSold}</h2>
                <span>Top 5 products, delivered orders</span>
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
              {chartData.some((item) => item.revenue > 0) ? (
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
                      formatter={(value) => [
                        formatCurrency(value),
                        'Revenue',
                      ]}
                    />
                    <Bar
                      dataKey="revenue"
                      fill="#0866e8"
                      radius={[6, 6, 0, 0]}
                      maxBarSize={55}
                    />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className={styles.chartEmptyState}>
                  No delivered revenue in this period.
                </div>
              )}
            </div>
          </div>

          <div className={styles.bottomGrid}>
            <div className={styles.tableCard}>
              <div className={styles.sectionHeader}>
                <div>
                  <h2>Top Selling Products</h2>
                  <p>Top products by delivered units sold.</p>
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
                    {topProducts.length > 0 ? (
                      topProducts.map((product) => (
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
                      ))
                    ) : (
                      <tr>
                        <td colSpan="3">No product sales data available.</td>
                      </tr>
                    )}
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
                  <div className={styles.statusItem} key={status.key}>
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
        </>
      )}
    </div>
  )
}

export default AdminReports
