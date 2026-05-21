'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  Kanban,
  CheckSquare,
  AlertTriangle,
  FileText,
} from 'lucide-react'
import { useEscalationCount } from '@/hooks/useEscalationCount'

const TABS = [
  { href: '/dashboard',   label: 'Dashboard',  icon: LayoutDashboard },
  { href: '/board',       label: 'Board',       icon: Kanban          },
  { href: '/tasks',       label: 'Tasks',       icon: CheckSquare     },
  { href: '/escalations', label: 'Escalations', icon: AlertTriangle   },
  { href: '/reports',     label: 'Reports',     icon: FileText        },
]

export function BottomTabBar({ unreadEscalations: initial }: { unreadEscalations: number }) {
  const pathname = usePathname()
  const unread   = useEscalationCount(initial)

  return (
    <nav
      className="lg:hidden fixed bottom-0 left-0 right-0 z-40 flex bg-white"
      style={{ borderTop: '1px solid #F1F3F2' }}
    >
      {TABS.map(({ href, label, icon: Icon }) => {
        const isActive  =
          href === '/dashboard'
            ? pathname === '/dashboard'
            : pathname === href || pathname.startsWith(href + '/')
        const showBadge = href === '/escalations' && unread > 0

        return (
          <Link
            key={href}
            href={href}
            className="flex-1 flex flex-col items-center justify-center gap-0.5 py-2"
            style={{ color: isActive ? '#00C16A' : '#8B8F8D' }}
          >
            <div className="relative">
              <Icon size={20} strokeWidth={isActive ? 2 : 1.5} />
              {showBadge && (
                <span
                  className="absolute -top-1 -right-1 flex items-center justify-center font-bold text-white rounded-full leading-none"
                  style={{
                    background: '#EF4444',
                    minWidth: 14,
                    height: 14,
                    fontSize: 9,
                    padding: '0 2px',
                  }}
                >
                  {unread > 9 ? '9+' : unread}
                </span>
              )}
            </div>
            <span className="text-[10px] font-medium leading-none">{label}</span>
          </Link>
        )
      })}
    </nav>
  )
}
