import axios from 'axios'

const BASE = import.meta.env.VITE_API_URL || ''

const api = axios.create({
  baseURL: `${BASE}/api`,
  timeout: 60_000,
})

// ── Upload ──────────────────────────────────────────────────────────────────
export async function uploadFile(file, onProgress) {
  const form = new FormData()
  form.append('file', file)
  const { data } = await api.post('/upload/', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: e => onProgress && onProgress(Math.round((e.loaded * 100) / e.total)),
  })
  return data
}

// ── Analysis ────────────────────────────────────────────────────────────────
export async function analyzeFile(fileId) {
  const { data } = await api.get(`/analyze/${fileId}`)
  return data
}

export async function getCharts(fileId) {
  const { data } = await api.get(`/analyze/${fileId}/charts`)
  return data
}

// ── Insights / Narrative ────────────────────────────────────────────────────
export async function getInsights(fileId) {
  const { data } = await api.get(`/insights/${fileId}`)
  return data
}

// ── Export ──────────────────────────────────────────────────────────────────
export async function exportReport(fileId, format = 'json') {
  const { data, headers } = await api.post(
    '/export/',
    { file_id: fileId, format },
    { responseType: 'blob' }
  )
  const contentType = headers['content-type'] || 'application/octet-stream'
  const ext = format === 'csv' ? 'csv' : 'json'
  const url = URL.createObjectURL(new Blob([data], { type: contentType }))
  const a = document.createElement('a')
  a.href = url
  a.download = `insightra_report.${ext}`
  a.click()
  URL.revokeObjectURL(url)
}

// ── Health ──────────────────────────────────────────────────────────────────
export async function checkHealth() {
  const { data } = await api.get('/health')
  return data
}
