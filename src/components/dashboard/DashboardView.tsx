'use client'

import Link from 'next/link'
import {
  LayoutGrid,
  CheckCircle2,
  Clock,
  AlertCircle,
  ArrowRight,
  FileText,
  ClipboardList,
} from 'lucide-react'
import { TaskTypeBadge } from '@/components/tasks/TaskTypeBadge'
import { TaskStatusBadge } from '@/components/tasks/TaskStatusBadge'
import type { Task, Profile } from '@/lib/types'

interface Stats {
  total:     number
  completed: number
  pending:   number
  escalated: number
}

interface DashboardViewProps {
  stats:           Stats
  myTasks:         Pick<Task, 'id' | 'title' | 'type' | 'status' | 'carried_over'>[]
  escalationCount: number
  hasSubmittedEOD: boolean
  userProfile:     Pick<Profile, 'full_name' | 'role'>
  currentHourWAT:  number
  formattedDate:   string
}

function greeting(hour: number): string {
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}

interface StatCardProps {
  icon:        React.ElementType
  iconColor:   string
  label:       string
  value:       number
  borderColor?: string
}

function StatCard({ icon: Icon, iconColor, label, value, borderColor }: StatCardProps) {
  return (
    <div
      className="bg-white"
      style={{
        borderRadius: 16,
        boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
        padding: 24,
        borderLeft: borderColor ? `4px solid ${borderColor}` : undefined,
      }}
    >
      <div className="flex items-center gap-2 mb-3">
        <Icon size={17} strokeWidth={1.5} style={{ color: iconColor }} />
        <span className="text-[14px] text-[#8B8F8D]">{label}</span>
      </div>
      <p
        className="font-bold text-[#111111] leading-none"
        style={{ fontSize: 40 }}
      >
        {value}
      </p>
    </div>
  )
}

export function DashboardView({
  stats,
  myTasks,
  escalationCount,
  hasSubmittedEOD,
  userProfile,
  currentHourWAT,
  formattedDate,
}: DashboardViewProps) {
  const firstName    = userProfile.full_name.split(' ')[0]
  const canSeeAlerts = userProfile.role === 'team_lead' || userProfile.role === 'admin'
  const showEOD      = currentHourWAT >= 16 && !hasSubmittedEOD

  return (
    <div>
      {/* Greeting */}
      <div className="mb-8">
        <h1
          className="font-semibold text-[#111111] leading-tight"
          style={{ fontSize: 24 }}
        >
          {greeting(currentHourWAT)}, {firstName}.
        </h1>
        <p className="text-[16px] text-[#8B8F8D] mt-1">{formattedDate}</p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          icon={LayoutGrid}
          iconColor="#00C16A"
          label="Total Tasks Today"
          value={stats.total}
        />
        <StatCard
          icon={CheckCircle2}
          iconColor="#22C55E"
          label="Completed"
          value={stats.completed}
          borderColor="#00C16A"
        />
        <StatCard
          icon={Clock}
          iconColor="#F59E0B"
          label="Pending"
          value={stats.pending}
        />
        <StatCard
          icon={AlertCircle}
          iconColor="#EF4444"
          label="Escalated"
          value={stats.escalated}
          borderColor="#EF4444"
        />
      </div>

      {/* Banners */}
      <div className="space-y-3 mb-8">
        {showEOD && (
          <Link
            href="/reports"
            className="flex items-center justify-between gap-4 px-5 py-4 rounded-xl transition-opacity hover:opacity-90"
            style={{
              background: '#FEF9C3',
              borderLeft: '4px solid #F59E0B',
            }}
          >
            <div className="flex items-center gap-3">
              <FileText size={16} strokeWidth={2} style={{ color: '#92400E', flexShrink: 0 }} />
              <p className="text-[14px] font-semibold" style={{ color: '#92400E' }}>
                End of day report not yet submitted. Submit before 5:30 PM.
              </p>
            </div>
            <ArrowRight size={15} strokeWidth={2} style={{ color: '#92400E', flexShrink: 0 }} />
          </Link>
        )}

        {canSeeAlerts && escalationCount > 0 && (
          <Link
            href="/escalations"
            className="flex items-center justify-between gap-4 px-5 py-4 rounded-xl transition-opacity hover:opacity-90"
            style={{
              background: '#FEE2E2',
              borderLeft: '4px solid #EF4444',
            }}
          >
            <div className="flex items-center gap-3">
              <AlertCircle size={16} strokeWidth={2} style={{ color: '#B91C1C', flexShrink: 0 }} />
              <p className="text-[14px] font-semibold" style={{ color: '#B91C1C' }}>
                There {escalationCount === 1 ? 'is' : 'are'}{' '}
                <span className="font-bold">{escalationCount}</span>{' '}
                active escalation{escalationCount !== 1 ? 's' : ''} requiring attention.
              </p>
            </div>
            <ArrowRight size={15} strokeWidth={2} style={{ color: '#B91C1C', flexShrink: 0 }} />
          </Link>
        )}
      </div>

      {/* My Tasks Today */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-[18px] font-bold text-[#111111]">My Tasks Today</h2>
          {myTasks.length > 0 && (
            <Link
              href="/tasks"
              className="text-[13px] font-medium text-[#00C16A] hover:underline"
            >
              View all
            </Link>
          )}
        </div>

        {myTasks.length === 0 ? (
          <div
            className="bg-white flex flex-col items-center justify-center py-12 text-center"
            style={{ borderRadius: 16, boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}
          >
            <ClipboardList size={40} strokeWidth={1.5} className="mb-3" style={{ color: '#8B8F8D' }} />
            <p className="text-[14px] font-medium text-[#4B4F4D]">You have no active tasks.</p>
            <Link
              href="/board"
              className="mt-2 text-[13px] font-medium text-[#00C16A] hover:underline"
            >
              View the department board
            </Link>
          </div>
        ) : (
          <div
            className="bg-white overflow-hidden"
            style={{ borderRadius: 16, boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}
          >
            {myTasks.map((task, idx) => (
              <div
                key={task.id}
                className="flex items-center gap-3 px-5 py-3.5 hover:bg-[#FAFAFA] transition-colors"
                style={{
                  borderTop: idx === 0 ? 'none' : '1px solid #F1F3F2',
                }}
              >
                {/* Title */}
                <p className="flex-1 text-[14px] font-medium text-[#111111] truncate">
                  {task.title}
                </p>

                {/* Badges */}
                <div className="flex items-center gap-2 shrink-0">
                  <TaskTypeBadge type={task.type} />
                  <TaskStatusBadge status={task.status} />
                </div>

                {/* View link */}
                <Link
                  href={`/tasks/${task.id}`}
                  className="shrink-0 text-[12px] font-semibold text-[#00C16A] hover:underline"
                >
                  View
                </Link>
              </div>
            ))}

            {/* Footer "View all" */}
            <div
              className="px-5 py-3 flex justify-center"
              style={{ borderTop: '1px solid #F1F3F2' }}
            >
              <Link
                href="/tasks"
                className="text-[13px] font-medium text-[#8B8F8D] hover:text-[#111111] transition-colors"
              >
                View all my tasks →
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
