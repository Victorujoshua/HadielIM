'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { toZonedTime, format } from 'date-fns-tz'
import { createClient } from '@/lib/supabase/server'
import type { Task } from '@/lib/types'

const WAT = 'Africa/Lagos'

function watToday(): string {
  const now = toZonedTime(new Date(), WAT)
  return format(now, 'yyyy-MM-dd', { timeZone: WAT })
}

// ── Create task ────────────────────────────────────────────────────────────

interface CreateTaskData {
  title: string
  type: Task['type']
  description?: string
  assignee_id: string
}

export async function createTask(
  data: CreateTaskData
): Promise<{ error: string } | void> {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const title = data.title?.trim()
  if (!title)           return { error: 'Title is required' }
  if (!data.type)       return { error: 'Task type is required' }
  if (!data.assignee_id) return { error: 'Assignee is required' }

  const { data: task, error: taskError } = await supabase
    .from('tasks')
    .insert({
      title,
      description: data.description?.trim() || null,
      type: data.type,
      status: 'pending',
      assignee_id: data.assignee_id,
      created_by: user.id,
      date: watToday(),
    })
    .select('id')
    .single()

  if (taskError || !task) {
    return { error: taskError?.message ?? 'Failed to create task' }
  }

  await supabase.from('task_logs').insert({
    task_id: task.id,
    note: 'Task created',
    action: 'task_created',
    created_by: user.id,
  })

  revalidatePath('/tasks')
  revalidatePath('/board')
  redirect('/tasks')
}

// ── Update task status ─────────────────────────────────────────────────────

export async function updateTaskStatus(
  taskId: string,
  newStatus: Task['status']
): Promise<{ error: string } | void> {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const { data: current, error: fetchError } = await supabase
    .from('tasks')
    .select('status')
    .eq('id', taskId)
    .single()

  if (fetchError || !current) return { error: 'Task not found' }

  const { error } = await supabase
    .from('tasks')
    .update({ status: newStatus })
    .eq('id', taskId)

  if (error) return { error: error.message }

  await supabase.from('task_logs').insert({
    task_id: taskId,
    note: `Status changed to ${newStatus.replace('_', ' ')}`,
    action: 'status_change',
    metadata: { from: current.status, to: newStatus },
    created_by: user.id,
  })

  revalidatePath('/tasks')
  revalidatePath('/board')
  revalidatePath(`/tasks/${taskId}`)
}

// ── Add note ───────────────────────────────────────────────────────────────

export async function addTaskNote(
  taskId: string,
  note: string
): Promise<{ error: string } | void> {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const trimmed = note.trim()
  if (!trimmed || trimmed.length < 10) {
    return { error: 'Note must be at least 10 characters' }
  }

  const { error } = await supabase.from('task_logs').insert({
    task_id: taskId,
    note: trimmed,
    action: 'note_added',
    created_by: user.id,
  })

  if (error) return { error: error.message }

  revalidatePath('/tasks')
  revalidatePath('/board')
  revalidatePath(`/tasks/${taskId}`)
}

// ── Escalate task ──────────────────────────────────────────────────────────

export async function escalateTask(
  taskId: string,
  escalatedTo: string,
  reason: string
): Promise<{ error: string } | void> {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  if (!escalatedTo.trim()) return { error: 'Escalated to is required' }
  if (!reason.trim())       return { error: 'Reason is required' }

  const { error: taskError } = await supabase
    .from('tasks')
    .update({ status: 'escalated' })
    .eq('id', taskId)

  if (taskError) return { error: taskError.message }

  const { error: escError } = await supabase.from('escalations').insert({
    task_id: taskId,
    reason: reason.trim(),
    escalated_to: escalatedTo.trim(),
    created_by: user.id,
  })

  if (escError) return { error: escError.message }

  await supabase.from('task_logs').insert({
    task_id: taskId,
    note: reason.trim(),
    action: 'escalated',
    created_by: user.id,
  })

  revalidatePath('/tasks')
  revalidatePath('/board')
  revalidatePath('/escalations')
  revalidatePath(`/tasks/${taskId}`)
}

// ── Complete task ──────────────────────────────────────────────────────────

export async function completeTask(
  taskId: string,
  resolutionNote: string
): Promise<{ error: string } | void> {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const note = resolutionNote.trim()
  if (!note || note.length < 10) {
    return { error: 'Resolution note must be at least 10 characters' }
  }

  const { error: taskError } = await supabase
    .from('tasks')
    .update({ status: 'completed', resolution_note: note })
    .eq('id', taskId)

  if (taskError) return { error: taskError.message }

  await supabase.from('task_logs').insert({
    task_id: taskId,
    note,
    action: 'completed',
    created_by: user.id,
  })

  revalidatePath('/tasks')
  revalidatePath('/board')
  revalidatePath(`/tasks/${taskId}`)
}
