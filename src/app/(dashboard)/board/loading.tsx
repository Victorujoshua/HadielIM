import { TaskCardSkeleton } from '@/components/ui/TaskCardSkeleton'

const COLS = [
  { label: 'Pending',     bg: '#FEF9C3' },
  { label: 'In Progress', bg: '#DBEAFE' },
  { label: 'Completed',   bg: '#DCFCE7' },
  { label: 'Escalated',   bg: '#FEE2E2' },
]

export default function BoardLoading() {
  return (
    <div>
      {/* Header skeleton */}
      <div className="flex items-start justify-between mb-8 animate-pulse">
        <div>
          <div className="h-8 w-48 rounded-lg" style={{ background: '#F1F3F2' }} />
          <div className="h-4 w-32 rounded mt-2" style={{ background: '#F1F3F2' }} />
        </div>
      </div>

      {/* Filter bar skeleton */}
      <div className="flex gap-2 mb-6 animate-pulse">
        <div className="h-9 w-36 rounded-lg" style={{ background: '#F1F3F2' }} />
        <div className="h-9 w-36 rounded-lg" style={{ background: '#F1F3F2' }} />
      </div>

      {/* Column skeletons */}
      <div className="flex gap-4 overflow-x-auto pb-4">
        {COLS.map(({ label, bg }) => (
          <div key={label} className="flex flex-col shrink-0" style={{ minWidth: 280, flex: '0 0 280px' }}>
            {/* Column header */}
            <div
              className="flex items-center gap-2 px-3 py-2.5 rounded-t-[12px] animate-pulse"
              style={{ background: bg }}
            >
              <div className="w-2 h-2 rounded-full" style={{ background: 'rgba(0,0,0,0.12)' }} />
              <div className="h-3 w-20 rounded" style={{ background: 'rgba(0,0,0,0.10)' }} />
            </div>
            {/* Cards */}
            <div
              className="flex flex-col gap-3 p-3 rounded-b-[12px]"
              style={{ background: bg }}
            >
              {Array.from({ length: 3 }).map((_, i) => (
                <TaskCardSkeleton key={i} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
