import { TaskCardSkeleton } from '@/components/ui/TaskCardSkeleton'

export default function TasksLoading() {
  return (
    <div>
      {/* Header skeleton */}
      <div className="flex items-start justify-between mb-8 animate-pulse">
        <div>
          <div className="h-8 w-28 rounded-lg" style={{ background: '#F1F3F2' }} />
          <div className="h-4 w-48 rounded mt-2" style={{ background: '#F1F3F2' }} />
        </div>
        <div className="h-10 w-28 rounded-xl" style={{ background: '#F1F3F2' }} />
      </div>

      <div className="space-y-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <TaskCardSkeleton key={i} />
        ))}
      </div>
    </div>
  )
}
