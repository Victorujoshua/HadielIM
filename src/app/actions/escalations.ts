'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

export async function resolveEscalation(
  escalationId: string,
  resolutionNote: string
): Promise<{ error: string } | void> {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const note = resolutionNote.trim()
  if (!note) return { error: 'Resolution note is required' }

  const { data: esc, error: fetchError } = await supabase
    .from('escalations')
    .select('task_id')
    .eq('id', escalationId)
    .single()

  if (fetchError || !esc) return { error: 'Escalation not found' }

  const { error: updateError } = await supabase
    .from('escalations')
    .update({
      resolved:        true,
      resolution_note: note,
      resolved_by:     user.id,
      resolved_at:     new Date().toISOString(),
    })
    .eq('id', escalationId)

  if (updateError) return { error: updateError.message }

  await supabase.from('task_logs').insert({
    task_id:    esc.task_id,
    note,
    action:     'escalation_resolved',
    created_by: user.id,
  })

  revalidatePath('/escalations')
  revalidatePath('/board')
  revalidatePath(`/tasks/${esc.task_id}`)
}
