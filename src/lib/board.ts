import type { SupabaseClient } from '@supabase/supabase-js'
import { toZonedTime, format } from 'date-fns-tz'

const WAT = 'Africa/Lagos'

/**
 * Returns YYYY-MM-DD for the day before the given WAT date string.
 * Parses as UTC noon to guarantee correct date regardless of server timezone.
 */
function previousWatDate(dateStr: string): string {
  const d = new Date(dateStr + 'T12:00:00Z')
  d.setUTCDate(d.getUTCDate() - 1)
  return d.toISOString().split('T')[0]
}

/**
 * Returns today's date in WAT (Africa/Lagos) as YYYY-MM-DD.
 * Convenience export so the board page and other callers share one source of truth.
 */
export function watToday(): string {
  const now = toZonedTime(new Date(), WAT)
  return format(now, 'yyyy-MM-dd', { timeZone: WAT })
}

/**
 * Must be called once per day on the board page load.
 *
 * If no tasks exist for todayDate, clones every pending/in_progress task
 * from yesterday as new tasks with carried_over=true + source_task_id set.
 *
 * Returns the number of tasks carried over (0 if board was already initialised).
 */
export async function initializeDailyBoard(
  supabase: SupabaseClient,
  todayDate: string
): Promise<number> {
  // 1. Bail out if today already has at least one task
  const { count } = await supabase
    .from('tasks')
    .select('*', { count: 'exact', head: true })
    .eq('date', todayDate)

  if ((count ?? 0) > 0) return 0

  // 2. Fetch yesterday's unresolved tasks
  const yesterday = previousWatDate(todayDate)

  const { data: sourceTasks, error: fetchError } = await supabase
    .from('tasks')
    .select('*')
    .eq('date', yesterday)
    .in('status', ['pending', 'in_progress'])

  if (fetchError) {
    console.error('[initializeDailyBoard] fetch error:', fetchError.message)
    return 0
  }

  if (!sourceTasks?.length) return 0

  // 3. Clone each task into today, inserting log entries
  let carried = 0

  for (const orig of sourceTasks) {
    const { data: newTask, error: insertError } = await supabase
      .from('tasks')
      .insert({
        title:          orig.title,
        description:    orig.description ?? null,
        type:           orig.type,
        status:         'pending',
        assignee_id:    orig.assignee_id,
        created_by:     orig.created_by,
        date:           todayDate,
        carried_over:   true,
        source_task_id: orig.id,
      })
      .select('id')
      .single()

    if (insertError || !newTask) {
      console.error('[initializeDailyBoard] insert error:', insertError?.message)
      continue
    }

    await supabase.from('task_logs').insert({
      task_id:    newTask.id,
      note:       `Carried forward from ${yesterday}`,
      action:     'carried_over',
      created_by: orig.created_by,
    })

    carried++
  }

  return carried
}
