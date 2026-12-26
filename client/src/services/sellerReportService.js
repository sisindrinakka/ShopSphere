import api from './api'

export const getSellerReports = async ({
  range = '30days',
  from,
  to,
} = {}) => {
  const params = { range }

  if (range === 'custom') {
    params.from = from
    params.to = to
  }

  const response = await api.get('/seller/reports', { params })
  return response.data
}
