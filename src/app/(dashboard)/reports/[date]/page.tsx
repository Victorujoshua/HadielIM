import { redirect, notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { DepartmentReport } from '@/components/reports/DepartmentReport'
import type { EODReportWithMember, Profile } from '@/lib/types'

interface Props {
  params: Promise<{ date: string }>
}

export default async function DepartmentReportPage({ params }: Props) {
  const { date } = await params

  // Validate YYYY-MM-DD
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) redirect('/reports')

  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (!profile || profile.role === 'member') redirect('/reports')

  const [
    { data: rawReports },
    { data: allProfiles },
  ] = await Promise.all([
    supabase
      .from('eod_reports')
      .select(`
        *,
        member:profiles!member_id ( id, full_name )
      `)
      .eq('date', date)
      .order('submitted_at', { ascending: true }),

    supabase
      .from('profiles')
      .select('id, full_name')
      .eq('is_active', true)
      .order('full_name', { ascending: true }),
  ])

  const reports  = (rawReports   ?? []) as unknown as EODReportWithMember[]
  const profiles = (allProfiles  ?? []) as Pick<Profile, 'id' | 'full_name'>[]

  const submittedIds     = new Set(reports.map((r) => r.member_id))
  const missingSubmissions = profiles.filter((p) => !submittedIds.has(p.id))

  const aggregates = {
    totalCompleted: reports.reduce((s, r) => s + r.completed_count,  0),
    totalPending:   reports.reduce((s, r) => s + r.pending_count,    0),
    totalEscalated: reports.reduce((s, r) => s + r.escalations_count, 0),
  }

  return (
    <DepartmentReport
      date={date}
      reports={reports}
      aggregates={aggregates}
      missingSubmissions={missingSubmissions}
    />
  )
}
