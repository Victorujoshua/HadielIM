'use client'

import { useState } from 'react'
import { ShieldCheck } from 'lucide-react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { TaskTypeBadge } from '@/components/tasks/TaskTypeBadge'
import { EmptyState } from '@/components/ui/EmptyState'
import { ResolveEscalationDialog } from './ResolveEscalationDialog'
import type { EscalationWithDetails, Profile } from '@/lib/types'

interface EscalationsTableProps {
  active:   EscalationWithDetails[]
  resolved: EscalationWithDetails[]
  userRole: Profile['role']
}

function timeAgo(createdAt: string): string {
  const diff    = Date.now() - new Date(createdAt).getTime()
  const minutes = Math.floor(diff / 60000)
  const hours   = Math.floor(minutes / 60)
  const days    = Math.floor(hours / 24)

  if (days > 0)   return `${days}d ${hours % 24}h ago`
  if (hours > 0) {
    const m = minutes % 60
    return m > 0 ? `${hours}h ${m}m ago` : `${hours}h ago`
  }
  if (minutes > 0) return `${minutes}m ago`
  return 'just now'
}

const TH = 'px-4 py-3 text-left text-[12px] font-semibold uppercase tracking-wide text-[#8B8F8D] whitespace-nowrap'
const TD = 'px-4 py-3.5 text-[13px] text-[#4B4F4D] align-top'

function EscalationRows({
  rows,
  userRole,
  canResolve,
}: {
  rows: EscalationWithDetails[]
  userRole: Profile['role']
  canResolve: boolean
}) {
  const [resolvingEsc, setResolvingEsc] = useState<EscalationWithDetails | null>(null)

  if (rows.length === 0) {
    return (
      <tr>
        <td colSpan={8} className="px-4 py-12 text-center text-[14px] text-[#8B8F8D]">
          No escalations found.
        </td>
      </tr>
    )
  }

  return (
    <>
      {rows.map((esc) => (
        <tr
          key={esc.id}
          className="border-t border-[#F1F3F2] hover:bg-[#FAFAFA] transition-colors"
        >
          {/* Task title */}
          <td className={`${TD} font-medium text-[#111111] max-w-[180px]`}>
            <span className="line-clamp-2 leading-snug">
              {esc.task?.title ?? '—'}
            </span>
          </td>

          {/* Type badge */}
          <td className={TD}>
            {esc.task ? <TaskTypeBadge type={esc.task.type} /> : '—'}
          </td>

          {/* Reason */}
          <td className={`${TD} max-w-[200px]`}>
            <span className="line-clamp-2 leading-snug">{esc.reason}</span>
          </td>

          {/* Escalated to */}
          <td className={`${TD} whitespace-nowrap`}>{esc.escalated_to}</td>

          {/* Raised by */}
          <td className={`${TD} whitespace-nowrap`}>
            {esc.creator?.full_name ?? '—'}
          </td>

          {/* Time elapsed */}
          <td
            className={`${TD} whitespace-nowrap`}
            style={{ fontFamily: 'var(--font-jetbrains-mono)', fontSize: 12, color: '#8B8F8D' }}
          >
            {timeAgo(esc.created_at)}
          </td>

          {/* Status badge */}
          <td className={TD}>
            {esc.resolved ? (
              <span
                className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold"
                style={{ background: '#DCFCE7', color: '#15803D' }}
              >
                Resolved
              </span>
            ) : (
              <span
                className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold"
                style={{ background: '#FEE2E2', color: '#B91C1C' }}
              >
                Escalated
              </span>
            )}
          </td>

          {/* Action */}
          <td className={TD}>
            {canResolve && !esc.resolved && (
              <button
                onClick={() => setResolvingEsc(esc)}
                className="px-3 py-1.5 text-[12px] font-semibold rounded-[8px] border transition-colors hover:bg-[#F0FDF4]"
                style={{ borderColor: '#00C16A', color: '#00C16A' }}
              >
                Resolve
              </button>
            )}
          </td>
        </tr>
      ))}

      {/* Resolve dialog — rendered once outside the rows */}
      {resolvingEsc && (
        <ResolveEscalationDialog
          escalationId={resolvingEsc.id}
          taskTitle={resolvingEsc.task?.title ?? 'Unknown task'}
          reason={resolvingEsc.reason}
          escalatedTo={resolvingEsc.escalated_to}
          open={!!resolvingEsc}
          onOpenChange={(open) => { if (!open) setResolvingEsc(null) }}
        />
      )}
    </>
  )
}

function EscalationTable({
  rows,
  userRole,
  canResolve,
  emptyState,
}: {
  rows: EscalationWithDetails[]
  userRole: Profile['role']
  canResolve: boolean
  emptyState?: React.ReactNode
}) {
  if (rows.length === 0 && emptyState) return <>{emptyState}</>

  return (
    <div
      className="bg-white overflow-hidden"
      style={{ borderRadius: 16, boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}
    >
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr style={{ background: '#F8FAF9' }}>
              <th className={TH}>Task</th>
              <th className={TH}>Type</th>
              <th className={TH}>Reason</th>
              <th className={TH}>Escalated To</th>
              <th className={TH}>Raised By</th>
              <th className={TH}>Time</th>
              <th className={TH}>Status</th>
              <th className={TH}>Action</th>
            </tr>
          </thead>
          <tbody>
            <EscalationRows rows={rows} userRole={userRole} canResolve={canResolve} />
          </tbody>
        </table>
      </div>
    </div>
  )
}

export function EscalationsTable({ active, resolved, userRole }: EscalationsTableProps) {
  const canResolve = userRole === 'team_lead' || userRole === 'admin'

  return (
    <Tabs defaultValue="active">
      <TabsList className="mb-5 bg-[#F1F3F2]">
        <TabsTrigger value="active" className="text-[13px] font-medium">
          Active ({active.length})
        </TabsTrigger>
        <TabsTrigger value="resolved" className="text-[13px] font-medium">
          Resolved ({resolved.length})
        </TabsTrigger>
      </TabsList>

      <TabsContent value="active">
        <EscalationTable
          rows={active}
          userRole={userRole}
          canResolve={canResolve}
          emptyState={
            <EmptyState
              icon={ShieldCheck}
              heading="No active escalations"
              subtext="All clear — nothing needs attention right now."
            />
          }
        />
      </TabsContent>

      <TabsContent value="resolved">
        <EscalationTable rows={resolved} userRole={userRole} canResolve={false} />
      </TabsContent>
    </Tabs>
  )
}
