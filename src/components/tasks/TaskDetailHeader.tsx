'use client'

import { useState, useTransition } from 'react'
import { toast } from 'sonner'
import { RefreshCw, Loader2, User, Calendar, AlertTriangle } from 'lucide-react'
import { format as dateFnsFormat, parseISO } from 'date-fns'
import { TaskTypeBadge } from './TaskTypeBadge'
import { TaskStatusBadge } from './TaskStatusBadge'
import { AddNoteDialog } from './AddNoteDialog'
import { EscalateDialog } from './EscalateDialog'
import { CompleteTaskDialog } from './CompleteTaskDialog'
import { updateTaskStatus } from '@/app/actions/tasks'
import type { TaskDetail, Escalation } from '@/lib/types'

interface TaskDetailHeaderProps {
  task: TaskDetail
  escalation: Escalation | null
}

export function TaskDetailHeader({ task, escalation }: TaskDetailHeaderProps) {
  const [showAddNote, setShowAddNote]       = useState(false)
  const [showEscalate, setShowEscalate]     = useState(false)
  const [showComplete, setShowComplete]     = useState(false)
  const [isStarting, startTransition]       = useTransition()

  const isPending    = task.status === 'pending'
  const isInProgress = task.status === 'in_progress'
  const isCompleted  = task.status === 'completed'
  const isEscalated  = task.status === 'escalated'

  function handleStart() {
    startTransition(async () => {
      const result = await updateTaskStatus(task.id, 'in_progress')
      if (result?.error) toast.error(result.error)
      else toast.success('Task marked as In Progress')
    })
  }

  return (
    <>
      <div
        className="bg-white"
        style={{ borderRadius: 16, boxShadow: '0 4px 12px rgba(0,0,0,0.08)', padding: 32 }}
      >
        {/* Badges */}
        <div className="flex items-center gap-2 flex-wrap">
          <TaskTypeBadge type={task.type} />
          <TaskStatusBadge status={task.status} />
        </div>

        {/* Title */}
        <h1 className="mt-4 text-[24px] font-bold text-[#111111] leading-snug">
          {task.title}
        </h1>

        {/* Meta */}
        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5">
          <span className="flex items-center gap-1.5 text-[13px] text-[#8B8F8D]">
            <User size={13} strokeWidth={1.5} />
            Assigned to{' '}
            <span className="font-medium text-[#4B4F4D]">{task.assignee.full_name}</span>
          </span>
          <span className="flex items-center gap-1.5 text-[13px] text-[#8B8F8D]">
            <User size={13} strokeWidth={1.5} />
            Created by{' '}
            <span className="font-medium text-[#4B4F4D]">{task.creator.full_name}</span>
          </span>
          <span className="flex items-center gap-1.5 text-[13px] text-[#8B8F8D]">
            <Calendar size={13} strokeWidth={1.5} />
            {dateFnsFormat(parseISO(task.date), 'd MMMM yyyy')}
          </span>
        </div>

        {/* Carried-over badge */}
        {task.carried_over && (
          <div
            className="mt-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium"
            style={{ background: '#F1F3F2', color: '#4B4F4D' }}
          >
            <RefreshCw size={11} strokeWidth={2} />
            Carried from{' '}
            {task.source?.date
              ? dateFnsFormat(parseISO(task.source.date), 'd MMM')
              : 'previous day'}
          </div>
        )}

        {/* Escalation info block */}
        {isEscalated && escalation && (
          <div
            className="mt-4 px-4 py-3 rounded-xl flex items-start gap-3"
            style={{
              borderLeft: '3px solid #EF4444',
              background: 'rgba(239,68,68,0.05)',
            }}
          >
            <AlertTriangle size={16} className="text-[#EF4444] shrink-0 mt-0.5" strokeWidth={2} />
            <div>
              <p className="text-[12px] font-semibold text-[#EF4444] uppercase tracking-wide mb-0.5">
                Escalated
              </p>
              <p className="text-[13px] text-[#4B4F4D]">
                <span className="font-medium">To:</span> {escalation.escalated_to}
              </p>
              <p className="text-[13px] text-[#4B4F4D] mt-0.5">
                <span className="font-medium">Reason:</span> {escalation.reason}
              </p>
            </div>
          </div>
        )}

        {/* Description */}
        {task.description && (
          <p className="mt-4 text-[14px] text-[#4B4F4D] leading-relaxed">
            {task.description}
          </p>
        )}

        {/* Resolution note (completed tasks) */}
        {isCompleted && task.resolution_note && (
          <div
            className="mt-4 px-4 py-3 rounded-r-lg text-[14px] text-[#4B4F4D]"
            style={{
              borderLeft: '3px solid #00C16A',
              background: 'rgba(0,193,106,0.05)',
            }}
          >
            <span className="block text-[11px] font-semibold text-[#00C16A] uppercase tracking-wide mb-1">
              Resolution
            </span>
            {task.resolution_note}
          </div>
        )}

        {/* Divider */}
        <div className="my-5" style={{ height: 1, background: '#F1F3F2' }} />

        {/* Action buttons */}
        <div className="flex items-center gap-2 flex-wrap">
          {isPending && (
            <button
              onClick={handleStart}
              disabled={isStarting}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white rounded-[10px] transition-colors disabled:opacity-60"
              style={{ background: '#00C16A' }}
            >
              {isStarting ? (
                <><Loader2 size={14} className="animate-spin" /> Starting…</>
              ) : '▶ Start Task'}
            </button>
          )}

          {isInProgress && (
            <button
              onClick={() => setShowComplete(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white rounded-[10px] transition-colors hover:opacity-90"
              style={{ background: '#00C16A' }}
            >
              ✓ Mark Complete
            </button>
          )}

          {!isCompleted && (
            <button
              onClick={() => setShowAddNote(true)}
              className="inline-flex items-center px-4 py-2 text-sm font-semibold text-[#4B4F4D] bg-white border border-[#DADADA] rounded-[10px] hover:border-[#8B8F8D] hover:bg-[#F8FAF9] transition-colors"
            >
              + Add Note
            </button>
          )}

          {(isPending || isInProgress) && (
            <button
              onClick={() => setShowEscalate(true)}
              className="inline-flex items-center px-4 py-2 text-sm font-semibold rounded-[10px] border transition-colors hover:bg-[#FEF2F2]"
              style={{ borderColor: '#EF4444', color: '#EF4444' }}
            >
              ↑ Escalate
            </button>
          )}
        </div>
      </div>

      {/* Dialogs */}
      <AddNoteDialog
        taskId={task.id}
        open={showAddNote}
        onOpenChange={setShowAddNote}
      />
      <CompleteTaskDialog
        taskId={task.id}
        open={showComplete}
        onOpenChange={setShowComplete}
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
