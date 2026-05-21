import { redirect } from 'next/navigation'
import { toZonedTime, format } from 'date-fns-tz'
import { format as dateFnsFormat, parseISO } from 'date-fns'
import { createClient } from '@/lib/supabase/server'
import { DashboardView } from '@/components/dashboard/DashboardView'
import type { Profile, Task } from '@/lib/types'

const WAT = 'Africa/Lagos'

export default async function DashboardPage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const nowWAT      = toZonedTime(new Date(), WAT)
  const today       = format(nowWAT, 'yyyy-MM-dd', { timeZone: WAT })
  const currentHour = nowWAT.getHours()

  const [
    { data: profileRow },
    { data: deptTasks },
    { data: myTaskRows },
    { count: escalationCount },
    { data: eodReport },
  ] = await Promise.all([
    supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single(),

    // Dept-wide task counts for today
    supabase
      .from('tasks')
      .select('status')
      .eq('date', today),

    // Own active tasks (max 5)
    supabase
      .from('tasks')
      .select('id, title, type, status, carried_over')
      .eq('assignee_id', user.id)
      .eq('date', today)
      .in('status', ['pending', 'in_progress'])
      .order('carried_over', { ascending: false })
      .order('created_at', { ascending: true })
      .limit(5),

    // Active escalations (used for the team_lead/admin banner)
    supabase
      .from('escalations')
      .select('*', { count: 'exact', head: true })
      .eq('resolved', false),

    // EOD submission check
    supabase
      .from('eod_reports')
      .select('id')
      .eq('member_id', user.id)
      .eq('date', today)
      .maybeSingle(),
  ])

  if (!profileRow) redirect('/login')

  const profile  = profileRow as Profile
  const allTasks = deptTasks ?? []

  const stats = {
    total:     allTasks.length,
    completed: allTasks.filter((t) => t.status === 'completed').length,
    pending:   allTasks.filter((t) => t.status === 'pending').length,
    escalated: allTasks.filter((t) => t.status === 'escalated').length,
  }

  const myTasks = (myTaskRows ?? []) as Pick<Task, 'id' | 'title' | 'type' | 'status' | 'carried_over'>[]

  return (
    <DashboardView
      stats={stats}
      myTasks={myTasks}
      escalationCount={escalationCount ?? 0}
      hasSubmittedEOD={!!eodReport}
      userProfile={{ full_name: profile.full_name, role: profile.role }}
      currentHourWAT={currentHour}
      formattedDate={dateFnsFormat(parseISO(today), 'EEEE, d MMMM yyyy')}
    />
  )
}
