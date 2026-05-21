'use client'

import { useState, useTransition } from 'react'
import Link from 'next/link'
import { RefreshCw, Loader2, ExternalLink } from 'lucide-react'
import { toast } from 'sonner'
import { toZonedTime, format } from 'date-fns-tz'
import { format as dateFnsFormat, parseISO } from 'date-fns'
import { TaskStatusBadge } from './TaskStatusBadge'
import { TaskTypeBadge } from './TaskTypeBadge'
import { AddNoteDialog } from './AddNoteDialog'
import { EscalateDialog } from './EscalateDialog'
import { updateTaskStatus } from '@/app/actions/tasks'
import type { TaskWithAssignee } from '@/lib/types'

const WAT = 'Africa/Lagos'

function formatCreatedAt(isoString: string): string {
  const zonedDate = toZonedTime(new Date(isoString), WAT)
  return format(zonedDate, 'h:mm a', { timeZone: WAT })
}

interface TaskCardProps {
  task: TaskWithAssignee
}

export function TaskCard({ task }: TaskCardProps) {
  const [showAddNote, setShowAddNote]     = useState(false)
  const [showEscalate, setShowEscalate]   = useState(false)
  const [isStarting, startTransition]     = useTransition()

  const canStart    = task.status === 'pending'
  const canEscalate = task.status === 'pending' || task.status === 'in_progress'
  const isCompleted = task.status === 'completed' || task.status === 'escalated'

  function handleStart() {
    startTransition(async () => {
      const result = await updateTaskStatus(task.id, 'in_progress')
      if (result?.error) {
        toast.error(result.error)
      } else {
        toast.success('Task marked as In Progress')
      }
    })
  }

  return (
    <>
      <div
        className="bg-white"
        style={{
          borderRadius: 16,
          boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
          padding: '20px 24px',
        }}
      >
        {/* Top row: type badge + status badge */}
        <div className="flex items-center justify-between gap-2">
          <TaskTypeBadge type={task.type} />
          <TaskStatusBadge status={task.status} />
        </div>

        {/* Title */}
        <h3 className="mt-3 text-[16px] font-semibold text-[#111111] leading-snug">
          {task.title}
        </h3>

        {/* Meta */}
        <p className="mt-1.5 text-[13px] text-[#8B8F8D]">
          Assigned to: {task.assignee.full_name}
          <span className="mx-1.5 opacity-40">·</span>
          {formatCreatedAt(task.created_at)}
        </p>

        {/* Carried-over badge */}
        {task.carried_over && (
          <div className="mt-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium"
            style={{ background: '#F1F3F2', color: '#4B4F4D' }}
          >
            <RefreshCw size={11} strokeWidth={2} />
            Carried from{' '}
            {task.source?.date
              ? dateFnsFormat(parseISO(task.source.date), 'd MMM')
              : 'previous day'}
          </div>
        )}

        {/* Divider */}
        <div
          className="my-4"
          style={{ height: 1, background: '#F1F3F2' }}
        />

        {/* Action row */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Start */}
          {canStart && (
            <button
              onClick={handleStart}
              disabled={isStarting || isCompleted}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-semibold text-white rounded-[8px] transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
              style={{ background: isStarting ? '#35D68A' : '#00C16A' }}
            >
              {isStarting ? (
                <><Loader2 size={12} className="animate-spin" /> Starting…</>
              ) : (
                '▶ Start'
              )}
            </button>
          )}

          {/* Add Note */}
          <button
            onClick={() => setShowAddNote(true)}
            disabled={isCompleted}
            className="inline-flex items-center px-3 py-1.5 text-[12px] font-semibold text-[#4B4F4D] bg-white border border-[#DADADA] rounded-[8px] transition-colors hover:border-[#8B8F8D] hover:bg-[#F8FAF9] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            + Add Note
          </button>

          {/* Escalate */}
          {canEscalate && (
            <button
              onClick={() => setShowEscalate(true)}
              className="inline-flex items-center px-3 py-1.5 text-[12px] font-semibold rounded-[8px] border transition-colors hover:bg-[#FEF2F2]"
              style={{ borderColor: '#EF4444', color: '#EF4444' }}
            >
              ↑ Escalate
            </button>
          )}

          {/* Spacer + View link */}
          <Link
            href={`/tasks/${task.id}`}
            className="ml-auto inline-flex items-center gap-1 px-3 py-1.5 text-[12px] font-medium text-[#8B8F8D] hover:text-[#111111] transition-colors rounded-[8px] hover:bg-[#F1F3F2]"
          >
            View
            <ExternalLink size={11} strokeWidth={2} />
          </Link>
        </div>
      </div>

      {/* Dialogs — rendered outside the card to avoid stacking context issues */}
      <AddNoteDialog
        taskId={task.id}
        open={showAddNote}
        onOpenChange={setShowAddNote}
      />
      <EscalateDialog
        taskId={task.id}
        taskTitle={task.title}
        open={showEscalate}
        onOpenChange={setShowEscalate}
      />
    </>
  )
}
