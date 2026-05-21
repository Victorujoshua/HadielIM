import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { EscalationsTable } from '@/components/escalations/EscalationsTable'
import type { EscalationWithDetails, Profile } from '@/lib/types'

export default async function EscalationsPage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [
    { data: rawEscalations },
    { data: profile },
  ] = await Promise.all([
    supabase
      .from('escalations')
      .select(`
        *,
        task:tasks!task_id     ( id, title, type ),
        creator:profiles!created_by ( id, full_name )
      `)
      .order('created_at', { ascending: false }),

    supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single(),
  ])

  const escalations = (rawEscalations ?? []) as unknown as EscalationWithDetails[]
  const userRole    = (profile?.role ?? 'member') as Profile['role']

  const active   = escalations.filter((e) => !e.resolved)
  const resolved = escalations.filter((e) =>  e.resolved)

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-[28px] font-bold text-[#111111] leading-tight">
          Escalations
        </h1>
        <p className="text-[14px] text-[#8B8F8D] mt-1">
          {active.length} active · {resolved.length} resolved
        </p>
      </div>

      <EscalationsTable
        active={active}
        resolved={resolved}
        userRole={userRole}
      />
    </div>
  )
}
