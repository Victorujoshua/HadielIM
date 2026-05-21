'use client'

import { useState, useTransition } from 'react'
import { toast } from 'sonner'
import { Users } from 'lucide-react'
import { format as dateFnsFormat, parseISO } from 'date-fns'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { EmptyState } from '@/components/ui/EmptyState'
import { EditRoleDialog } from './EditRoleDialog'
import { toggleMemberStatus } from '@/app/actions/admin'
import type { Profile } from '@/lib/types'

interface MemberTableProps {
  members:       Profile[]
  currentUserId: string
}

const ROLE_BADGE: Record<Profile['role'], { bg: string; text: string; label: string }> = {
  admin:     { bg: '#111111', text: '#ffffff', label: 'Admin'     },
  team_lead: { bg: '#00C16A', text: '#ffffff', label: 'Team Lead' },
  member:    { bg: '#DBEAFE', text: '#1D4ED8', label: 'Member'    },
}

const TH = 'px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-[#8B8F8D] whitespace-nowrap'
const TD = 'px-5 py-4 text-[14px] text-[#4B4F4D] align-middle'

function getInitials(name: string) {
  return name.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase()
}

function StatusToggle({
  member,
  isSelf,
}: {
  member: Profile
  isSelf: boolean
}) {
  const [isPending, startTransition] = useTransition()

  function handle() {
    startTransition(async () => {
      const result = await toggleMemberStatus(member.id, !member.is_active)
      if (result?.error) {
        toast.error(result.error)
      } else {
        toast.success(member.is_active ? 'Member deactivated' : 'Member activated')
      }
    })
  }

  if (isSelf) {
    return (
      <TooltipProvider delayDuration={200}>
        <Tooltip>
          <TooltipTrigger asChild>
            <span>
              <button
                disabled
                className="px-3 py-1.5 text-[12px] font-medium rounded-[8px] border opacity-40 cursor-not-allowed"
                style={{ borderColor: '#DADADA', color: '#8B8F8D' }}
              >
                Deactivate
              </button>
            </span>
          </TooltipTrigger>
          <TooltipContent side="top" className="text-[12px]">
            Cannot deactivate your own account
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    )
  }

  return (
    <button
      onClick={handle}
      disabled={isPending}
      className="px-3 py-1.5 text-[12px] font-medium rounded-[8px] border transition-colors disabled:opacity-50"
      style={
        member.is_active
          ? { borderColor: '#EF4444', color: '#EF4444' }
          : { borderColor: '#00C16A', color: '#00C16A' }
      }
    >
      {isPending ? '…' : member.is_active ? 'Deactivate' : 'Activate'}
    </button>
  )
}

export function MemberTable({ members, currentUserId }: MemberTableProps) {
  const [editingMember, setEditingMember] = useState<Profile | null>(null)

  if (members.length === 0) {
    return <EmptyState icon={Users} heading="No team members yet." subtext="Invite someone to get started." />
  }

  return (
    <>
      <div
        className="bg-white overflow-hidden"
        style={{ borderRadius: 16, boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}
      >
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr style={{ background: '#F8FAF9' }}>
                <th className={TH}>Member</th>
                <th className={TH}>Email</th>
                <th className={TH}>Role</th>
                <th className={TH}>Status</th>
                <th className={TH}>Joined</th>
                <th className={TH}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {members.map((member) => {
                const badge    = ROLE_BADGE[member.role]
                const isSelf   = member.id === currentUserId

                return (
                  <tr
                    key={member.id}
                    className="border-t border-[#F1F3F2] hover:bg-[#FAFAFA] transition-colors"
                  >
                    {/* Avatar + Name */}
                    <td className={`${TD} font-medium`}>
                      <div className="flex items-center gap-3">
                        <div
                          className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-[11px] font-bold text-white"
                          style={{ background: '#00C16A' }}
                        >
                          {getInitials(member.full_name)}
                        </div>
                        <span className="text-[#111111] font-medium">
                          {member.full_name}
                          {isSelf && (
                            <span className="ml-1.5 text-[11px] font-normal text-[#8B8F8D]">(you)</span>
                          )}
                        </span>
                      </div>
                    </td>

                    {/* Email */}
                    <td className={`${TD} text-[#8B8F8D]`}>{member.email}</td>

                    {/* Role badge */}
                    <td className={TD}>
                      <span
                        className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold"
                        style={{ background: badge.bg, color: badge.text }}
                      >
                        {badge.label}
                      </span>
                    </td>

                    {/* Status badge */}
                    <td className={TD}>
                      <span
                        className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold"
                        style={
                          member.is_active
                            ? { background: '#DCFCE7', color: '#15803D' }
                            : { background: '#FEE2E2', color: '#B91C1C' }
                        }
                      >
                        {member.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>

                    {/* Joined date */}
                    <td className={`${TD} text-[#8B8F8D] whitespace-nowrap`}>
                      {dateFnsFormat(parseISO(member.created_at), 'd MMM yyyy')}
                    </td>

                    {/* Actions */}
                    <td className={TD}>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setEditingMember(member)}
                          className="px-3 py-1.5 text-[12px] font-medium rounded-[8px] border border-[#DADADA] text-[#4B4F4D] hover:border-[#8B8F8D] hover:bg-[#F8FAF9] transition-colors"
                        >
                          Edit Role
                        </button>
                        <StatusToggle member={member} isSelf={isSelf} />
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Single dialog instance, reused for any row */}
      {editingMember && (
        <EditRoleDialog
          member={editingMember}
          open={!!editingMember}
          onOpenChange={(open) => { if (!open) setEditingMember(null) }}
        />
      )}
    </>
  )
}
