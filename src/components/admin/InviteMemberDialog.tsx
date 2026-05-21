'use client'

import { useState, useTransition } from 'react'
import { toast } from 'sonner'
import { UserPlus } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { inviteMember } from '@/app/actions/admin'

const TRIGGER =
  'w-full h-10 rounded-[10px] border border-[#DADADA] bg-white text-[14px] text-[#111111] ' +
  'focus:ring-0 focus:ring-offset-0 focus:border-[#00C16A] hover:border-[#8B8F8D] ' +
  'data-[placeholder]:text-[#8B8F8D]'

interface InviteMemberDialogProps {
  open:         boolean
  onOpenChange: (open: boolean) => void
}

export function InviteMemberDialog({ open, onOpenChange }: InviteMemberDialogProps) {
  const [fullName, setFullName]      = useState('')
  const [email, setEmail]            = useState('')
  const [role, setRole]              = useState<'member' | 'team_lead'>('member')
  const [isPending, startTransition] = useTransition()

  function reset() {
    setFullName('')
    setEmail('')
    setRole('member')
  }

  function handleClose(val: boolean) {
    if (!val) reset()
    onOpenChange(val)
  }

  function handleSubmit() {
    if (!fullName.trim() || !email.trim()) return
    startTransition(async () => {
      const result = await inviteMember(email.trim(), fullName.trim(), role)
      if ('error' in result) {
        toast.error(result.error)
      } else {
        toast.success(`Invite sent to ${email.trim()}`)
        handleClose(false)
      }
    })
  }

  const isValid = fullName.trim().length > 0 && email.trim().includes('@')

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent
        className="bg-white p-8"
        style={{ borderRadius: 16, maxWidth: 440 }}
      >
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-[18px] font-bold text-[#111111]">
            <UserPlus size={18} strokeWidth={2} className="text-[#00C16A]" />
            Invite Team Member
          </DialogTitle>
        </DialogHeader>

        <p className="mt-1 text-[13px] text-[#8B8F8D]">
          An invitation email will be sent. The account is created when they sign in.
        </p>

        <div className="mt-5 space-y-4">
          <div>
            <label className="block text-[13px] font-medium text-[#4B4F4D] mb-1.5">
              Full Name <span className="text-[#EF4444]">*</span>
            </label>
            <input
              type="text"
              className="hadiel-input"
              placeholder="e.g. Amina Yusuf"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-[13px] font-medium text-[#4B4F4D] mb-1.5">
              Email Address <span className="text-[#EF4444]">*</span>
            </label>
            <input
              type="email"
              className="hadiel-input"
              placeholder="e.g. amina@hadielhmo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-[13px] font-medium text-[#4B4F4D] mb-1.5">
              Initial Role
            </label>
            <Select value={role} onValueChange={(v) => setRole(v as 'member' | 'team_lead')}>
              <SelectTrigger className={TRIGGER}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="member">Member</SelectItem>
                <SelectItem value="team_lead">Team Lead</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="flex gap-2 mt-6">
          <button
            type="button"
            onClick={() => handleClose(false)}
            className="flex-1 px-4 py-2.5 text-[14px] font-semibold text-[#4B4F4D] bg-white border border-[#DADADA] rounded-[10px] hover:border-[#8B8F8D] transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={!isValid || isPending}
            className="hadiel-btn-primary flex-1 disabled:opacity-50"
            style={{ borderRadius: 10, padding: '10px 16px', fontSize: 14 }}
          >
            {isPending ? 'Sending…' : 'Send Invite'}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

// Convenience trigger button that owns its own open state
export function InviteButton() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="hadiel-btn-primary inline-flex items-center gap-2"
      >
        <UserPlus size={15} strokeWidth={2} />
        Invite Member
      </button>
      <InviteMemberDialog open={open} onOpenChange={setOpen} />
    </>
  )
}
