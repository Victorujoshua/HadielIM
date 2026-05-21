'use client'

import { useState, useTransition } from 'react'
import { toast } from 'sonner'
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
import { updateMemberRole } from '@/app/actions/admin'
import type { Profile } from '@/lib/types'

interface EditRoleDialogProps {
  member:       Pick<Profile, 'id' | 'full_name' | 'role'>
  open:         boolean
  onOpenChange: (open: boolean) => void
}

const ROLES: { value: Profile['role']; label: string }[] = [
  { value: 'member',    label: 'Member'    },
  { value: 'team_lead', label: 'Team Lead' },
  { value: 'admin',     label: 'Admin'     },
]

const TRIGGER =
  'w-full h-10 rounded-[10px] border border-[#DADADA] bg-white text-[14px] text-[#111111] ' +
  'focus:ring-0 focus:ring-offset-0 focus:border-[#00C16A] hover:border-[#8B8F8D] ' +
  'data-[placeholder]:text-[#8B8F8D]'

export function EditRoleDialog({ member, open, onOpenChange }: EditRoleDialogProps) {
  const [role, setRole]              = useState<Profile['role']>(member.role)
  const [isPending, startTransition] = useTransition()

  function handleClose(val: boolean) {
    if (!val) setRole(member.role)
    onOpenChange(val)
  }

  function handleSave() {
    if (role === member.role) { handleClose(false); return }
    startTransition(async () => {
      const result = await updateMemberRole(member.id, role)
      if (result?.error) {
        toast.error(result.error)
      } else {
        toast.success(`Role updated to ${ROLES.find((r) => r.value === role)?.label}`)
        handleClose(false)
      }
    })
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent
        className="bg-white p-8"
        style={{ borderRadius: 16, maxWidth: 400 }}
      >
        <DialogHeader>
          <DialogTitle className="text-[18px] font-bold text-[#111111]">
            Edit Role
          </DialogTitle>
        </DialogHeader>

        <p className="mt-1 text-[13px] text-[#8B8F8D]">
          Updating role for <span className="font-medium text-[#4B4F4D]">{member.full_name}</span>
        </p>

        <div className="mt-5">
          <label className="block text-[13px] font-medium text-[#4B4F4D] mb-1.5">
            Role
          </label>
          <Select value={role} onValueChange={(v) => setRole(v as Profile['role'])}>
            <SelectTrigger className={TRIGGER}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {ROLES.map((r) => (
                <SelectItem key={r.value} value={r.value}>
                  {r.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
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
            onClick={handleSave}
            disabled={isPending}
            className="hadiel-btn-primary flex-1 disabled:opacity-50"
            style={{ borderRadius: 10, padding: '10px 16px', fontSize: 14 }}
          >
            {isPending ? 'Saving…' : 'Save Role'}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
