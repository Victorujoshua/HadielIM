'use client'

import { useState, useTransition } from 'react'
import { toast } from 'sonner'
import { CheckCircle2, Clock, AlertTriangle } from 'lucide-react'
import { submitEODReport } from '@/app/actions/reports'

interface EODFormProps {
  completedCount:   number
  pendingCount:     number
  escalationsCount: number
  date:             string
}

const CHIPS = [
  { icon: CheckCircle2, label: 'Completed',  key: 'completedCount'   as const },
  { icon: Clock,        label: 'Pending',    key: 'pendingCount'     as const },
  { icon: AlertTriangle,label: 'Escalated',  key: 'escalationsCount' as const },
]

export function EODForm({ completedCount, pendingCount, escalationsCount, date }: EODFormProps) {
  const counts = { completedCount, pendingCount, escalationsCount }

  const [issues,       setIssues]       = useState('')
  const [observations, setObservations] = useState('')
  const [followUps,    setFollowUps]    = useState('')
  const [isPending, startTransition]    = useTransition()

  function handleSubmit() {
    startTransition(async () => {
      const result = await submitEODReport({
        completedCount,
        pendingCount,
        escalationsCount,
        issues,
        observations,
        followUps,
      })
      if ('error' in result) {
        toast.error(result.error)
      } else {
        toast.success('EOD report submitted')
      }
    })
  }

  return (
    <div
      className="bg-white"
      style={{ borderRadius: 16, boxShadow: '0 4px 12px rgba(0,0,0,0.08)', padding: 32 }}
    >
      {/* Heading */}
      <div className="mb-6">
        <h2 className="text-[22px] font-bold text-[#111111] leading-tight">
          End of Day Report
        </h2>
        <p className="text-[14px] text-[#8B8F8D] mt-1">{date}</p>
      </div>

      {/* Stat chips */}
      <p className="text-[12px] font-semibold uppercase tracking-wide text-[#8B8F8D] mb-3">
        Today&apos;s Summary
      </p>
      <div className="grid grid-cols-3 gap-3 mb-6">
        {CHIPS.map(({ icon: Icon, label, key }) => (
          <div
            key={key}
            className="flex flex-col items-center text-center rounded-xl"
            style={{ border: '1px solid #00C16A', padding: '12px 16px' }}
          >
            <Icon size={16} strokeWidth={2} className="mb-1.5" style={{ color: '#00C16A' }} />
            <span
              className="font-bold leading-none"
              style={{ fontSize: 24, color: '#00C16A' }}
            >
              {counts[key]}
            </span>
            <span
              className="mt-1 font-normal"
              style={{ fontSize: 12, color: '#8B8F8D' }}
            >
              {label}
            </span>
          </div>
        ))}
      </div>

      {/* Divider */}
      <div className="mb-6" style={{ height: 1, background: '#F1F3F2' }} />

      {/* Text fields */}
      <div className="space-y-5">
        <div>
          <label className="block text-[13px] font-medium text-[#4B4F4D] mb-1.5">
            Issues Encountered
          </label>
          <textarea
            className="hadiel-input resize-none"
            rows={3}
            placeholder="Describe any issues or blockers you faced today..."
            value={issues}
            onChange={(e) => setIssues(e.target.value)}
          />
        </div>

        <div>
          <label className="block text-[13px] font-medium text-[#4B4F4D] mb-1.5">
            Observations
          </label>
          <textarea
            className="hadiel-input resize-none"
            rows={3}
            placeholder="Any operational notes or patterns you noticed..."
            value={observations}
            onChange={(e) => setObservations(e.target.value)}
          />
        </div>

        <div>
          <label className="block text-[13px] font-medium text-[#4B4F4D] mb-1.5">
            Follow-ups Required
          </label>
          <textarea
            className="hadiel-input resize-none"
            rows={3}
            placeholder="List any tasks or actions that need follow-up tomorrow..."
            value={followUps}
            onChange={(e) => setFollowUps(e.target.value)}
          />
        </div>
      </div>

      {/* Submit */}
      <button
        type="button"
        onClick={handleSubmit}
        disabled={isPending}
        className="hadiel-btn-primary w-full mt-8 disabled:opacity-60"
        style={{ borderRadius: 12, padding: '14px 20px', fontSize: 15 }}
      >
        {isPending ? 'Submitting…' : 'Submit EOD Report'}
      </button>
    </div>
  )
}
