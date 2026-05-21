# CLAUDE.md — Hadiel IM Ops App
> Claude Code reads this file automatically at the start of every session.
> Keep it in the project root alongside package.json.

---

## Project Summary

**Name:** Hadiel IM Ops  
**What it is:** Internal daily operations web app for the Information Management Department at Hadiel HMO (Nigeria).  
**Who uses it:** IM department team members and team lead — internal only, not public-facing.  
**Core purpose:** Replace WhatsApp coordination and manual logging with a structured task board, mail inbox, escalation tracker, and EOD reporting system.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 (App Router, TypeScript) |
| Database | Supabase (PostgreSQL + Auth + Realtime + RLS) |
| Styling | Tailwind CSS + shadcn/ui |
| Icons | Lucide React |
| Timezone | WAT — Africa/Lagos (UTC+1) via date-fns-tz |
| Hosting | Vercel |
| Email integration | Zoho Mail Outgoing Webhook → /api/webhooks/mail |

---

## Project Structure

```
hadiel-im-ops/
├── app/
│   ├── (auth)/login/              # Login page, no sidebar
│   ├── (dashboard)/
│   │   ├── layout.tsx             # Sidebar + Header shell
│   │   ├── dashboard/             # Landing page after login
│   │   ├── board/                 # Department Kanban board
│   │   ├── tasks/                 # My tasks + task detail
│   │   ├── inbox/                 # Mail inbox (Zoho webhook)
│   │   ├── escalations/           # Escalation manager
│   │   ├── reports/               # EOD submission + dept report
│   │   └── admin/                 # Team member management
│   ├── api/webhooks/mail/         # Zoho Mail inbound webhook
│   └── actions/                   # Server actions (tasks, inbox, reports, admin)
├── components/
│   ├── layout/                    # Sidebar, Header, BottomTabBar
│   ├── tasks/                     # TaskCard, TaskBoard, TaskForm, dialogs
│   ├── inbox/                     # MailInboxView, MailInboxRow, dialogs
│   ├── escalations/               # EscalationsTable, ResolveDialog
│   ├── reports/                   # EODForm, DepartmentReport
│   ├── dashboard/                 # DashboardView, StatsCards
│   ├── admin/                     # MemberTable, InviteDialog, EditRoleDialog
│   └── ui/                        # shadcn/ui + EmptyState, TaskCardSkeleton
├── lib/
│   ├── supabase/client.ts         # Browser Supabase client
│   ├── supabase/server.ts         # Server Supabase client (cookies)
│   ├── constants.ts               # TASK_TYPES, TASK_STATUSES, USER_ROLES
│   ├── types.ts                   # All TypeScript interfaces
│   ├── mail-detection.ts          # Subject keyword → task type detection
│   └── utils.ts                   # Shared helpers
├── hooks/
│   └── useTaskBoard.ts            # Realtime task board hook
├── middleware.ts                  # Auth route protection
└── CLAUDE.md                      # ← You are here
```

---

## Database Tables

| Table | Purpose |
|---|---|
| `profiles` | Team member info + role (extends auth.users) |
| `tasks` | Core task records |
| `task_logs` | Activity log per task (timestamped notes) |
| `escalations` | Escalation records linked to tasks |
| `eod_reports` | End-of-day submissions per member per day |
| `mail_inbox` | Inbound emails from Zoho Mail webhook |

**All tables have RLS enabled.** Always use the appropriate Supabase client.

---

## Supabase Client Rules

```
lib/supabase/server.ts   → Use in: server components, server actions, API routes
lib/supabase/client.ts   → Use in: client components (Realtime subscriptions only)
service role client      → Use in: /api/webhooks/mail only (no user session)
```

Never use the browser client in server components. Never expose the service role key to the client.

---

## Server Action Rules

- **All DB mutations go through server actions** — never write to Supabase from a client component directly
- All server actions live in `app/actions/` (tasks.ts, inbox.ts, reports.ts, admin.ts)
- Always call `revalidatePath()` after mutations on the affected routes
- Get current user inside server actions via `supabase.auth.getUser()` — never trust client-passed user IDs
- Return `{ success: true }` or `{ error: string }` from all actions

---

## Auth & Roles

Three roles: `member` | `team_lead` | `admin`

| Permission | member | team_lead | admin |
|---|---|---|---|
| View board, tasks, inbox | ✅ | ✅ | ✅ |
| Create task | ✅ | ✅ | ✅ |
| Assign task to others | ❌ | ✅ | ✅ |
| Convert/dismiss inbox email | ✅ | ✅ | ✅ |
| Resolve escalations | ❌ | ✅ | ✅ |
| View department EOD report | ❌ | ✅ | ✅ |
| Manage team members | ❌ | ❌ | ✅ |

Check role server-side — never rely on client-side role checks for access control.

---

## Timezone Rule

**All date logic must use WAT (Africa/Lagos, UTC+1).**

```ts
import { toZonedTime, format } from 'date-fns-tz'
const WAT = 'Africa/Lagos'
const now = toZonedTime(new Date(), WAT)
const today = format(now, 'yyyy-MM-dd', { timeZone: WAT })
```

Never use `new Date().toISOString().split('T')[0]` — this uses UTC and will produce wrong dates after 11 PM Lagos time.

---

## Design System (Hadiel Brand Guide)

### Fonts
```css
font-family: 'Inter', sans-serif;        /* all UI */
font-family: 'JetBrains Mono', monospace; /* timestamps, task IDs, activity logs */
```

### Core Colors
```
Primary green:     #00C16A   → buttons, active states, success, badges
Deep green:        #008C4F   → button hover
Page background:   #F8FAF9   → never use pure white for page bg
Card background:   #FFFFFF
Sidebar:           #111111
Text primary:      #111111
Text secondary:    #8B8F8D
Border/dividers:   #F1F3F2
```

### Status Colors
```
Pending:           #F59E0B   (amber)
In Progress:       #3B82F6   (blue)
Completed:         #22C55E   (green)
Escalated:         #EF4444   (red)
```

### Component Rules
```
Card:    white bg, border-radius 16px, box-shadow 0 4px 12px rgba(0,0,0,0.08), no border
Button:  primary → bg #00C16A, radius 12px, hover #008C4F
Input:   border 1px solid #DADADA, radius 10px, focus border #00C16A + glow rgba(0,193,106,0.15)
Sidebar active: 3px solid #00C16A left border + rgba(0,193,106,0.08) bg tint
```

Full component specs in `04-UIUXBrief.md`.

---

## Realtime Subscriptions

Supabase Realtime is enabled on: `tasks`, `escalations`, `eod_reports`, `mail_inbox`

Pattern to follow:
```ts
const channel = supabase
  .channel('channel-name')
  .on('postgres_changes', {
    event: '*',          // or 'INSERT', 'UPDATE'
    schema: 'public',
    table: 'table_name',
    filter: 'column=eq.value'   // optional
  }, (payload) => {
    // update local state
  })
  .subscribe()

// Always clean up:
return () => { supabase.removeChannel(channel) }
```

---

## Mail Inbox Integration

**Flow:** Zoho Mail → Outgoing Webhook → POST /api/webhooks/mail → mail_inbox table → Realtime → /inbox page

**Webhook route:** `app/api/webhooks/mail/route.ts`
- Validates `x-webhook-secret` header against `process.env.WEBHOOK_SECRET`
- Uses service role Supabase client (no user session)
- Detects task type via `lib/mail-detection.ts`
- Inserts into `mail_inbox`

**Zoho webhook URL (after Vercel deploy):**
`https://hadiel-im-ops.vercel.app/api/webhooks/mail`

**Subject keyword → type mapping** is in `lib/mail-detection.ts`. Update keywords there if the department's email patterns change.

---

## Carry-Forward Logic

On first board page load each day:
1. Check if any tasks exist for today in WAT
2. If not: clone yesterday's `pending` + `in_progress` tasks as new tasks with `carried_over = true`
3. Auto-log "Carried forward from [date]" in task_logs for each

Logic lives in `lib/board.ts → initializeDailyBoard()`. Called from `app/(dashboard)/board/page.tsx`.

---

## Key Environment Variables

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=        ← server only, never expose to client
WEBHOOK_SECRET=                   ← validates Zoho webhook requests
NEXT_PUBLIC_APP_URL=
```

---

## Reference Documents

All scaffold docs are in the project root or `/docs` folder:

| File | Contents |
|---|---|
| `01-PRD.md` | Product requirements, features, success metrics |
| `02-TRD.md` | Technical requirements, file structure, TypeScript types |
| `03-AppFlow.md` | User flows, state machines, navigation structure |
| `04-UIUXBrief.md` | Full design system, component specs, Hadiel brand tokens |
| `05-BackendSchema.md` | SQL tables, RLS policies, triggers, useful queries |
| `06-ImplementationPlan.md` | Phase checklists + full Claude Code prompts per session |

---

## Common Mistakes to Avoid

- ❌ Using `new Date()` for WAT date — always use `date-fns-tz`
- ❌ Using browser Supabase client in server components or actions
- ❌ Forgetting `revalidatePath()` after server actions
- ❌ Trusting client-passed user IDs — always call `supabase.auth.getUser()` server-side
- ❌ Using `toast` from shadcn — use `sonner` instead (`import { toast } from 'sonner'`)
- ❌ Inline styles — always use Tailwind utility classes
- ❌ Pure white (`#FFFFFF`) as page background — use `#F8FAF9`
- ❌ `Inter` font from system — always import from Google Fonts in `globals.css`
- ❌ Exposing `SUPABASE_SERVICE_ROLE_KEY` to client components