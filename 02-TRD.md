# 02 — Technical Requirements Document (TRD)
## Hadiel IM Department Daily Operations App

**Version:** 1.0  
**Stack:** Next.js 14 · Supabase · Tailwind CSS · shadcn/ui

---

## 1. Tech Stack

| Layer | Technology | Justification |
|---|---|---|
| Framework | Next.js 14 (App Router) | SSR + client components, consistent with Victor's stack |
| Database | Supabase (PostgreSQL) | Auth, DB, Realtime, RLS — all-in-one |
| Auth | Supabase Auth | Email/password, server-side session handling |
| Realtime | Supabase Realtime | Live task board updates without polling |
| Styling | Tailwind CSS + shadcn/ui | Fast professional UI, accessible components |
| PDF Export | @react-pdf/renderer or browser print CSS | EOD report export |
| Hosting | Vercel | Zero-config Next.js deployment |
| Timezone | date-fns-tz (WAT/UTC+1) | Correct daily board initialization |

---

## 2. Project Structure

```
hadiel-im-ops/
├── app/
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   └── layout.tsx
│   ├── (dashboard)/
│   │   ├── layout.tsx               # Sidebar + header shell
│   │   ├── dashboard/page.tsx       # Stats overview
│   │   ├── board/page.tsx           # Daily task board
│   │   ├── tasks/
│   │   │   ├── page.tsx             # My tasks view
│   │   │   ├── [id]/page.tsx        # Task detail + activity log
│   │   │   └── new/page.tsx         # Create task form
│   │   ├── escalations/page.tsx     # Escalation manager
│   │   ├── reports/
│   │   │   ├── page.tsx             # EOD submission + history
│   │   │   └── [date]/page.tsx      # Department report for a given day
│   │   └── admin/
│   │       ├── page.tsx             # Team member management
│   │       └── members/[id]/page.tsx
├── components/
│   ├── tasks/
│   │   ├── TaskCard.tsx
│   │   ├── TaskBoard.tsx
│   │   ├── TaskForm.tsx
│   │   ├── TaskActivityLog.tsx
│   │   └── TaskStatusBadge.tsx
│   ├── escalations/
│   │   ├── EscalationBadge.tsx
│   │   └── EscalationForm.tsx
│   ├── reports/
│   │   ├── EODForm.tsx
│   │   ├── DepartmentReport.tsx
│   │   └── ReportExport.tsx
│   ├── dashboard/
│   │   └── StatsCards.tsx
│   └── ui/                          # shadcn/ui components
├── lib/
│   ├── supabase/
│   │   ├── client.ts                # Browser client
│   │   ├── server.ts                # Server client (cookies)
│   │   └── middleware.ts
│   ├── types.ts                     # Shared TypeScript types
│   ├── constants.ts                 # Task types, statuses, roles
│   └── utils.ts
├── middleware.ts                    # Auth route protection
└── supabase/
    └── migrations/                  # SQL migration files
```

---

## 3. Authentication & Authorization

### Auth Flow
- Supabase Auth with email/password
- Session managed via SSR cookies (Next.js middleware)
- Protected routes: all `/dashboard/*` routes require authenticated session
- Redirect unauthenticated users to `/login`

### Role-Based Access Control

| Permission | Member | Team Lead | Admin |
|---|---|---|---|
| View all tasks on board | ✅ | ✅ | ✅ |
| Create task | ✅ | ✅ | ✅ |
| Assign task to others | ❌ | ✅ | ✅ |
| Escalate task | ✅ | ✅ | ✅ |
| Submit EOD report | ✅ | ✅ | ✅ |
| View department report | ❌ | ✅ | ✅ |
| Manage team members | ❌ | ❌ | ✅ |
| View all member reports | ❌ | ✅ | ✅ |

Roles stored in `profiles.role` column. Checked server-side via Supabase RLS policies and middleware.

---

## 4. Realtime Architecture

Supabase Realtime subscriptions used on:
- **Task Board page** — subscribes to `tasks` table changes for today's date
- **Escalations page** — subscribes to `escalations` table inserts
- **Dashboard** — subscribes to aggregate task status changes

Implementation pattern:
```ts
const channel = supabase
  .channel('tasks-today')
  .on('postgres_changes', {
    event: '*',
    schema: 'public',
    table: 'tasks',
    filter: `date=eq.${today}`
  }, (payload) => {
    // Update local state
  })
  .subscribe()
```

---

## 5. Daily Board Initialization

A server-side function runs on first board page load each day:
1. Check if tasks exist for today's date
2. If not: query yesterday's `Pending` + `In Progress` tasks
3. Clone them as new tasks with `carried_over: true` and status reset to `Pending`
4. New day's board is ready

No cron job needed — lazy initialization on first page load.

---

## 6. EOD Report Generation

- Member submits EOD form → writes to `eod_reports` table
- Department report page queries all member submissions for a given date
- Aggregates: total tasks completed (sum), total pending, total escalated, all member notes
- Print-optimized CSS (`@media print`) used for export — no external PDF lib required in v1.0

---

## 7. Environment Variables

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
NEXT_PUBLIC_APP_URL=
```

---

## 8. Performance & Constraints

- Target: < 2s page load on standard office broadband
- Supabase free tier: 500MB DB, 2GB bandwidth — sufficient for < 20 users
- No image optimization needed in v1.0
- Mobile-responsive but desktop-primary (office use)
- WAT timezone (UTC+1) applied to all date logic via `date-fns-tz`

---

## 9. TypeScript Types (Core)

```ts
type TaskType = 
  'onboarding' | 'deactivation' | 'access_request' | 
  'bulk_email' | 'client_escalation' | 'platform_issue' | 'other'

type TaskStatus = 'pending' | 'in_progress' | 'completed' | 'escalated'

type UserRole = 'member' | 'team_lead' | 'admin'

interface Task {
  id: string
  title: string
  type: TaskType
  status: TaskStatus
  assignee_id: string
  created_by: string
  date: string           // YYYY-MM-DD
  carried_over: boolean
  notes?: string
  created_at: string
  updated_at: string
}

interface TaskLog {
  id: string
  task_id: string
  note: string
  action: string
  created_by: string
  created_at: string
}

interface Escalation {
  id: string
  task_id: string
  reason: string
  escalated_to: string
  resolved: boolean
  created_by: string
  created_at: string
}

interface EODReport {
  id: string
  member_id: string
  date: string
  completed_count: number
  pending_count: number
  escalations_count: number
  issues: string
  observations: string
  submitted_at: string
}
```
