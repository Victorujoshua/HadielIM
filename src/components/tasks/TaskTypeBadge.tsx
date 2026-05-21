import { TASK_TYPES } from '@/lib/constants'
import type { Task } from '@/lib/types'

export function TaskTypeBadge({ type }: { type: Task['type'] }) {
  const config = TASK_TYPES.find((t) => t.value === type)
  if (!config) return null
  return (
    <span
      className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold leading-none whitespace-nowrap"
      style={{ background: config.color, color: config.textColor }}
    >
      {config.label}
    </span>
  )
}
