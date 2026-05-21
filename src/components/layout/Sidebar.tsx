'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  Kanban,
  CheckSquare,
  AlertTriangle,
  FileText,
  Users,
  LogOut,
  Inbox,
} from 'lucide-react'
import { signOut } from '@/app/actions/auth'
import { useEscalationCount } from '@/hooks/useEscalationCount'
import type { Profile } from '@/lib/types'

interface NavItem {
  href: string
  label: string
  icon: React.ElementType
  adminOnly?: boolean
  badge?: number
}

const NAV_ITEMS: NavItem[] = [
  { href: '/dashboard',   label: 'Dashboard',   icon: LayoutDashboard },
  { href: '/board',       label: 'Board',        icon: Kanban          },
  { href: '/tasks',       label: 'My Tasks',     icon: CheckSquare     },
  { href: '/inbox',       label: 'Mail Inbox',   icon: Inbox           },
  { href: '/escalations', label: 'Escalations',  icon: AlertTriangle   },
  { href: '/reports',     label: 'Reports',      icon: FileText        },
  { href: '/admin',       label: 'Admin',        icon: Users, adminOnly: true },
]

const ROLE_LABELS: Record<Profile['role'], string> = {
  member:    'Member',
  team_lead: 'Team Lead',
  admin:     'Admin',
}

function getInitials(name: string) {
  return name
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

interface SidebarProps {
  profile: Profile
  unreadEscalations: number
}

export function Sidebar({ profile, unreadEscalations: initialCount }: SidebarProps) {
  const pathname = usePathname()
  const unreadEscalations = useEscalationCount(initialCount)

  const visibleItems = NAV_ITEMS.filter(
    (item) => !item.adminOnly || profile.role === 'admin'
  )

  return (
    <aside
      className="sidebar fixed top-0 left-0 h-screen hidden lg:flex flex-col z-40 shrink-0"
      style={{ width: 240, background: '#111111' }}
    >
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-6 py-6 shrink-0">
        <div
          className="w-7 h-7 rounded-md flex items-center justify-center shrink-0"
          style={{ background: '#00C16A' }}
        >
          <span className="text-white font-bold text-xs leading-none">H</span>
        </div>
        <span
          className="text-white font-bold text-[18px] tracking-tight"
          style={{ fontFamily: 'var(--font-inter)' }}
        >
          Hadiel IM
        </span>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 space-y-0.5 overflow-y-auto">
        {visibleItems.map((item) => {
          const isActive =
            item.href === '/dashboard'
              ? pathname === '/dashboard'
              : pathname === item.href || pathname.startsWith(item.href + '/')
          const Icon = item.icon
          const showBadge = item.href === '/escalations' && unreadEscalations > 0

          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-[14px] font-medium transition-all relative group"
              style={{
                color: isActive ? '#00C16A' : 'rgba(255,255,255,0.85)',
                background: isActive ? 'rgba(0,193,106,0.08)' : 'transparent',
                borderLeft: isActive ? '3px solid #00C16A' : '3px solid transparent',
              }}
              onMouseEnter={(e) => {
                if (!isActive) {
                  e.currentTarget.style.background = 'rgba(255,255,255,0.06)'
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive) {
                  e.currentTarget.style.background = 'transparent'
                }
              }}
            >
              <Icon
                size={18}
                strokeWidth={1.5}
                className="shrink-0"
              />
              <span className="flex-1">{item.label}</span>
              {showBadge && (
                <span
                  className="text-[11px] font-bold text-white px-1.5 py-0.5 rounded-full leading-none"
                  style={{ background: '#EF4444', minWidth: 18, textAlign: 'center' }}
                >
                  {unreadEscalations > 99 ? '99+' : unreadEscalations}
                </span>
              )}
            </Link>
          )
        })}
      </nav>

      {/* User section */}
      <div
        className="px-4 py-4 shrink-0"
        style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }}
      >
        <div className="flex items-center gap-3 mb-3">
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-xs font-bold text-white"
            style={{ background: '#00C16A' }}
          >
            {getInitials(profile.full_name)}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[14px] font-medium text-white truncate leading-tight">
              {profile.full_name}
            </p>
            <span
              className="inline-block mt-0.5 text-[11px] font-medium text-white px-2 py-0.5 rounded-full leading-none"
              style={{ background: '#00C16A' }}
            >
              {ROLE_LABELS[profile.role]}
            </span>
          </div>
        </div>

        <button
          onClick={() => signOut()}
          className="flex items-center gap-2 w-full px-3 py-2 rounded-lg text-[13px] font-medium transition-colors"
          style={{ color: 'rgba(255,255,255,0.55)' }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'rgba(255,255,255,0.06)'
            e.currentTarget.style.color = 'rgba(255,255,255,0.85)'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'transparent'
            e.currentTarget.style.color = 'rgba(255,255,255,0.55)'
          }}
        >
          <LogOut size={15} strokeWidth={1.5} />
          Sign out
        </button>
      </div>
    </aside>
  )
}
