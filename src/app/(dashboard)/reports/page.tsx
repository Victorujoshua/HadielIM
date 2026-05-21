import { redirect } from 'next/navigation'
import { CheckCircle2, Clock, AlertTriangle } from 'lucide-react'
import { format as dateFnsFormat, parseISO } from 'date-fns'
import { createClient } from '@/lib/supabase/server'
import { watToday } from '@/lib/board'
import { EODForm } from '@/components/reports/EODForm'
import { ReportNavigator } from '@/components/reports/ReportNavigator'
import type { EODReport, Profile } from '@/lib/types'

export default async function ReportsPage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const today = watToday()

  const [
    { data: todayTasks },
    { data: existingReport },
    { data: profileRow },
    { data: archiveRows },
  ] = await Promise.all([
    supabase
      .from('tasks')
      .select('status')
      .eq('assignee_id', user.id)
      .eq('date', today),

    supabase
      .from('eod_reports')
      .select('*')
      .eq('member_id', user.id)
      .eq('date', today)
      .maybeSingle(),

    supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single(),

    supabase
      .from('eod_reports')
      .select('date')
      .order('date', { ascending: false })
      .limit(100),
  ])

  const tasks          = todayTasks ?? []
  const completedCount = tasks.filter((t) => t.status === 'completed').length
  const pendingCount   = tasks.filter((t) => t.status === 'pending').length
  const escalatedCount = tasks.filter((t) => t.status === 'escalated').length

  const submitted  = existingReport as EODReport | null
  const userRole   = (profileRow?.role ?? 'member') as Profile['role']
  const canViewDept = userRole === 'team_lead' || userRole === 'admin'

  // Deduplicate dates for archive navigator
  const archiveDates = [...new Set((archiveRows ?? []).map((r) => r.date))]

  const formattedDate = dateFnsFormat(parseISO(today), 'EEEE, d MMMM yyyy')

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-[28px] font-bold text-[#111111] leading-tight">Reports</h1>
        <p className="text-[14px] text-[#8B8F8D] mt-1">{formattedDate}</p>
      </div>

      <div className="max-w-lg space-y-8">
        {/* Personal EOD section */}
        <div>
          {submitted ? (
            <SubmittedView report={submitted} />
          ) : (
            <EODForm
              completedCount={completedCount}
              pendingCount={pendingCount}
              escalationsCount={escalatedCount}
              date={formattedDate}
            />
          )}
        </div>

        {/* Department report section — team_lead / admin only */}
        {canViewDept && (
          <div>
            <div className="mb-4" style={{ height: 1, background: '#F1F3F2' }} />
            <h2 className="text-[18px] font-bold text-[#111111] mb-1">
              Department Reports
            </h2>
            <p className="text-[13px] text-[#8B8F8D] mb-4">
              View and print the full team EOD summary for any date.
            </p>
            <ReportNavigator today={today} archiveDates={archiveDates} />
          </div>
        )}
      </div>
    </div>
  )
}

function SubmittedView({ report }: { report: EODReport }) {
  const submittedAt = dateFnsFormat(parseISO(report.submitted_at), 'h:mm a')

  return (
    <div className="space-y-4">
      {/* Success banner */}
      <div
        className="px-5 py-4 rounded-xl"
        style={{ background: '#DCFCE7', borderLeft: '4px solid #00C16A' }}
      >
        <div className="flex items-center gap-2">
          <CheckCircle2 size={18} strokeWidth={2} style={{ color: '#15803D', flexShrink: 0 }} />
          <p className="text-[14px] font-semibold" style={{ color: '#15803D' }}>
            EOD report submitted at {submittedAt}
          </p>
        </div>
        <p className="text-[13px] mt-0.5" style={{ color: '#166534', paddingLeft: 26 }}>
          Your report for today has been recorded.
        </p>
      </div>

      {/* Summary card */}
      <div
        className="bg-white"
        style={{ borderRadius: 16, boxShadow: '0 4px 12px rgba(0,0,0,0.08)', padding: 32 }}
      >
        <p className="text-[12px] font-semibold uppercase tracking-wide text-[#8B8F8D] mb-3">
          Summary
        </p>

        <div className="grid grid-cols-3 gap-3 mb-6">
          {[
            { icon: CheckCircle2,  label: 'Completed', value: report.completed_count   },
            { icon: Clock,         label: 'Pending',   value: report.pending_count     },
            { icon: AlertTriangle, label: 'Escalated', value: report.escalations_count },
          ].map(({ icon: Icon, label, value }) => (
            <div
              key={label}
              className="flex flex-col items-center text-center rounded-xl"
              style={{ border: '1px solid #00C16A', padding: '12px 16px' }}
            >
              <Icon size={16} strokeWidth={2} className="mb-1.5" style={{ color: '#00C16A' }} />
              <span className="font-bold leading-none" style={{ fontSize: 24, color: '#00C16A' }}>
                {value}
              </span>
              <span className="mt-1 font-normal" style={{ fontSize: 12, color: '#8B8F8D' }}>
                {label}
              </span>
            </div>
          ))}
        </div>

        {(report.issues || report.observations || report.follow_ups) && (
          <>
            <div className="mb-5" style={{ height: 1, background: '#F1F3F2' }} />
            <div className="space-y-4">
              {report.issues      && <FieldBlock label="Issues Encountered"  value={report.issues}      />}
              {report.observations && <FieldBlock label="Observations"        value={report.observations} />}
              {report.follow_ups   && <FieldBlock label="Follow-ups Required" value={report.follow_ups}   />}
            </div>
          </>
        )}
      </div>
    </div>
  )
}

function FieldBlock({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[12px] font-semibold uppercase tracking-wide text-[#8B8F8D] mb-1">
        {label}
      </p>
      <p className="text-[14px] text-[#4B4F4D] leading-relaxed whitespace-pre-wrap">{value}</p>
    </div>
  )
}
