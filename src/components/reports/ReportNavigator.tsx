'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { format as dateFnsFormat, parseISO } from 'date-fns'

interface ReportNavigatorProps {
  today:        string   // WAT YYYY-MM-DD
  archiveDates: string[] // distinct dates with ≥1 report, ordered desc
}

function prevDay(dateStr: string): string {
  const d = new Date(dateStr + 'T12:00:00Z')
  d.setUTCDate(d.getUTCDate() - 1)
  return d.toISOString().split('T')[0]
}

export function ReportNavigator({ today, archiveDates }: ReportNavigatorProps) {
  const [selected, setSelected] = useState(today)
  const yesterday = prevDay(today)

  // Up to 7 historical dates that have reports, excluding today
  const archive = archiveDates.filter((d) => d !== today).slice(0, 7)

  return (
    <div className="space-y-5">
      {/* Date picker row */}
      <div className="flex gap-2 items-end">
        <div className="flex-1">
          <label className="block text-[13px] font-medium text-[#4B4F4D] mb-1.5">
            Select date
          </label>
          <input
            type="date"
            className="hadiel-input"
            value={selected}
            max={today}
            onChange={(e) => setSelected(e.target.value)}
          />
        </div>
        <Link
          href={`/reports/${selected}`}
          className="hadiel-btn-primary inline-flex items-center gap-1.5 shrink-0"
          style={{ padding: '13px 16px', borderRadius: 10, fontSize: 14 }}
        >
          View Report
          <ArrowRight size={14} strokeWidth={2.5} />
        </Link>
      </div>

      {/* Quick nav */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[12px] font-semibold uppercase tracking-wide text-[#8B8F8D]">
          Quick:
        </span>
        <Link
          href={`/reports/${yesterday}`}
          className="text-[13px] font-medium text-[#00C16A] hover:underline"
        >
          Yesterday
        </Link>
      </div>

      {/* Archive list */}
      {archive.length > 0 && (
        <div>
          <p className="text-[12px] font-semibold uppercase tracking-wide text-[#8B8F8D] mb-2">
            Recent Reports
          </p>
          <div className="flex flex-wrap gap-2">
            {archive.map((date) => (
              <Link
                key={date}
                href={`/reports/${date}`}
                className="text-[13px] px-3 py-1.5 rounded-lg border border-[#DADADA] text-[#4B4F4D] transition-colors hover:border-[#00C16A] hover:text-[#00C16A]"
              >
                {dateFnsFormat(parseISO(date), 'EEE, d MMM')}
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
