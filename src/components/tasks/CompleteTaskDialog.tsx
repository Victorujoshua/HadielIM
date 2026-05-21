'use client'

import { useState, useTransition } from 'react'
import { toast } from 'sonner'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog'
import { Loader2, CheckCircle2 } from 'lucide-react'
import { completeTask } from '@/app/actions/tasks'

interface CompleteTaskDialogProps {
  taskId: string
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function CompleteTaskDialog({
  taskId,
  open,
  onOpenChange,
}: CompleteTaskDialogProps) {
  const [note, setNote] = useState('')
  const [isPending, startTransition] = useTransition()

  const isValid = note.trim().length >= 10

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    startTransition(async () => {
      const result = await completeTask(taskId, note)
      if (result?.error) {
        toast.error(result.error)
      } else {
        toast.success('Task completed')
        setNote('')
        onOpenChange(false)
      }
    })
  }

  function handleOpenChange(val: boolean) {
    if (!isPending) {
      if (!val) setNote('')
      onOpenChange(val)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md" style={{ borderRadius: 16 }}>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-[18px] font-bold text-[#111111]">
            <CheckCircle2 size={20} className="text-[#00C16A]" strokeWidth={2} />
            Mark as Completed
          </DialogTitle>
          <p className="text-[13px] text-[#8B8F8D] mt-1 leading-snug">
            Provide a resolution note before closing this task.
          </p>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="space-y-1.5">
            <label className="block text-[13px] font-medium text-[#111111]">
              Resolution note <span className="text-[#EF4444]">*</span>
            </label>
            <textarea
              rows={4}
              required
              disabled={isPending}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Describe how this task was resolved…"
              className="hadiel-input resize-none"
            />
            <p className="text-[11px] text-[#8B8F8D]">
              {note.trim().length}/10 minimum characters
            </p>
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
              className="hadiel-btn-primary flex-1 flex items-center justify-center gap-2 py-2.5"
            >
              {isPending ? (
                <><Loader2 size={14} className="animate-spin" /> Completing…</>
              ) : (
                'Mark Complete'
              )}
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
