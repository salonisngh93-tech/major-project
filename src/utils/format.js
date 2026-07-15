export function formatPrice(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(Number(value) || 0)
}

// SQLite stores UTC as "YYYY-MM-DD HH:MM:SS"; normalize and format for display.
export function formatDateTime(value) {
  try {
    const iso = typeof value === 'string' ? value.replace(' ', 'T') + 'Z' : value
    return new Date(iso).toLocaleString('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short'
    })
  } catch {
    return value
  }
}
