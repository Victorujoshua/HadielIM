export const TASK_TYPES = [
  { value: 'onboarding',        label: 'Onboarding',        color: '#E8F5E9', textColor: '#2E7D32' },
  { value: 'deactivation',      label: 'Deactivation',      color: '#FFEBEE', textColor: '#C62828' },
  { value: 'access_request',    label: 'Access Request',    color: '#E3F2FD', textColor: '#1565C0' },
  { value: 'bulk_email',        label: 'Bulk Email',        color: '#F3E5F5', textColor: '#6A1B9A' },
  { value: 'client_escalation', label: 'Client Escalation', color: '#FFF3E0', textColor: '#E65100' },
  { value: 'platform_issue',    label: 'Platform Issue',    color: '#FCE4EC', textColor: '#880E4F' },
  { value: 'other',             label: 'Other',             color: '#F5F5F5', textColor: '#424242' },
] as const

export const TASK_STATUSES = [
  { value: 'pending',     label: 'Pending',     color: '#F59E0B' },
  { value: 'in_progress', label: 'In Progress', color: '#3B82F6' },
  { value: 'completed',   label: 'Completed',   color: '#00C16A' },
  { value: 'escalated',   label: 'Escalated',   color: '#EF4444' },
] as const

export const USER_ROLES = [
  { value: 'member',    label: 'Member'    },
  { value: 'team_lead', label: 'Team Lead' },
  { value: 'admin',     label: 'Admin'     },
] as const

export type TaskTypeValue   = typeof TASK_TYPES[number]['value']
export type TaskStatusValue = typeof TASK_STATUSES[number]['value']
export type UserRoleValue   = typeof USER_ROLES[number]['value']
