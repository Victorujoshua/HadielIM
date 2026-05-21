'use server'

import { revalidatePath } from 'next/cache'
import { createClient as createServiceClient } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/server'
import type { Profile } from '@/lib/types'

async function getAdminUser() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (!profile || profile.role !== 'admin') return null
  return { supabase, user }
}

// ── Update role ────────────────────────────────────────────

export async function updateMemberRole(
  memberId: string,
  role: Profile['role']
): Promise<{ error: string } | void> {
  const ctx = await getAdminUser()
  if (!ctx) return { error: 'Unauthorized' }

  const { error } = await ctx.supabase
    .from('profiles')
    .update({ role })
    .eq('id', memberId)

  if (error) return { error: error.message }
  revalidatePath('/admin')
}

// ── Toggle active status ───────────────────────────────────

export async function toggleMemberStatus(
  memberId: string,
  isActive: boolean
): Promise<{ error: string } | void> {
  const ctx = await getAdminUser()
  if (!ctx) return { error: 'Unauthorized' }

  const { error } = await ctx.supabase
    .from('profiles')
    .update({ is_active: isActive })
    .eq('id', memberId)

  if (error) return { error: error.message }
  revalidatePath('/admin')
}

// ── Invite new member ──────────────────────────────────────

export async function inviteMember(
  email: string,
  fullName: string,
  role: 'member' | 'team_lead'
): Promise<{ error: string } | { success: true }> {
  const ctx = await getAdminUser()
  if (!ctx) return { error: 'Unauthorized' }

  const adminSupabase = createServiceClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )

  const { error } = await adminSupabase.auth.admin.inviteUserByEmail(email, {
    data: { full_name: fullName, role },
    redirectTo: `${process.env.NEXT_PUBLIC_APP_URL ?? ''}/dashboard`,
  })

  if (error) return { error: error.message }

  revalidatePath('/admin')
  return { success: true }
}
