export function fmtNumber(val, decimals = 2) {
  if (val === null || val === undefined) return '—'
  const n = Number(val)
  if (isNaN(n)) return String(val)
  return n.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })
}

export function fmtInt(val) {
  if (val === null || val === undefined) return '—'
  return Number(val).toLocaleString('en-US')
}

export function fmtPct(val, total) {
  if (!total) return '0%'
  return ((val / total) * 100).toFixed(1) + '%'
}

export function severityColor(severity) {
  return {
    info:    'badge-blue',
    success: 'badge-green',
    warning: 'badge-orange',
    error:   'badge-orange',
  }[severity] || 'badge-gray'
}

export function priorityColor(priority) {
  return { high: 'badge-orange', medium: 'badge-gold', low: 'badge-green' }[priority] || 'badge-gray'
}

export function fileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function truncate(str, n = 60) {
  return str?.length > n ? str.slice(0, n) + '…' : str
}
