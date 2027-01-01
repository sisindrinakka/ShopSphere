import api from './api'

export const getAdminReportData = async (months = 6) => {
  const [
    summaryResponse,
    monthlyRevenueResponse,
    topProductsResponse,
    orderStatisticsResponse,
  ] = await Promise.all([
    api.get('/admin/reports/sales-summary'),
    api.get('/admin/reports/monthly-revenue', { params: { months } }),
    api.get('/admin/reports/top-products'),
    api.get('/admin/reports/order-statistics'),
  ])

  return {
    salesSummary: summaryResponse.data.data,
    monthlyRevenue: monthlyRevenueResponse.data.data,
    topProducts: topProductsResponse.data.data,
    orderStatistics: orderStatisticsResponse.data.data,
  }
}
