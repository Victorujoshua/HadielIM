import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { MemberTable } from '@/components/admin/MemberTable'
import { InviteButton } from '@/components/admin/InviteMemberDialog'
import type { Profile } from '@/lib/types'

export default async function AdminPage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (!profile || profile.role !== 'admin') redirect('/dashboard')

  const { data: members } = await supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false })

  const allMembers = (members ?? []) as Profile[]

  return (
    <div>
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-[28px] font-bold text-[#111111] leading-tight">
            Team Members
          </h1>
          <p className="text-[14px] text-[#8B8F8D] mt-1">
            {allMembers.length} member{allMembers.length !== 1 ? 's' : ''}
          </p>
        </div>
        <InviteButton />
      </div>

      <MemberTable members={allMembers} currentUserId={user.id} />
    </div>
  )
}
