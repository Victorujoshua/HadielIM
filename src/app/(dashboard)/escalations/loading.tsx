const TH = 'px-4 py-3'

export default function EscalationsLoading() {
  return (
    <div>
      {/* Header skeleton */}
      <div className="flex items-start justify-between mb-8 animate-pulse">
        <div>
          <div className="h-8 w-36 rounded-lg" style={{ background: '#F1F3F2' }} />
          <div className="h-4 w-52 rounded mt-2" style={{ background: '#F1F3F2' }} />
        </div>
      </div>

      {/* Tabs skeleton */}
      <div className="flex gap-1 mb-5 animate-pulse">
        <div className="h-9 w-28 rounded-md" style={{ background: '#F1F3F2' }} />
        <div className="h-9 w-28 rounded-md" style={{ background: '#F1F3F2' }} />
      </div>

      {/* Table skeleton */}
      <div
        className="bg-white overflow-hidden"
        style={{ borderRadius: 16, boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}
      >
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr style={{ background: '#F8FAF9' }}>
                {['Task', 'Type', 'Reason', 'Escalated To', 'Raised By', 'Time', 'Status', 'Action'].map((h) => (
                  <th key={h} className={`${TH} text-left text-[11px] font-semibold uppercase tracking-wide text-[#8B8F8D] whitespace-nowrap`}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: 4 }).map((_, i) => (
                <tr key={i} className="border-t border-[#F1F3F2] animate-pulse">
                  <td className={TH}><div className="h-4 w-32 rounded" style={{ background: '#F1F3F2' }} /></td>
                  <td className={TH}><div className="h-5 w-20 rounded-full" style={{ background: '#F1F3F2' }} /></td>
                  <td className={TH}><div className="h-4 w-40 rounded" style={{ background: '#F1F3F2' }} /></td>
                  <td className={TH}><div className="h-4 w-24 rounded" style={{ background: '#F1F3F2' }} /></td>
                  <td className={TH}><div className="h-4 w-24 rounded" style={{ background: '#F1F3F2' }} /></td>
                  <td className={TH}><div className="h-4 w-14 rounded" style={{ background: '#F1F3F2' }} /></td>
                  <td className={TH}><div className="h-5 w-20 rounded-full" style={{ background: '#F1F3F2' }} /></td>
                  <td className={TH}><div className="h-7 w-16 rounded-lg" style={{ background: '#F1F3F2' }} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
