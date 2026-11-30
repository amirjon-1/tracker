import { cn } from '@/lib/utils'
import type { ApplicationStatus } from '@/types/database'

const STATUS_CONFIG: Record<ApplicationStatus, { label: string; className: string }> = {
  wishlist:  { label: 'Wishlist',  className: 'status-wishlist' },
  applied:   { label: 'Applied',   className: 'status-applied' },
  oa:        { label: 'OA',        className: 'status-oa' },
  phone:     { label: 'Phone',     className: 'status-phone' },
  onsite:    { label: 'Onsite',    className: 'status-onsite' },
  offer:     { label: 'Offer',     className: 'status-offer' },
  rejected:  { label: 'Rejected',  className: 'status-rejected' },
  withdrawn: { label: 'Withdrawn', className: 'status-withdrawn' },
}

interface StatusPillProps {
  status: ApplicationStatus
  className?: string
}

export function StatusPill({ status, className }: StatusPillProps) {
  const config = STATUS_CONFIG[status]
  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
        config.className,
        className
      )}
    >
      {config.label}
    </span>
  )
}

export { STATUS_CONFIG }
