import Link from 'next/link'
import type { LucideIcon } from 'lucide-react'

interface EmptyStateProps {
  icon:         LucideIcon
  heading:      string
  subtext?:     string
  actionLabel?: string
  actionHref?:  string
}

export function EmptyState({ icon: Icon, heading, subtext, actionLabel, actionHref }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center px-4">
      <Icon size={48} strokeWidth={1.2} className="mb-4" style={{ color: '#8B8F8D' }} />
      <p className="text-[16px] font-semibold text-[#4B4F4D]">{heading}</p>
      {subtext && (
        <p className="text-[14px] text-[#8B8F8D] mt-1 max-w-xs">{subtext}</p>
      )}
      {actionLabel && actionHref && (
        <Link
          href={actionHref}
          className="hadiel-btn-primary mt-5 inline-flex items-center gap-2"
          style={{ padding: '10px 20px', fontSize: 14, borderRadius: 10 }}
        >
          {actionLabel}
        </Link>
      )}
    </div>
  )
}
