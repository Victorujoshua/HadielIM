import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { TaskDetailHeader } from '@/components/tasks/TaskDetailHeader'
import { TaskActivityLog } from '@/components/tasks/TaskActivityLog'
import type { TaskDetail, TaskLogWithAuthor, Escalation } from '@/lib/types'

interface Props {
  params: Promise<{ id: string }>
}

export default async function TaskDetailPage({ params }: Props) {
  const { id } = await params
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [
    { data: rawTask },
    { data: rawLogs },
    { data: escalation },
  ] = await Promise.all([
    supabase
      .from('tasks')
      .select(`
        *,
        assignee:profiles!assignee_id ( id, full_name, email ),
        creator:profiles!created_by  ( id, full_name ),
        source:tasks!source_task_id  ( date )
      `)
      .eq('id', id)
      .single(),

    supabase
      .from('task_logs')
      .select(`
        *,
        author:profiles!created_by ( id, full_name )
      `)
      .eq('task_id', id)
      .order('created_at', { ascending: true }),

    supabase
      .from('escalations')
      .select('*')
      .eq('task_id', id)
      .eq('resolved', false)
      .maybeSingle(),
  ])

  if (!rawTask) notFound()

  const task      = rawTask as unknown as TaskDetail
  const logs      = (rawLogs ?? []) as unknown as TaskLogWithAuthor[]
  const esc       = escalation as Escalation | null

  return (
    <div>
      {/* Back link */}
      <Link
        href="/tasks"
        className="inline-flex items-center gap-1.5 text-[13px] text-[#8B8F8D] hover:text-[#111111] transition-colors mb-6"
      >
        <ArrowLeft size={14} strokeWidth={2} />
        Back to My Tasks
      </Link>

      <div className="space-y-5">
        {/* Header card with actions */}
        <TaskDetailHeader task={task} escalation={esc} />

        {/* Activity log */}
        <TaskActivityLog logs={logs} />
      </div>
    </div>
  )
}
