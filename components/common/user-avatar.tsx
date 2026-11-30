'use client'

import { getInitials, getContrastColor } from '@/lib/utils/avatar'
import { cn } from '@/lib/utils'

interface UserAvatarProps {
  name: string
  color: string
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

const sizes = {
  sm: 'w-7 h-7 text-xs',
  md: 'w-9 h-9 text-sm',
  lg: 'w-12 h-12 text-base',
}

export function UserAvatar({ name, color, size = 'md', className }: UserAvatarProps) {
  const textColor = getContrastColor(color)
  return (
    <div
      className={cn(
        'rounded-full flex items-center justify-center font-semibold flex-shrink-0',
        sizes[size],
        className
      )}
      style={{ backgroundColor: color, color: textColor }}
    >
      {getInitials(name)}
    </div>
  )
}
