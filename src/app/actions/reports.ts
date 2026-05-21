'use server'

import { revalidatePath } from 'next/cache'
import { toZonedTime, format } from 'date-fns-tz'
import { createClient } from '@/lib/supabase/server'

const WAT = 'Africa/Lagos'

function watToday(): string {
  const now = toZonedTime(new Date(), WAT)
  return format(now, 'yyyy-MM-dd', { timeZone: WAT })
}

interface EODReportData {
  completedCount:   number
  pendingCount:     number
  escalationsCount: number
  issues?:          string
  observations?:    string
  followUps?:       string
}

export async function submitEODReport(
  data: EODReportData
): Promise<{ error: string } | { success: true }> {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const today = watToday()

  const { error } = await supabase
    .from('eod_reports')
    .upsert(
      {
        member_id:        user.id,
        date:             today,
        completed_count:  data.completedCount,
        pending_count:    data.pendingCount,
        escalations_count: data.escalationsCount,
        issues:           data.issues?.trim() || null,
        observations:     data.observations?.trim() || null,
        follow_ups:       data.followUps?.trim() || null,
        submitted_at:     new Date().toISOString(),
      },
      { onConflict: 'member_id,date' }
    )

  if (error) return { error: error.message }

  revalidatePath('/reports')
  return { success: true }
}
