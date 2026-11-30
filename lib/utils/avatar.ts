export const AVATAR_COLORS = [
  '#FF385C', '#00A699', '#FC642D', '#7B61FF',
  '#0070F3', '#F5A623', '#E91E8C', '#00BCD4',
]

export function getInitials(name: string): string {
  return name
    .split(' ')
    .slice(0, 2)
    .map(part => part[0])
    .join('')
    .toUpperCase()
}

export function getContrastColor(hex: string): string {
  const r = parseInt(hex.slice(1, 3), 16)
  const g = parseInt(hex.slice(3, 5), 16)
  const b = parseInt(hex.slice(5, 7), 16)
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255
  return luminance > 0.5 ? '#222222' : '#ffffff'
}
