import { format, formatDistanceToNow, startOfWeek, parseISO, isValid } from 'date-fns'

export function getWeekStart(date: Date = new Date()): string {
  const start = startOfWeek(date, { weekStartsOn: 1 })
  return format(start, 'yyyy-MM-dd')
}

export function formatRelative(dateStr: string): string {
  const date = parseISO(dateStr)
  if (!isValid(date)) return dateStr
  return formatDistanceToNow(date, { addSuffix: true })
}

export function formatDate(dateStr: string | null): string {
  if (!dateStr) return '—'
  const date = parseISO(dateStr)
  if (!isValid(date)) return dateStr
  return format(date, 'MMM d, yyyy')
}

export function daysSince(dateStr: string | null): number | null {
  if (!dateStr) return null
  const date = parseISO(dateStr)
  if (!isValid(date)) return null
  return Math.floor((Date.now() - date.getTime()) / 86400000)
}

export function computeStreak(dates: string[]): number {
  if (!dates.length) return 0
  const unique = [...new Set(dates.map(d => d.slice(0, 10)))].sort().reverse()
  let streak = 0
  const today = format(new Date(), 'yyyy-MM-dd')
  const yesterday = format(new Date(Date.now() - 86400000), 'yyyy-MM-dd')

  if (unique[0] !== today && unique[0] !== yesterday) return 0

  let prev = unique[0]
  for (const d of unique) {
    const diff = Math.round(
      (parseISO(prev).getTime() - parseISO(d).getTime()) / 86400000
    )
    if (diff <= 1) {
      streak++
      prev = d
    } else {
      break
    }
  }
  return streak
}
