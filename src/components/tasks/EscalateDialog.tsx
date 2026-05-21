'use client'

import { useState, useTransition } from 'react'
import { toast } from 'sonner'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog'
import { Loader2 } from 'lucide-react'
import { escalateTask } from '@/app/actions/tasks'

interface EscalateDialogProps {
  taskId: string
  taskTitle: string
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function EscalateDialog({
  taskId,
  taskTitle,
  open,
  onOpenChange,
}: EscalateDialogProps) {
  const [escalatedTo, setEscalatedTo] = useState('')
  const [reason, setReason] = useState('')
  const [isPending, startTransition] = useTransition()

  const isValid = escalatedTo.trim().length > 0 && reason.trim().length > 0

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    startTransition(async () => {
      const result = await escalateTask(taskId, escalatedTo, reason)
      if (result?.error) {
        toast.error(result.error)
      } else {
        toast.success('Task escalated — team lead notified')
        setEscalatedTo('')
        setReason('')
        onOpenChange(false)
      }
    })
  }

  function handleOpenChange(val: boolean) {
    if (!isPending) {
      if (!val) { setEscalatedTo(''); setReason('') }
      onOpenChange(val)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        className="sm:max-w-md"
        style={{ borderRadius: 16 }}
      >
        <DialogHeader>
          <DialogTitle className="text-[18px] font-bold text-[#111111]">
            Escalate Task
          </DialogTitle>
          <p className="text-[13px] text-[#8B8F8D] mt-1 leading-snug">
            {taskTitle}
          </p>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="space-y-1.5">
            <label className="block text-[13px] font-medium text-[#111111]">
              Escalate to <span className="text-[#EF4444]">*</span>
            </label>
            <input
              type="text"
              required
              disabled={isPending}
              value={escalatedTo}
              onChange={(e) => setEscalatedTo(e.target.value)}
              placeholder="e.g. IT Department, John Okafor, Management"
              className="hadiel-input"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-[13px] font-medium text-[#111111]">
              Reason for escalation <span className="text-[#EF4444]">*</span>
            </label>
            <textarea
              rows={3}
              required
              disabled={isPending}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Describe why this task needs to be escalated…"
              className="hadiel-input resize-none"
            />
          </div>

          <DialogFooter className="gap-2 flex-row">
            <button
              type="button"
              disabled={isPending}
              onClick={() => handleOpenChange(false)}
              className="flex-1 py-2.5 text-sm font-semibold text-[#4B4F4D] bg-white border border-[#DADADA] rounded-[10px] hover:bg-[#F8FAF9] transition-colors disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending || !isValid}
              className="flex-1 py-2.5 text-sm font-semibold text-white rounded-[10px] transition-colors disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              style={{ background: isPending || !isValid ? '#EF444499' : '#EF4444' }}
            >
              {isPending ? (
                <><Loader2 size={14} className="animate-spin" /> Escalating…</>
              ) : (
                'Escalate'
              )}
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
