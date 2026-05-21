import { useState, useEffect, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import { watToday } from '@/lib/board'
import type { Task, TaskWithAssignee, Profile } from '@/lib/types'

type ProfileSlim = Pick<Profile, 'id' | 'full_name'>

/**
 * Manages the board's task state and Supabase Realtime subscription.
 *
 * The subscription is established once on mount. Profiles are accessed via
 * a ref so the effect never needs to re-run when the profiles list changes.
 */
export function useTaskBoard(
  initialTasks: TaskWithAssignee[],
  profiles: ProfileSlim[]
): { tasks: TaskWithAssignee[]; isLoading: boolean } {
  const [tasks, setTasks] = useState<TaskWithAssignee[]>(initialTasks)

  // Keep a stable ref so the INSERT/UPDATE handlers always see fresh profiles
  const profilesRef = useRef(profiles)
  profilesRef.current = profiles

  useEffect(() => {
    const supabase = createClient()
    const today = watToday()

    function withAssignee(
      raw: Task,
      existingSource?: TaskWithAssignee['source']
    ): TaskWithAssignee {
      const match = profilesRef.current.find((p) => p.id === raw.assignee_id)
      return {
        ...raw,
        assignee: match
          ? { id: match.id, full_name: match.full_name }
          : { id: raw.assignee_id, full_name: 'Unknown' },
        // Preserve joined source date if we already have it; new tasks have null
        source: existingSource ?? null,
      }
    }

    const channel = supabase
      .channel('board-tasks')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'tasks',
          filter: `date=eq.${today}`,
        },
        (payload) => {
          const raw = payload.new as Task
          setTasks((prev) => [...prev, withAssignee(raw)])
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'tasks',
          filter: `date=eq.${today}`,
        },
        (payload) => {
          const raw = payload.new as Task
          setTasks((prev) =>
            prev.map((existing) =>
              existing.id === raw.id
                ? withAssignee(raw, existing.source)
                : existing
            )
          )
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, []) // intentional empty deps: subscribe once, read profiles via ref

  return { tasks, isLoading: false }
}
