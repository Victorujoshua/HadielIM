export function TaskCardSkeleton() {
  return (
    <div
      className="bg-white animate-pulse"
      style={{ borderRadius: 16, boxShadow: '0 4px 12px rgba(0,0,0,0.08)', padding: 20 }}
    >
      {/* Badge row */}
      <div className="flex items-center gap-2 mb-3">
        <div className="h-5 w-20 rounded-full" style={{ background: '#F1F3F2' }} />
        <div className="h-5 w-16 rounded-full ml-auto" style={{ background: '#F1F3F2' }} />
      </div>

      {/* Title lines */}
      <div className="h-4 w-3/4 rounded" style={{ background: '#F1F3F2' }} />
      <div className="h-4 w-1/2 rounded mt-2" style={{ background: '#F1F3F2' }} />

      {/* Meta line */}
      <div className="h-3 w-2/3 rounded mt-3" style={{ background: '#F1F3F2' }} />

      {/* Divider */}
      <div className="my-4" style={{ height: 1, background: '#F1F3F2' }} />

      {/* Action buttons */}
      <div className="flex gap-2">
        <div className="h-8 w-16 rounded-lg" style={{ background: '#F1F3F2' }} />
        <div className="h-8 w-20 rounded-lg" style={{ background: '#F1F3F2' }} />
        <div className="h-8 w-16 rounded-lg" style={{ background: '#F1F3F2' }} />
      </div>
    </div>
  )
}
