'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { Plus, X } from 'lucide-react'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { TaskCard } from './TaskCard'
import { useTaskBoard } from '@/hooks/useTaskBoard'
import { TASK_TYPES } from '@/lib/constants'
import type { TaskWithAssignee, Profile } from '@/lib/types'

type ProfileSlim = Pick<Profile, 'id' | 'full_name'>

interface TaskBoardProps {
  initialTasks: TaskWithAssignee[]
  profiles: ProfileSlim[]
  userRole: Profile['role']
}

const COLUMNS: {
  status: TaskWithAssignee['status']
  label: string
  bg: string
  dot: string
}[] = [
  { status: 'pending',     label: 'Pending',     bg: '#FEF9C3', dot: '#F59E0B' },
  { status: 'in_progress', label: 'In Progress', bg: '#DBEAFE', dot: '#3B82F6' },
  { status: 'completed',   label: 'Completed',   bg: '#DCFCE7', dot: '#22C55E' },
  { status: 'escalated',   label: 'Escalated',   bg: '#FEE2E2', dot: '#EF4444' },
]

const TRIGGER =
  'h-9 rounded-[8px] border border-[#DADADA] bg-white text-[13px] text-[#4B4F4D] ' +
  'focus:ring-0 focus:ring-offset-0 focus:border-[#00C16A] hover:border-[#8B8F8D] ' +
  'data-[placeholder]:text-[#8B8F8D] min-w-[150px]'

export function TaskBoard({ initialTasks, profiles, userRole }: TaskBoardProps) {
  const { tasks } = useTaskBoard(initialTasks, profiles)

  const [assigneeFilter, setAssigneeFilter] = useState<string>('all')
  const [typeFilter, setTypeFilter]         = useState<string>('all')

  const canCreateTask = userRole === 'team_lead' || userRole === 'admin'

  const hasFilters = assigneeFilter !== 'all' || typeFilter !== 'all'

  const filtered = useMemo(() => {
    return tasks.filter((t) => {
      if (assigneeFilter !== 'all' && t.assignee_id !== assigneeFilter) return false
      if (typeFilter !== 'all' && t.type !== typeFilter) return false
      return true
    })
  }, [tasks, assigneeFilter, typeFilter])

  function clearFilters() {
    setAssigneeFilter('all')
    setTypeFilter('all')
  }

  return (
    <div>
      {/* Filter bar */}
      <div className="flex items-center gap-2 flex-wrap mb-6">
        <Select value={assigneeFilter} onValueChange={setAssigneeFilter}>
          <SelectTrigger className={TRIGGER}>
            <SelectValue placeholder="Assignee" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Assignees</SelectItem>
            {profiles.map((p) => (
              <SelectItem key={p.id} value={p.id}>
                {p.full_name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className={TRIGGER}>
            <SelectValue placeholder="Task Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            {TASK_TYPES.map((t) => (
              <SelectItem key={t.value} value={t.value}>
                {t.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {hasFilters && (
          <button
            onClick={clearFilters}
            className="inline-flex items-center gap-1 text-[13px] text-[#8B8F8D] hover:text-[#111111] transition-colors px-2 py-1"
          >
            <X size={13} strokeWidth={2} />
            Clear filters
          </button>
        )}

        {canCreateTask && (
          <Link
            href="/tasks/new"
            className="hadiel-btn-primary inline-flex items-center gap-1.5 ml-auto"
            style={{ padding: '8px 14px', fontSize: 13, borderRadius: 10 }}
          >
            <Plus size={14} strokeWidth={2.5} />
            New Task
          </Link>
        )}
      </div>

      {/* Mobile: tabbed columns */}
      <div className="md:hidden">
        <Tabs defaultValue="pending">
          <TabsList className="w-full mb-4 grid grid-cols-4 bg-[#F1F3F2]">
            {COLUMNS.map(({ status, label }) => {
              const count = filtered.filter((t) => t.status === status).length
              return (
                <TabsTrigger
                  key={status}
                  value={status}
                  className="text-[11px] font-medium px-1"
                >
                  {label}
                  {count > 0 && (
                    <span className="ml-1 text-[10px] font-bold text-[#8B8F8D]">
                      {count}
                    </span>
                  )}
                </TabsTrigger>
              )
            })}
          </TabsList>
          {COLUMNS.map(({ status, label, bg, dot }) => {
            const col = filtered.filter((t) => t.status === status)
            return (
              <TabsContent key={status} value={status}>
                <div className="rounded-[12px] overflow-hidden">
                  <div
                    className="flex items-center gap-2 px-3 py-2.5"
                    style={{ background: bg }}
                  >
                    <span className="w-2 h-2 rounded-full shrink-0" style={{ background: dot }} />
                    <span className="text-[12px] font-semibold uppercase tracking-wide text-[#4B4F4D]">
                      {label}
                    </span>
                    <span
                      className="ml-auto text-[11px] font-semibold px-2 py-0.5 rounded-full"
                      style={{ background: 'rgba(0,0,0,0.06)', color: '#4B4F4D' }}
                    >
                      {col.length}
                    </span>
                  </div>
                  <div
                    className="flex flex-col gap-3 p-3"
                    style={{ background: bg, minHeight: 100 }}
                  >
                    {col.length === 0 ? (
                      <p className="text-center text-[13px] text-[#8B8F8D] py-6">
                        No {label.toLowerCase()} tasks
                      </p>
                    ) : (
                      col.map((task) => <TaskCard key={task.id} task={task} />)
                    )}
                  </div>
                </div>
              </TabsContent>
            )
          })}
        </Tabs>
      </div>

      {/* Desktop: side-by-side columns */}
      <div className="hidden md:flex gap-4 overflow-x-auto pb-4">
        {COLUMNS.map(({ status, label, bg, dot }) => {
          const col = filtered.filter((t) => t.status === status)
          return (
            <div key={status} className="flex flex-col" style={{ minWidth: 280, flex: '0 0 280px' }}>
              {/* Column header */}
              <div
                className="flex items-center gap-2 px-3 py-2.5 rounded-t-[12px] mb-0"
                style={{ background: bg }}
              >
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ background: dot }}
                />
                <span className="text-[12px] font-semibold uppercase tracking-wide text-[#4B4F4D]">
                  {label}
                </span>
                <span
                  className="ml-auto text-[11px] font-semibold px-2 py-0.5 rounded-full"
                  style={{ background: 'rgba(0,0,0,0.06)', color: '#4B4F4D' }}
                >
                  {col.length}
                </span>
              </div>

              {/* Card list */}
              <div
                className="flex flex-col gap-3 p-3 rounded-b-[12px] overflow-y-auto"
                style={{
                  background: bg,
                  minHeight: 120,
                  maxHeight: 'calc(100vh - 280px)',
                }}
              >
                {col.length === 0 ? (
                  <p className="text-center text-[13px] text-[#8B8F8D] py-6">
                    No {label.toLowerCase()} tasks
                  </p>
                ) : (
                  col.map((task) => (
                    <TaskCard key={task.id} task={task} />
                  ))
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
