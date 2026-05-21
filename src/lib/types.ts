export interface Profile {
  id: string
  full_name: string
  email: string
  role: 'member' | 'team_lead' | 'admin'
  is_active: boolean
  avatar_url?: string | null
  created_at: string
  updated_at: string
}

export interface Task {
  id: string
  title: string
  description?: string | null
  type: 'onboarding' | 'deactivation' | 'access_request' | 'bulk_email' | 'client_escalation' | 'platform_issue' | 'other'
  status: 'pending' | 'in_progress' | 'completed' | 'escalated'
  assignee_id: string
  created_by: string
  date: string             // YYYY-MM-DD, always WAT
  carried_over: boolean
  source_task_id?: string | null
  resolution_note?: string | null
  created_at: string
  updated_at: string
}

export interface TaskLog {
  id: string
  task_id: string
  note: string
  action?: string | null
  metadata?: Record<string, unknown> | null
  created_by: string
  created_at: string
}

export interface Escalation {
  id: string
  task_id: string
  reason: string
  escalated_to: string
  resolution_note?: string | null
  resolved: boolean
  created_by: string
  resolved_by?: string | null
  created_at: string
  resolved_at?: string | null
}

export interface EODReport {
  id: string
  member_id: string
  date: string
  completed_count: number
  pending_count: number
  escalations_count: number
  issues?: string | null
  observations?: string | null
  follow_ups?: string | null
  submitted_at: string
}

// Joined query type used on the board and tasks pages
export type TaskWithAssignee = Task & {
  assignee: { id: string; full_name: string }
  source:   { date: string } | null
}

// Richer join used on the task detail page
export type TaskDetail = Task & {
  assignee: { id: string; full_name: string; email: string }
  creator:  { id: string; full_name: string }
  source:   { date: string } | null
}

// task_logs row with author profile joined
export type TaskLogWithAuthor = TaskLog & {
  author: { id: string; full_name: string } | null
}

// EOD report with member profile joined — used on the department report page
export type EODReportWithMember = EODReport & {
  member: { id: string; full_name: string } | null
}

// Escalation with joined task + creator — used on the escalations page
export type EscalationWithDetails = Escalation & {
  task:    { id: string; title: string; type: Task['type'] } | null
  creator: { id: string; full_name: string } | null
}

export interface MailInboxItem {
  id: string
  sender_email: string
  sender_name?: string | null
  subject: string
  body?: string | null
  received_at: string
  detected_type: 'onboarding' | 'deactivation' | 'access_request' | 'bulk_email' | 'client_escalation' | 'platform_issue' | 'other'
  status: 'pending' | 'converted' | 'dismissed'
  converted_to?: string | null
  converted_by?: string | null
  converted_at?: string | null
  dismissed_by?: string | null
  dismissed_at?: string | null
  dismiss_reason?: string | null
  raw_payload?: Record<string, unknown> | null
  created_at: string
}
