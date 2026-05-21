import { redirect } from 'next/navigation'
import { Toaster } from 'sonner'
import { createClient } from '@/lib/supabase/server'
import { Sidebar } from '@/components/layout/Sidebar'
import { Header } from '@/components/layout/Header'
import { BottomTabBar } from '@/components/layout/BottomTabBar'
import type { Profile } from '@/lib/types'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  if (!profile) redirect('/login')

  const { count: unreadEscalations } = await supabase
    .from('escalations')
    .select('*', { count: 'exact', head: true })
    .eq('resolved', false)

  return (
    <div className="flex h-screen bg-[#F8FAF9]">
      <Sidebar
        profile={profile as Profile}
        unreadEscalations={unreadEscalations ?? 0}
      />

      {/* Main area — offset by sidebar on lg+ */}
      <div className="flex flex-col flex-1 min-w-0 lg:ml-[240px]">
        <Header
          profile={profile as Profile}
          unreadEscalations={unreadEscalations ?? 0}
        />

        <main className="flex-1 overflow-y-auto bg-[#F8FAF9]">
          <div className="max-w-6xl mx-auto p-4 pb-24 md:p-8 md:pb-24 lg:pb-8">
            {children}
          </div>
        </main>
      </div>

      <BottomTabBar unreadEscalations={unreadEscalations ?? 0} />

      <Toaster richColors position="top-right" />
    </div>
  )
}
