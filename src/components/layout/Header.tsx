'use client'

import { useState, useEffect } from 'react'
import { usePathname } from 'next/navigation'
import { Bell } from 'lucide-react'
import { toZonedTime, format } from 'date-fns-tz'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { signOut } from '@/app/actions/auth'
import { useEscalationCount } from '@/hooks/useEscalationCount'
import type { Profile } from '@/lib/types'

const WAT = 'Africa/Lagos'

const ROUTE_TITLES: Record<string, string> = {
  '/dashboard':   'Dashboard',
  '/board':       'Department Board',
  '/tasks':       'My Tasks',
  '/inbox':       'Mail Inbox',
  '/escalations': 'Escalations',
  '/reports':     'Reports',
  '/admin':       'Admin',
}

function getPageTitle(pathname: string): string {
  // Exact match first
  if (ROUTE_TITLES[pathname]) return ROUTE_TITLES[pathname]
  // Prefix match for nested routes (e.g. /tasks/[id])
  for (const route of Object.keys(ROUTE_TITLES)) {
    if (pathname.startsWith(route + '/')) return ROUTE_TITLES[route]
  }
  return 'Hadiel IM'
}

function getInitials(name: string) {
  return name
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

interface HeaderProps {
  profile: Profile
  unreadEscalations: number
}

export function Header({ profile, unreadEscalations: initialCount }: HeaderProps) {
  const pathname = usePathname()
  const unreadEscalations = useEscalationCount(initialCount)
  const [time, setTime] = useState('')
  const [date, setDate] = useState('')

  useEffect(() => {
    function tick() {
      const now = toZonedTime(new Date(), WAT)
      setTime(format(now, 'HH:mm:ss', { timeZone: WAT }))
      setDate(format(now, 'EEE, d MMM', { timeZone: WAT }))
    }
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [])

  const pageTitle = getPageTitle(pathname)

  return (
    <header
      className="header h-16 flex items-center px-8 gap-4 shrink-0 bg-white"
      style={{ borderBottom: '1px solid #F1F3F2' }}
    >
      {/* Page title */}
      <h1
        className="flex-1 text-[18px] font-semibold text-[#111111] leading-none"
      >
        {pageTitle}
      </h1>

      {/* Right side */}
      <div className="flex items-center gap-4">
        {/* WAT clock */}
        {time && (
          <div className="text-right leading-tight">
            <span
              className="block text-[14px] text-[#8B8F8D]"
              style={{ fontFamily: 'var(--font-jetbrains-mono)' }}
            >
              {time} <span className="text-[11px] text-[#8B8F8D] opacity-70">WAT</span>
            </span>
            <span className="block text-[11px] text-[#8B8F8D] opacity-70">
              {date}
            </span>
          </div>
        )}

        {/* Bell */}
        <button className="relative p-1.5 rounded-lg transition-colors hover:bg-[#F1F3F2]">
          <Bell size={20} strokeWidth={1.5} className="text-[#8B8F8D]" />
          {unreadEscalations > 0 && (
            <span
              className="absolute -top-0.5 -right-0.5 flex items-center justify-center text-[10px] font-bold text-white rounded-full leading-none"
              style={{
                background: '#EF4444',
                minWidth: 16,
                height: 16,
                padding: '0 3px',
              }}
            >
              {unreadEscalations > 99 ? '99+' : unreadEscalations}
            </span>
          )}
        </button>

        {/* Avatar dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              className="w-9 h-9 rounded-full flex items-center justify-center text-[13px] font-bold text-white focus:outline-none focus:ring-2 focus:ring-[#00C16A] focus:ring-offset-1"
              style={{ background: '#00C16A' }}
            >
              {getInitials(profile.full_name)}
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <div className="px-3 py-2">
              <p className="text-[13px] font-medium text-[#111111] truncate">
                {profile.full_name}
              </p>
              <p className="text-[12px] text-[#8B8F8D] truncate">{profile.email}</p>
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="cursor-pointer text-[13px]">
              My Profile
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              className="cursor-pointer text-[13px] text-[#EF4444] focus:text-[#EF4444]"
              onClick={() => signOut()}
            >
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
