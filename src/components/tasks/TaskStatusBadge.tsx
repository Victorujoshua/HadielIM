import type { Task } from '@/lib/types'

const STYLES: Record<
  Task['status'],
  { bg: string; text: string; label: string }
> = {
  pending:     { bg: '#FEF9C3', text: '#92400E', label: 'Pending'     },
  in_progress: { bg: '#DBEAFE', text: '#1D4ED8', label: 'In Progress' },
  completed:   { bg: '#DCFCE7', text: '#15803D', label: 'Completed'   },
  escalated:   { bg: '#FEE2E2', text: '#B91C1C', label: 'Escalated'   },
}

export function TaskStatusBadge({ status }: { status: Task['status'] }) {
  const s = STYLES[status] ?? STYLES.pending
  return (
    <span
      className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold leading-none whitespace-nowrap"
      style={{ background: s.bg, color: s.text }}
    >
      {s.label}
    </span>
  )
}
