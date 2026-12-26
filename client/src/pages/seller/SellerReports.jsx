import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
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

import { getSellerReports } from '../../services/sellerReportService'
import styles from './SellerReports.module.css'

const getApiErrorMessage = (error, fallback) =>
  error?.response?.data?.message || fallback

function SellerReports() {
  const [range, setRange] = useState('30days')
  const [customFrom, setCustomFrom] = useState('')
  const [customTo, setCustomTo] = useState('')
  const [chartView, setChartView] = useState('daily')

  const reportParams =
    range === 'custom'
      ? { range, from: customFrom, to: customTo }
      : { range }

  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['seller-reports', reportParams],
    queryFn: () => getSellerReports(reportParams),
    enabled:
      range !== 'custom' ||
      (Boolean(customFrom) && Boolean(customTo)),
  })

  const report = data?.data
  const summary = report?.summary
  const dailySales = report?.dailySales || []
  const monthlySales = report?.monthlySales || []
  const topProducts = report?.topProducts || []
  const chartData =
    chartView === 'monthly' ? monthlySales : dailySales

  const handleDownload = () => {
    if (!topProducts.length) return

    const csvContent = [
      ['Product', 'Units Sold', 'Revenue'],
      ...topProducts.map((product) => [
        product.productName,
        product.quantitySold,
        product.revenue,
      ]),
    ]
      .map((row) => row.join(','))
      .join('\n')

    const blob = new Blob([csvContent], {
      type: 'text/csv;charset=utf-8;',
    })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'shopsphere-seller-report.csv'
    link.click()
    URL.revokeObjectURL(url)
  }

  const customRangeIncomplete =
    range === 'custom' && (!customFrom || !customTo)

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
          disabled={!topProducts.length}
        >
          <Download size={18} />
          Download Report
        </button>
      </div>

      <div className={styles.sectionHeader}>
        <div>
          <h2>Report Period</h2>
        </div>
        <div className={styles.filterControls}>
          <select
            value={range}
            onChange={(event) => setRange(event.target.value)}
          >
            <option value="today">Today</option>
            <option value="7days">Last 7 Days</option>
            <option value="30days">Last 30 Days</option>
            <option value="month">This Month</option>
            <option value="custom">Custom Range</option>
          </select>

          {range === 'custom' && (
            <>
              <input
                type="date"
                value={customFrom}
                onChange={(event) => setCustomFrom(event.target.value)}
                aria-label="Custom report start date"
              />
              <input
                type="date"
                value={customTo}
                onChange={(event) => setCustomTo(event.target.value)}
                aria-label="Custom report end date"
              />
            </>
          )}
        </div>
      </div>

      {customRangeIncomplete ? (
        <div className={styles.reportState}>
          Select both start and end dates to load this report.
        </div>
      ) : isLoading ? (
        <div className={styles.reportState} aria-live="polite">
          Loading seller reports...
        </div>
      ) : isError ? (
        <div className={styles.reportState} role="alert">
          <p>
            {getApiErrorMessage(error, 'Unable to load seller reports.')}
          </p>
          <button type="button" onClick={() => refetch()}>
            Try Again
          </button>
        </div>
      ) : !summary ? (
        <div className={styles.reportState}>
          No report data is available.
        </div>
      ) : (
        <>
          <div className={styles.statsGrid}>
            <div className={styles.statCard}>
              <div className={styles.statIcon}>
                <IndianRupee size={22} />
              </div>
              <div>
                <p>Total Revenue</p>
                <h2>
                  ₹{Number(summary.totalRevenue).toLocaleString('en-IN')}
                </h2>
                <span className={styles.positive}>
                  <TrendingUp size={14} /> Delivered orders only
                </span>
              </div>
            </div>

            <div className={styles.statCard}>
              <div className={`${styles.statIcon} ${styles.ordersIcon}`}>
                <ShoppingBag size={22} />
              </div>
              <div>
                <p>Total Orders</p>
                <h2>{summary.totalOrders}</h2>
                <span className={styles.neutral}>Within selected range</span>
              </div>
            </div>

            <div className={styles.statCard}>
              <div className={`${styles.statIcon} ${styles.productsIcon}`}>
                <Package size={22} />
              </div>
              <div>
                <p>Total Products</p>
                <h2>{summary.totalProducts}</h2>
                <span className={styles.neutral}>Active + inactive inventory</span>
              </div>
            </div>

            <div className={styles.statCard}>
              <div className={`${styles.statIcon} ${styles.averageIcon}`}>
                <IndianRupee size={22} />
              </div>
              <div>
                <p>Products Sold</p>
                <h2>{summary.productsSold}</h2>
                <span className={styles.neutral}>Delivered orders only</span>
              </div>
            </div>
          </div>

          <div className={styles.chartSection}>
            <div className={styles.sectionHeader}>
              <div>
                <h2>Sales Overview</h2>
                <p>
                  {chartView === 'monthly'
                    ? 'Monthly revenue for the selected range'
                    : 'Daily revenue for the selected range'}
                </p>
              </div>
              <div className={styles.filterControls}>
                <select
                  value={chartView}
                  onChange={(event) => setChartView(event.target.value)}
                  aria-label="Sales chart view"
                >
                  <option value="daily">Daily</option>
                  <option value="monthly">Monthly</option>
                </select>
              </div>
            </div>

            {chartData.length === 0 ? (
              <div className={styles.reportState}>
                No sales data for this date range.
              </div>
            ) : (
              <div className={styles.chart}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis
                      dataKey={chartView === 'monthly' ? 'month' : 'date'}
                    />
                    <YAxis />
                    <Tooltip
                      formatter={(value) => [
                        `₹${Number(value).toLocaleString('en-IN')}`,
                        'Revenue',
                      ]}
                    />
                    <Bar
                      dataKey="revenue"
                      fill="#0866e8"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          <div className={styles.productsSection}>
            <div className={styles.sectionHeader}>
              <div>
                <h2>Top Selling Products</h2>
                <p>Delivered products with the highest quantities sold.</p>
              </div>
            </div>

            {topProducts.length === 0 ? (
              <div className={styles.reportState}>
                No product sales for this date range.
              </div>
            ) : (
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
                      <tr key={product.productId || index}>
                        <td>
                          <span className={styles.rank}>#{index + 1}</span>
                          {product.productName}
                        </td>
                        <td>{product.quantitySold}</td>
                        <td className={styles.revenue}>
                          ₹{Number(product.revenue).toLocaleString('en-IN')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}

export default SellerReports
