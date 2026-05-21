import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Plus, CheckSquare } from 'lucide-react'
import { toZonedTime, format } from 'date-fns-tz'
import { createClient } from '@/lib/supabase/server'
import { TaskCard } from '@/components/tasks/TaskCard'
import { EmptyState } from '@/components/ui/EmptyState'
import type { TaskWithAssignee } from '@/lib/types'

const WAT = 'Africa/Lagos'

export default async function TasksPage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const now   = toZonedTime(new Date(), WAT)
  const today = format(now, 'yyyy-MM-dd', { timeZone: WAT })
  const dateLabel = format(now, 'EEEE, d MMMM yyyy', { timeZone: WAT })

  const { data: tasks } = await supabase
    .from('tasks')
    .select(`
      *,
      assignee:profiles!assignee_id ( id, full_name ),
      source:tasks!source_task_id ( date )
    `)
    .eq('assignee_id', user.id)
    .eq('date', today)
    .order('created_at', { ascending: true })

  const typedTasks = (tasks ?? []) as unknown as TaskWithAssignee[]

  return (
    <div>
      {/* Page header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-[28px] font-bold text-[#111111] leading-tight">
            My Tasks
          </h1>
          <p className="text-[14px] text-[#8B8F8D] mt-1">{dateLabel}</p>
        </div>
        <Link
          href="/tasks/new"
          className="hadiel-btn-primary inline-flex items-center gap-2"
        >
          <Plus size={15} strokeWidth={2.5} />
          New Task
        </Link>
      </div>

      {/* Task list */}
      {typedTasks.length === 0 ? (
        <EmptyState
          icon={CheckSquare}
          heading="No tasks assigned today"
          subtext={`Your task list is empty for ${dateLabel}.`}
          actionLabel="Create a Task"
          actionHref="/tasks/new"
        />
      ) : (
        <div className="space-y-4">
          {typedTasks.map((task) => (
            <TaskCard key={task.id} task={task} />
          ))}
          <p className="text-[12px] text-[#8B8F8D] text-center pt-2">
            {typedTasks.length} task{typedTasks.length !== 1 ? 's' : ''} today
          </p>
        </div>
      )}
    </div>
  )
}
