'use client'

import { useState, useTransition } from 'react'
import { toast } from 'sonner'
import { CheckCircle2 } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { resolveEscalation } from '@/app/actions/escalations'

interface ResolveEscalationDialogProps {
  escalationId: string
  taskTitle:    string
  reason:       string
  escalatedTo:  string
  open:         boolean
  onOpenChange: (open: boolean) => void
}

export function ResolveEscalationDialog({
  escalationId,
  taskTitle,
  reason,
  escalatedTo,
  open,
  onOpenChange,
}: ResolveEscalationDialogProps) {
  const [note, setNote]       = useState('')
  const [isPending, startTransition] = useTransition()

  function handleClose(val: boolean) {
    if (!val) setNote('')
    onOpenChange(val)
  }

  function handleSubmit() {
    if (!note.trim()) return
    startTransition(async () => {
      const result = await resolveEscalation(escalationId, note)
      if (result?.error) {
        toast.error(result.error)
      } else {
        toast.success('Escalation resolved')
        handleClose(false)
      }
    })
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent
        className="bg-white p-8"
        style={{ borderRadius: 16, maxWidth: 480 }}
      >
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-[18px] font-bold text-[#111111]">
            <CheckCircle2 size={20} className="text-[#00C16A]" strokeWidth={2} />
            Resolve Escalation
          </DialogTitle>
        </DialogHeader>

        {/* Read-only context */}
        <div
          className="mt-4 p-4 rounded-xl space-y-2"
          style={{ background: '#F8FAF9', border: '1px solid #F1F3F2' }}
        >
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wide text-[#8B8F8D]">Task</span>
            <p className="text-[13px] font-medium text-[#111111] mt-0.5">{taskTitle}</p>
          </div>
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wide text-[#8B8F8D]">Escalated To</span>
            <p className="text-[13px] text-[#4B4F4D] mt-0.5">{escalatedTo}</p>
          </div>
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wide text-[#8B8F8D]">Reason</span>
            <p className="text-[13px] text-[#4B4F4D] mt-0.5">{reason}</p>
          </div>
        </div>

        {/* Resolution note */}
        <div className="mt-5">
          <label className="block text-[13px] font-medium text-[#4B4F4D] mb-1.5">
            Resolution note <span className="text-[#EF4444]">*</span>
          </label>
          <textarea
            className="hadiel-input resize-none"
            rows={4}
            placeholder="Describe how this was resolved..."
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </div>

        {/* Buttons */}
        <div className="flex gap-2 mt-6">
          <button
            type="button"
            onClick={() => handleClose(false)}
            className="flex-1 px-4 py-2.5 text-[14px] font-semibold text-[#4B4F4D] bg-white border border-[#DADADA] rounded-[10px] hover:border-[#8B8F8D] hover:bg-[#F8FAF9] transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={!note.trim() || isPending}
            className="hadiel-btn-primary flex-1 disabled:opacity-50"
            style={{ borderRadius: 10, padding: '10px 16px', fontSize: 14 }}
          >
            {isPending ? 'Saving…' : 'Mark Resolved'}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
