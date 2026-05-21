'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2 } from 'lucide-react'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { TASK_TYPES } from '@/lib/constants'
import { createTask } from '@/app/actions/tasks'
import type { Profile, Task } from '@/lib/types'

// Shared Hadiel-branded trigger style — overrides shadcn defaults via twMerge
const SELECT_TRIGGER =
  'h-auto py-[13px] px-4 text-sm bg-white border border-[#DADADA] rounded-[10px] ' +
  'shadow-none ring-0 ring-offset-0 focus:ring-0 focus:outline-none ' +
  'focus:border-[#00C16A] focus:shadow-[0_0_0_3px_rgba(0,193,106,0.15)] ' +
  'data-[placeholder]:text-[#8B8F8D] text-[#111111] disabled:opacity-60'

interface TaskFormProps {
  currentProfile: Profile
  profiles: Profile[]
}

export function TaskForm({ currentProfile, profiles }: TaskFormProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  const [title, setTitle]           = useState('')
  const [type, setType]             = useState<Task['type'] | ''>('')
  const [description, setDescription] = useState('')
  const [assigneeId, setAssigneeId] = useState(
    currentProfile.role === 'member' ? currentProfile.id : ''
  )
  const [error, setError] = useState<string | null>(null)

  const isMember = currentProfile.role === 'member'
  const selectedTypeConfig = TASK_TYPES.find((t) => t.value === type) ?? null

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)

    if (!type) {
      setError('Please select a task type')
      return
    }

    startTransition(async () => {
      const result = await createTask({
        title,
        type: type as Task['type'],
        description,
        assignee_id: assigneeId,
      })
      if (result?.error) setError(result.error)
    })
  }

  return (
    <div
      className="bg-white max-w-2xl"
      style={{
        borderRadius: 16,
        boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
        padding: 32,
      }}
    >
      <form onSubmit={handleSubmit} className="space-y-6">

        {/* Title */}
        <div className="space-y-1.5">
          <label htmlFor="title" className="block text-[13px] font-medium text-[#111111]">
            Title <span className="text-[#EF4444]">*</span>
          </label>
          <input
            id="title"
            type="text"
            required
            disabled={isPending}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Onboard new staff — Adaeze Okonkwo"
            className="hadiel-input"
          />
        </div>

        {/* Task Type */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="block text-[13px] font-medium text-[#111111]">
              Task Type <span className="text-[#EF4444]">*</span>
            </label>
            {selectedTypeConfig && (
              <span
                className="text-[11px] font-semibold px-2.5 py-1 rounded-md"
                style={{
                  background: selectedTypeConfig.color,
                  color: selectedTypeConfig.textColor,
                }}
              >
                {selectedTypeConfig.label}
              </span>
            )}
          </div>
          <Select
            value={type}
            onValueChange={(val) => setType(val as Task['type'])}
            disabled={isPending}
          >
            <SelectTrigger className={SELECT_TRIGGER}>
              <SelectValue placeholder="Select a task type" />
            </SelectTrigger>
            <SelectContent>
              {TASK_TYPES.map((t) => (
                <SelectItem key={t.value} value={t.value}>
                  <span className="flex items-center gap-2.5">
                    <span
                      className="inline-block w-2 h-2 rounded-full shrink-0"
                      style={{ background: t.textColor }}
                    />
                    {t.label}
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Description */}
        <div className="space-y-1.5">
          <label htmlFor="description" className="block text-[13px] font-medium text-[#111111]">
            Description
            <span className="ml-1.5 text-[12px] font-normal text-[#8B8F8D]">(optional)</span>
          </label>
          <textarea
            id="description"
            rows={4}
            disabled={isPending}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Provide any additional context or instructions…"
            className="hadiel-input resize-y"
          />
        </div>

        {/* Assign To */}
        <div className="space-y-1.5">
          <label className="block text-[13px] font-medium text-[#111111]">
            Assign To <span className="text-[#EF4444]">*</span>
          </label>
          {isMember ? (
            /* Members are locked to themselves */
            <div
              className="hadiel-input flex items-center justify-between"
              style={{ opacity: 0.75, cursor: 'not-allowed' }}
            >
              <span className="text-sm text-[#111111]">{currentProfile.full_name}</span>
              <span className="text-[11px] text-[#8B8F8D]">Assigned to you</span>
            </div>
          ) : (
            <Select
              value={assigneeId}
              onValueChange={setAssigneeId}
              disabled={isPending}
            >
              <SelectTrigger className={SELECT_TRIGGER}>
                <SelectValue placeholder="Select a team member" />
              </SelectTrigger>
              <SelectContent>
                {profiles.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    <span className="flex items-center gap-2.5">
                      <span
                        className="inline-flex w-5 h-5 rounded-full items-center justify-center text-[10px] font-bold text-white shrink-0"
                        style={{ background: '#00C16A' }}
                      >
                        {p.full_name[0].toUpperCase()}
                      </span>
                      {p.full_name}
                      {p.id === currentProfile.id && (
                        <span className="text-[#8B8F8D] text-[11px]">(you)</span>
                      )}
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>

        {/* Error */}
        {error && (
          <p className="text-[13px] text-[#EF4444] leading-snug">{error}</p>
        )}

        {/* Actions */}
        <div className="flex gap-3 pt-2">
          <button
            type="button"
            disabled={isPending}
            onClick={() => router.push('/tasks')}
            className="flex-1 py-[13px] text-sm font-semibold text-[#4B4F4D] bg-white border border-[#DADADA] rounded-[12px] transition-colors hover:border-[#8B8F8D] hover:bg-[#F8FAF9] disabled:opacity-60 disabled:cursor-not-allowed"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isPending || !title.trim() || !type || !assigneeId}
            className="hadiel-btn-primary flex-1 flex items-center justify-center gap-2"
          >
            {isPending ? (
              <>
                <Loader2 size={15} className="animate-spin" />
                Creating…
              </>
            ) : (
              'Create Task'
            )}
          </button>
        </div>

      </form>
    </div>
  )
}
