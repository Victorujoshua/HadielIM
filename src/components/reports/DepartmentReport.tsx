'use client'

import { useState } from 'react'
import { Printer, AlertCircle, CheckCircle2, Clock, AlertTriangle, FileX } from 'lucide-react'
import { format as dateFnsFormat, parseISO } from 'date-fns'
import { EmptyState } from '@/components/ui/EmptyState'
import type { EODReportWithMember, Profile } from '@/lib/types'

interface Aggregates {
  totalCompleted: number
  totalPending:   number
  totalEscalated: number
}

interface DepartmentReportProps {
  date:               string
  reports:            EODReportWithMember[]
  aggregates:         Aggregates
  missingSubmissions: Pick<Profile, 'id' | 'full_name'>[]
}

// Shows first 80 chars with a toggle; in print mode always shows full text
function TruncatedText({ text }: { text: string | null | undefined }) {
  const [expanded, setExpanded] = useState(false)

  if (!text) return <span className="text-[#8B8F8D]">—</span>

  const isLong = text.length > 80

  if (!isLong) return <span className="text-[14px] text-[#4B4F4D] leading-relaxed">{text}</span>

  return (
    <span className="text-[14px] text-[#4B4F4D] leading-relaxed">
      {/* Screen: truncated or expanded */}
      <span className="print:hidden">
        {expanded ? text : `${text.slice(0, 80)}…`}
        <button
          onClick={() => setExpanded(!expanded)}
          className="no-print ml-1 text-[#00C16A] text-[12px] font-medium hover:underline"
        >
          {expanded ? 'Show less' : 'Show more'}
        </button>
      </span>
      {/* Print: always full text */}
      <span className="hidden print:inline">{text}</span>
    </span>
  )
}

const TH = 'px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-[#8B8F8D] whitespace-nowrap'
const TD = 'px-4 py-3.5 align-top'

export function DepartmentReport({
  date,
  reports,
  aggregates,
  missingSubmissions,
}: DepartmentReportProps) {
  const formattedDate = dateFnsFormat(parseISO(date), 'EEEE, d MMMM yyyy')

  return (
    <div className="print-content space-y-5">
      {/* Page header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-[28px] font-bold text-[#111111] leading-tight">
            Department Report
          </h1>
          <p className="text-[14px] text-[#8B8F8D] mt-1">{formattedDate}</p>
        </div>
        <button
          onClick={() => window.print()}
          className="no-print inline-flex items-center gap-2 px-4 py-2 text-[13px] font-semibold text-[#4B4F4D] bg-white border border-[#DADADA] rounded-[10px] hover:border-[#8B8F8D] hover:bg-[#F8FAF9] transition-colors"
        >
          <Printer size={15} strokeWidth={1.5} />
          Print
        </button>
      </div>

      {/* Summary stats */}
      <div
        className="bg-white"
        style={{
          borderRadius: 16,
          boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
          borderLeft: '4px solid #00C16A',
          padding: 24,
        }}
      >
        <p className="text-[12px] font-semibold uppercase tracking-wide text-[#8B8F8D] mb-4">
          Department Totals — {reports.length} member{reports.length !== 1 ? 's' : ''} submitted
        </p>
        <div className="grid grid-cols-3 gap-4 max-w-sm">
          {[
            { icon: CheckCircle2,   label: 'Completed', value: aggregates.totalCompleted },
            { icon: Clock,          label: 'Pending',   value: aggregates.totalPending   },
            { icon: AlertTriangle,  label: 'Escalated', value: aggregates.totalEscalated },
          ].map(({ icon: Icon, label, value }) => (
            <div key={label} className="text-center">
              <Icon size={16} strokeWidth={2} className="mx-auto mb-1" style={{ color: '#00C16A' }} />
              <p className="font-bold text-[28px] leading-none" style={{ color: '#00C16A' }}>
                {value}
              </p>
              <p className="text-[12px] mt-1" style={{ color: '#8B8F8D' }}>{label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Missing submissions alert */}
      {missingSubmissions.length > 0 && (
        <div
          className="px-4 py-3.5 rounded-xl flex items-start gap-3"
          style={{ background: '#FEF9C3', border: '1px solid #F59E0B' }}
        >
          <AlertCircle size={16} strokeWidth={2} className="shrink-0 mt-0.5" style={{ color: '#92400E' }} />
          <div>
            <p className="text-[13px] font-semibold" style={{ color: '#92400E' }}>
              {missingSubmissions.length} member{missingSubmissions.length !== 1 ? 's' : ''} yet to submit
            </p>
            <p className="text-[13px] mt-0.5" style={{ color: '#78350F' }}>
              {missingSubmissions.map((m) => m.full_name).join(', ')}
            </p>
          </div>
        </div>
      )}

      {/* Member breakdown table */}
      {reports.length === 0 ? (
        <EmptyState
          icon={FileX}
          heading="No reports submitted for this date."
          subtext="No team members have submitted an EOD report yet."
        />
      ) : (
        <div
          className="bg-white overflow-hidden"
          style={{ borderRadius: 16, boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}
        >
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr style={{ background: '#F8FAF9' }}>
                  <th className={TH}>Member</th>
                  <th className={`${TH} text-center`}>Done</th>
                  <th className={`${TH} text-center`}>Pending</th>
                  <th className={`${TH} text-center`}>Escalated</th>
                  <th className={TH} style={{ minWidth: 180 }}>Issues</th>
                  <th className={TH} style={{ minWidth: 180 }}>Observations</th>
                  <th className={TH} style={{ minWidth: 180 }}>Follow-ups</th>
                  <th className={TH}>Submitted</th>
                </tr>
              </thead>
              <tbody>
                {reports.map((report) => (
                  <tr
                    key={report.id}
                    className="border-t border-[#F1F3F2] hover:bg-[#FAFAFA] transition-colors"
                  >
                    <td className={`${TD} font-medium text-[14px] text-[#111111] whitespace-nowrap`}>
                      {report.member?.full_name ?? 'Unknown'}
                    </td>
                    <td className={`${TD} text-center text-[14px] font-semibold`} style={{ color: '#00C16A' }}>
                      {report.completed_count}
                    </td>
                    <td className={`${TD} text-center text-[14px] font-semibold`} style={{ color: '#F59E0B' }}>
                      {report.pending_count}
                    </td>
                    <td className={`${TD} text-center text-[14px] font-semibold`} style={{ color: '#EF4444' }}>
                      {report.escalations_count}
                    </td>
                    <td className={TD} style={{ maxWidth: 220 }}>
                      <TruncatedText text={report.issues} />
                    </td>
                    <td className={TD} style={{ maxWidth: 220 }}>
                      <TruncatedText text={report.observations} />
                    </td>
                    <td className={TD} style={{ maxWidth: 220 }}>
                      <TruncatedText text={report.follow_ups} />
                    </td>
                    <td
                      className={`${TD} whitespace-nowrap text-[13px]`}
                      style={{ fontFamily: 'var(--font-jetbrains-mono)', color: '#8B8F8D' }}
                    >
                      {dateFnsFormat(parseISO(report.submitted_at), 'h:mm a')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
