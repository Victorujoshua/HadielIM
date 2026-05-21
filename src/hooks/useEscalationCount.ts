'use client'

import { useState, useEffect, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'

/**
 * Keeps the unread-escalation count live via Realtime.
 * Seeds from the server-rendered initial value; refreshes on any escalations change.
 */
export function useEscalationCount(initial: number): number {
  const [count, setCount] = useState(initial)
  // Unique channel per hook instance so Header + Sidebar don't collide
  const channelId = useRef(`esc-count-${Math.random().toString(36).slice(2)}`)

  useEffect(() => {
    const supabase = createClient()

    async function fetchCount() {
      const { count: c } = await supabase
        .from('escalations')
        .select('*', { count: 'exact', head: true })
        .eq('resolved', false)
      setCount(c ?? 0)
    }

    const channel = supabase
      .channel(channelId.current)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'escalations' },
        () => { fetchCount() }
      )
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [])

  return count
}
