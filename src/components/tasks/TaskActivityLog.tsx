'use client'

import { toZonedTime, format } from 'date-fns-tz'
import { TASK_STATUSES } from '@/lib/constants'
import type { TaskLogWithAuthor } from '@/lib/types'

const WAT = 'Africa/Lagos'

function formatTimestamp(iso: string): string {
  const d = toZonedTime(new Date(iso), WAT)
  return format(d, 'HH:mm · d MMM', { timeZone: WAT })
}

function statusLabel(value: string): string {
  return TASK_STATUSES.find((s) => s.value === value)?.label ?? value
}

function getEntryVariant(action: string | null | undefined) {
  if (action === 'completed')    return 'resolution'
  if (action === 'escalated')    return 'escalation'
  if (action === 'status_change') return 'status'
  return 'default'
}

const DOT_COLOR: Record<string, string> = {
  resolution: '#00C16A',
  escalation: '#EF4444',
  status:     '#3B82F6',
  default:    '#DADADA',
}

interface TaskActivityLogProps {
  logs: TaskLogWithAuthor[]
}

export function TaskActivityLog({ logs }: TaskActivityLogProps) {
  if (!logs.length) {
    return (
      <div
        className="bg-white"
        style={{ borderRadius: 16, boxShadow: '0 4px 12px rgba(0,0,0,0.08)', padding: 32 }}
      >
        <h2 className="text-[16px] font-semibold text-[#111111] mb-6">Activity</h2>
        <p className="text-[14px] text-[#8B8F8D]">No activity yet.</p>
      </div>
    )
  }

  return (
    <div
      className="bg-white"
      style={{ borderRadius: 16, boxShadow: '0 4px 12px rgba(0,0,0,0.08)', padding: 32 }}
    >
      <h2 className="text-[16px] font-semibold text-[#111111] mb-6">
        Activity
        <span className="ml-2 text-[12px] font-normal text-[#8B8F8D]">
          {logs.length} {logs.length === 1 ? 'entry' : 'entries'}
        </span>
      </h2>

      <div className="relative">
        {/* Vertical timeline line */}
        <div
          className="absolute top-2.5 bottom-2.5"
          style={{ left: 7, width: 1, background: '#F1F3F2' }}
        />

        <div className="space-y-5">
          {logs.map((log) => {
            const variant = getEntryVariant(log.action)
            const meta = log.metadata as { from?: string; to?: string } | null

            return (
              <div key={log.id} className="relative flex gap-4">
                {/* Timeline dot */}
                <div
                  className="relative z-10 w-3.5 h-3.5 rounded-full border-2 border-white shrink-0 mt-1"
                  style={{ background: DOT_COLOR[variant] }}
                />

                {/* Entry content */}
                <div className="flex-1 min-w-0 pb-1">
                  {/* Header row */}
                  <div className="flex items-baseline gap-2 flex-wrap mb-1">
                    <span
                      className="text-[14px] font-semibold text-[#111111]"
                    >
                      {log.author?.full_name ?? 'System'}
                    </span>
                    <span
                      className="text-[13px] text-[#8B8F8D]"
                      style={{ fontFamily: 'var(--font-jetbrains-mono)' }}
                    >
                      {formatTimestamp(log.created_at)}
                    </span>
                  </div>

                  {/* Note body */}
                  {variant === 'status' ? (
                    <p className="text-[13px] italic text-[#8B8F8D]">
                      Status:{' '}
                      <span className="font-medium">
                        {meta?.from ? statusLabel(meta.from) : '—'}
                      </span>
                      {' '}→{' '}
                      <span className="font-medium">
                        {meta?.to ? statusLabel(meta.to) : '—'}
                      </span>
                    </p>
                  ) : variant === 'resolution' ? (
                    <div
                      className="mt-1 px-3 py-2.5 rounded-r-lg text-[14px] text-[#4B4F4D]"
                      style={{
                        borderLeft: '3px solid #00C16A',
                        background: 'rgba(0,193,106,0.05)',
                      }}
                    >
                      <span
                        className="block text-[11px] font-semibold text-[#00C16A] uppercase tracking-wide mb-1"
                      >
                        Resolution
                      </span>
                      {log.note}
                    </div>
                  ) : variant === 'escalation' ? (
                    <div
                      className="mt-1 px-3 py-2.5 rounded-r-lg text-[14px] text-[#4B4F4D]"
                      style={{
                        borderLeft: '3px solid #EF4444',
                        background: 'rgba(239,68,68,0.05)',
                      }}
                    >
                      <span
                        className="block text-[11px] font-semibold text-[#EF4444] uppercase tracking-wide mb-1"
                      >
                        Escalation
                      </span>
                      {log.note}
                    </div>
                  ) : (
                    <p className="text-[14px] text-[#4B4F4D] leading-relaxed">
                      {log.note}
                    </p>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
