'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { AlertTriangle } from 'lucide-react'

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="flex items-center justify-center min-h-[400px]">
      <div
        className="bg-white text-center px-10 py-12"
        style={{ borderRadius: 16, boxShadow: '0 4px 12px rgba(0,0,0,0.08)', maxWidth: 440, width: '100%' }}
      >
        <AlertTriangle
          size={44}
          strokeWidth={1.5}
          className="mx-auto mb-4"
          style={{ color: '#EF4444' }}
        />
        <h2 className="text-[20px] font-bold text-[#111111] mb-2">
          Something went wrong
        </h2>
        <p className="text-[14px] text-[#8B8F8D] mb-6">
          An unexpected error occurred. You can try again or go back to the dashboard.
        </p>

        {process.env.NODE_ENV === 'development' && error.message && (
          <p
            className="text-[12px] text-[#EF4444] mb-6 text-left px-3 py-2 rounded-lg"
            style={{ background: '#FEE2E2', fontFamily: 'var(--font-jetbrains-mono)' }}
          >
            {error.message}
          </p>
        )}

        <div className="flex items-center justify-center gap-3">
          <button
            onClick={reset}
            className="hadiel-btn-primary"
            style={{ padding: '10px 20px', fontSize: 14, borderRadius: 10 }}
          >
            Try again
          </button>
          <Link
            href="/dashboard"
            className="px-5 py-2.5 text-[14px] font-semibold text-[#4B4F4D] bg-white border border-[#DADADA] rounded-[10px] hover:bg-[#F8FAF9] transition-colors"
          >
            Go to Dashboard
          </Link>
        </div>
      </div>
    </div>
  )
}
