import { redirect } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { TaskForm } from '@/components/tasks/TaskForm'
import type { Profile } from '@/lib/types'

export default async function NewTaskPage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [{ data: currentProfile }, { data: profiles }] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user.id).single(),
    supabase.from('profiles').select('*').eq('is_active', true).order('full_name'),
  ])

  if (!currentProfile) redirect('/login')

  return (
    <div>
      {/* Back link */}
      <Link
        href="/tasks"
        className="inline-flex items-center gap-1.5 text-[13px] text-[#8B8F8D] hover:text-[#111111] transition-colors mb-6"
      >
        <ArrowLeft size={14} strokeWidth={2} />
        Back to My Tasks
      </Link>

      <h1 className="text-[28px] font-bold text-[#111111] mb-8">New Task</h1>

      <TaskForm
        currentProfile={currentProfile as Profile}
        profiles={(profiles as Profile[]) ?? []}
      />
    </div>
  )
}
