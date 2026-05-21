import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { initializeDailyBoard, watToday } from '@/lib/board'
import { TaskBoard } from '@/components/tasks/TaskBoard'
import type { TaskWithAssignee, Profile } from '@/lib/types'

export default async function BoardPage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const today = watToday()

  const carried = await initializeDailyBoard(supabase, today)
  if (carried > 0) {
    console.log(`[Board] Carried over ${carried} task${carried !== 1 ? 's' : ''} from yesterday`)
  }

  const [
    { data: rawTasks },
    { data: profiles },
    { data: profile },
  ] = await Promise.all([
    supabase
      .from('tasks')
      .select(`
        *,
        assignee:profiles!assignee_id ( id, full_name ),
        source:tasks!source_task_id   ( date )
      `)
      .eq('date', today)
      .order('created_at', { ascending: true }),

    supabase
      .from('profiles')
      .select('id, full_name')
      .eq('is_active', true)
      .order('full_name', { ascending: true }),

    supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single(),
  ])

  const tasks    = (rawTasks ?? []) as unknown as TaskWithAssignee[]
  const members  = (profiles ?? []) as Pick<Profile, 'id' | 'full_name'>[]
  const userRole = (profile?.role ?? 'member') as Profile['role']

  return (
    <div>
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-[28px] font-bold text-[#111111] leading-tight">
            Department Board
          </h1>
          <p className="text-[14px] text-[#8B8F8D] mt-1">{today}</p>
        </div>
      </div>

      <TaskBoard
        initialTasks={tasks}
        profiles={members}
        userRole={userRole}
      />
    </div>
  )
}
