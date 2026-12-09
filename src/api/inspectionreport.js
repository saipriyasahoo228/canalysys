import api from '../api'

export const getInspectorDashboardData = async () => {
  try {
    const response = await api.get('/api/inspection/admin/inspectors/dashboard/')
    return response.data
  } catch (error) {
    throw error.response?.data || error.message
  }
}

export const getPDIReportByRequestId = async (requestId) => {
  try {
    const response = await api.get(`/api/inspection/reports/pdi-requests/${requestId}/`)
    return response.data
  } catch (error) {
    throw error.response?.data || error.message
  }
}

export const downloadPDIReportPDF = async (requestId, { refresh = false } = {}) => {
  const path = `/api/inspection/reports/pdi-requests/${requestId}/pdf/`
  const params = refresh ? { refresh: 1 } : { async: 1 }
  const deadline = Date.now() + 60_000
  let remaining = deadline - Date.now()

  while (remaining > 0) {
    const response = await api.get(path, {
      params,
      responseType: 'blob',
      timeout: remaining,
    })

    if (response.status === 200) return response.data
    if (response.status !== 202 || refresh) {
      throw new Error(`Unexpected PDF response (${response.status}).`)
    }

    const delay = Math.min(2_000, Math.max(0, deadline - Date.now()))
    await new Promise(resolve => setTimeout(resolve, delay))
    remaining = deadline - Date.now()
  }

  throw new Error('The PDF is still being generated. Please try again.')
}
