# 06 — Implementation Plan
## Hadiel IM Department Daily Operations App

**Stack:** Next.js 14 · Supabase · Tailwind CSS · shadcn/ui  
**Estimated Total:** ~15–18 hours with Claude Code  
**Build Mode:** Solo, Claude Code as primary pair  
**Design:** Hadiel brand guide (Inter font, #00C16A primary green, #F8FAF9 background)

---

> **How to use this file:**
> Each sub-section has a checklist and a full Claude Code prompt ready to paste.
> Paste the prompt at the start of each new session. Keep `02-TRD.md`, `04-UIUXBrief.md`, and `05-BackendSchema.md` open as reference files in your Claude Code project.

---

## Phase 1 — Foundation

### Session 1.1 — Project Setup & Dependencies

**Checklist:**
- [ ] Scaffold Next.js 14 app
- [ ] Install all dependencies
- [ ] Configure environment variables
- [ ] Configure Supabase client files
- [ ] Set up Tailwind + shadcn

**Claude Code Prompt:**
```
You are building an internal operations web app for the Information Management department of Hadiel HMO, a Nigerian healthcare company.

Stack: Next.js 14 (App Router), TypeScript, Supabase, Tailwind CSS, shadcn/ui.

## Step 1: Scaffold the project
Run:
npx create-next-app@latest hadiel-im-ops --typescript --tailwind --app --src-dir --import-alias "@/*"

## Step 2: Install dependencies
cd hadiel-im-ops
npm install @supabase/supabase-js @supabase/ssr
npm install date-fns date-fns-tz
npm install lucide-react
npx shadcn@latest init
npx shadcn@latest add button badge card dialog textarea input label select separator skeleton sonner avatar dropdown-menu tabs table tooltip

## Step 3: Create .env.local
NEXT_PUBLIC_SUPABASE_URL=<to be filled>
NEXT_PUBLIC_SUPABASE_ANON_KEY=<to be filled>
SUPABASE_SERVICE_ROLE_KEY=<to be filled>
NEXT_PUBLIC_APP_URL=http://localhost:3000

## Step 4: Create lib/supabase/client.ts
Browser Supabase client using createBrowserClient from @supabase/ssr.

## Step 5: Create lib/supabase/server.ts
Server Supabase client using createServerClient from @supabase/ssr with cookies() from next/headers.

## Step 6: Create lib/constants.ts
Export:
- TASK_TYPES array with values: onboarding, deactivation, access_request, bulk_email, client_escalation, platform_issue, other — each with label, color (bg hex), textColor (hex)
- TASK_STATUSES array with values: pending, in_progress, completed, escalated — each with label, color hex
- USER_ROLES array: member, team_lead, admin — each with label

## Step 7: Create lib/types.ts
Export all TypeScript interfaces: Task, TaskLog, Escalation, EODReport, Profile — matching the schema in 05-BackendSchema.md

## Step 8: Update globals.css
Add Hadiel CSS variables:
--primary-green: #00C16A
--deep-green: #008C4F
--accent-green: #35D68A
--off-white: #F8FAF9
--light-gray: #F1F3F2
--medium-gray: #8B8F8D
--dark-gray: #4B4F4D
--text-primary: #111111
--radius-sm: 8px; --radius-md: 12px; --radius-lg: 16px

Also update shadcn --primary to HSL equivalent of #00C16A (156 100% 38%).

Import Google Fonts: Inter (400,500,600,700) + JetBrains Mono (400).
Set body font-family to Inter.
Set background to #F8FAF9.

Do not build any pages yet. Stop after confirming the project compiles with no errors.
```

---

### Session 1.2 — Supabase Schema

**Checklist:**
- [ ] Create Supabase project
- [ ] Run full SQL schema from `05-BackendSchema.md`
- [ ] Enable Realtime on tasks, escalations, eod_reports
- [ ] Create initial admin user

**Claude Code Prompt:**
```
I need you to generate the complete SQL migration file for the Hadiel IM Ops app.

Create the file at: supabase/migrations/001_initial_schema.sql

Include ALL of the following in order:

1. profiles table
   - id UUID PK references auth.users
   - full_name TEXT NOT NULL
   - email TEXT NOT NULL
   - role TEXT DEFAULT 'member' CHECK IN ('member','team_lead','admin')
   - is_active BOOLEAN DEFAULT true
   - avatar_url TEXT
   - created_at, updated_at TIMESTAMPTZ DEFAULT NOW()

2. tasks table
   - id UUID PK DEFAULT gen_random_uuid()
   - title TEXT NOT NULL
   - description TEXT
   - type TEXT CHECK IN ('onboarding','deactivation','access_request','bulk_email','client_escalation','platform_issue','other')
   - status TEXT DEFAULT 'pending' CHECK IN ('pending','in_progress','completed','escalated')
   - assignee_id UUID REFERENCES profiles(id)
   - created_by UUID REFERENCES profiles(id)
   - date DATE DEFAULT CURRENT_DATE
   - carried_over BOOLEAN DEFAULT false
   - source_task_id UUID REFERENCES tasks(id)
   - resolution_note TEXT
   - created_at, updated_at TIMESTAMPTZ

3. task_logs table
   - id, task_id (FK tasks), note TEXT, action TEXT, metadata JSONB
   - created_by FK profiles, created_at

4. escalations table
   - id, task_id (FK tasks), reason TEXT, escalated_to TEXT
   - resolution_note TEXT, resolved BOOLEAN DEFAULT false
   - created_by FK profiles, resolved_by FK profiles
   - created_at, resolved_at TIMESTAMPTZ

5. eod_reports table
   - id, member_id FK profiles, date DATE
   - completed_count INT, pending_count INT, escalations_count INT
   - issues TEXT, observations TEXT, follow_ups TEXT
   - submitted_at TIMESTAMPTZ
   - UNIQUE(member_id, date)

6. Indexes on: tasks(date), tasks(assignee_id), tasks(status), task_logs(task_id), escalations(task_id), escalations(resolved), eod_reports(date), eod_reports(member_id)

7. RLS: Enable on all 5 tables. Write policies exactly as specified in 05-BackendSchema.md for profiles, tasks, task_logs, escalations, eod_reports.

8. Triggers:
   - update_updated_at() function + trigger on tasks and profiles
   - handle_new_user() function + trigger on auth.users to auto-insert into profiles

Output only raw SQL. I will paste this into the Supabase SQL editor.
```

---

### Session 1.3 — Auth Pages

**Checklist:**
- [ ] `/login` page — email + password form
- [ ] Supabase server action for sign in
- [ ] Logout server action
- [ ] Auth layout (no sidebar)
- [ ] Middleware for route protection

**Claude Code Prompt:**
```
Build the authentication layer for the Hadiel IM Ops app.

Design system: Hadiel brand guide.
- Background: #F8FAF9
- Primary action color: #00C16A (green)
- Font: Inter
- Card radius: 16px, shadow: 0 4px 12px rgba(0,0,0,0.08)
- Input focus ring: #00C16A with 3px rgba(0,193,106,0.15) glow
- Button: bg #00C16A, text white, radius 12px, hover #008C4F

## Files to create:

### middleware.ts (root)
- Protect all routes under /dashboard/*
- Redirect unauthenticated users to /login
- Redirect authenticated users away from /login to /dashboard
- Use @supabase/ssr createServerClient with cookies

### app/(auth)/layout.tsx
- Centered layout, no sidebar
- Background #F8FAF9
- Shows Hadiel logo text at top

### app/(auth)/login/page.tsx
- Card centered on page (max-w-sm)
- Card: white bg, radius 16px, shadow 0 4px 12px rgba(0,0,0,0.08), padding 32px
- Heading: "Welcome back" — Inter 700 28px #111111
- Subheading: "Hadiel Information Management" — Inter 400 14px #8B8F8D
- Email input + Password input (Hadiel input style)
- "Sign In" button — full width, primary green, radius 12px
- Error message display on failed auth (red text, #EF4444)
- No registration link — internal use only

### app/actions/auth.ts
- signIn(email, password) server action using Supabase auth.signInWithPassword
- signOut() server action using Supabase auth.signOut + redirect to /login
- Both use the server Supabase client from lib/supabase/server.ts

After login, redirect to /dashboard.
```

---

### Session 1.4 — App Shell (Sidebar + Header)

**Checklist:**
- [ ] `app/(dashboard)/layout.tsx` — shell wrapper
- [ ] `components/layout/Sidebar.tsx` — nav + role-based items
- [ ] `components/layout/Header.tsx` — WAT clock, bell, avatar
- [ ] Role-based nav visibility

**Claude Code Prompt:**
```
Build the dashboard shell layout for the Hadiel IM Ops app. This is an internal ops tool — the layout must feel professional, calm, and efficient.

## Design specs (from Hadiel brand guide):

Sidebar:
- Width: 240px, fixed, full height
- Background: #111111
- Logo area: "Hadiel IM" in Inter 700 18px white at top, 24px padding
- Nav items: Inter 500 14px, white text, Lucide icons strokeWidth 1.5, size 18
- Active state: 3px solid #00C16A left border + rgba(0,193,106,0.08) background + #00C16A text
- Hover: rgba(255,255,255,0.06) background
- Bottom section: user full name (Inter 500 14px white) + role badge (small pill, #00C16A bg) + Logout button (LogOut icon)

Nav items (with Lucide icons):
- Dashboard → LayoutDashboard → /dashboard
- Board → Kanban → /board
- My Tasks → CheckSquare → /tasks
- Escalations → AlertTriangle → /escalations (with unread count badge — red #EF4444)
- Reports → FileText → /reports
- Admin → Users → /admin (only visible to role: admin)

Header:
- Height: 64px, bg #FFFFFF, border-bottom 1px solid #F1F3F2
- Left: page title from route (Inter SemiBold 600 18px #111111)
- Right: WAT clock (updates every second, Inter 400 14px #8B8F8D) + Bell icon (Lucide Bell, shows red badge if unread escalations > 0) + Avatar (AvatarFallback from user initials, #00C16A bg)

## Files to create:

### app/(dashboard)/layout.tsx
- Flex row: Sidebar (240px fixed) + main content area
- Main: flex-1, overflow-y-auto, bg #F8FAF9
- Fetch current user profile server-side, pass to sidebar

### components/layout/Sidebar.tsx
- Client component
- Receives: user profile (name, role)
- Uses usePathname() for active route detection
- Nav items filtered by role

### components/layout/Header.tsx
- Client component with useEffect for WAT clock (date-fns-tz, timezone 'Africa/Lagos')
- Receives: page title
- Bell with badge
- Avatar dropdown: shows "My Profile" (placeholder) + Sign Out action

The page content area should have: padding 32px, max-w-6xl mx-auto.
```

---

## Phase 2 — Task System

### Session 2.1 — Task Creation Form

**Checklist:**
- [ ] `/tasks/new` page
- [ ] Create task form component
- [ ] `createTask()` server action
- [ ] Auto-log task_created entry

**Claude Code Prompt:**
```
Build the task creation flow for the Hadiel IM Ops app.

## Design: Hadiel brand guide
- Page background: #F8FAF9
- Card: white, radius 16px, shadow 0 4px 12px rgba(0,0,0,0.08), padding 32px
- Inputs: border 1px solid #DADADA, radius 10px, padding 14px 16px, focus ring #00C16A
- Submit button: full-width, bg #00C16A, text white, radius 12px, hover #008C4F
- Font: Inter throughout

## Files to create:

### app/(dashboard)/tasks/new/page.tsx
- Page heading: "New Task" Inter 700 28px
- Renders TaskForm component

### components/tasks/TaskForm.tsx
Client component with these fields:
1. Title — Input, required
2. Task Type — Select dropdown
   Options from TASK_TYPES in lib/constants.ts
   Show color badge preview next to each option label
3. Description — Textarea, optional, 4 rows
4. Assign To — Select dropdown
   Options: fetch all active profiles from Supabase (profiles where is_active=true)
   Members see only themselves (disabled, pre-selected)
   Team Lead and Admin see all members
5. Cancel button (secondary outline) + Create Task button (primary green)
6. Loading state on submit: button shows Loader2 spinning icon

### app/actions/tasks.ts
createTask(formData) server action:
- Validate: title required, type required, assignee required
- Insert into tasks table: title, description, type, status='pending', assignee_id, created_by=currentUser.id, date=today(WAT)
- After insert: insert into task_logs: task_id, note='Task created', action='task_created', created_by=currentUser.id
- On success: redirect to /tasks
- Return errors if validation fails

Use the server Supabase client. Get current user via supabase.auth.getUser().
```

---

### Session 2.2 — My Tasks List

**Checklist:**
- [ ] `/tasks` page — current user's tasks for today
- [ ] `TaskCard` component
- [ ] Type + status badge rendering
- [ ] Carried-over badge

**Claude Code Prompt:**
```
Build the My Tasks page and TaskCard component for the Hadiel IM Ops app.

## Design: Hadiel brand guide
- Page background: #F8FAF9
- Cards: white bg, radius 16px, shadow 0 4px 12px rgba(0,0,0,0.08)
- No border stroke on cards — shadow only
- Font: Inter

## Files to create:

### app/(dashboard)/tasks/page.tsx
Server component:
- Fetch tasks for today (WAT date as YYYY-MM-DD) WHERE assignee_id = current user
- Order by created_at ASC
- Pass tasks to TaskList client component
- Show "New Task" button top-right (links to /tasks/new)
- Page heading: "My Tasks" + today's date (e.g. "Tuesday, 20 May 2026")

### components/tasks/TaskCard.tsx
Client component. Receives: task object + assignee profile.

Card layout:
Top row: [TYPE BADGE left] [STATUS BADGE right]
Title: Inter 600 16px #111111, mt-12px
Meta: "Assigned to: [name] · [time created]" — Inter 400 14px #8B8F8D
Carried Over badge: if task.carried_over = true, show pill "↩ Carried from [source date]" — bg #F1F3F2, text #4B4F4D, RefreshCw icon 12px
Divider
Action row: Start | Add Note | Escalate buttons

Status badge styles:
- pending: bg #FEF9C3 text #92400E
- in_progress: bg #DBEAFE text #1D4ED8
- completed: bg #DCFCE7 text #15803D
- escalated: bg #FEE2E2 text #B91C1C

Type badge styles (from TASK_TYPES constants).

Action buttons:
- "Start" only shows when status = pending → calls updateTaskStatus('in_progress')
- "Add Note" always shows → opens AddNoteDialog
- "Escalate" shows when status in [pending, in_progress] → opens EscalateDialog
- "View" links to /tasks/[id]

### components/tasks/TaskStatusBadge.tsx
Reusable pill badge. Receives: status string. Renders correct color.

### components/tasks/TaskTypeBadge.tsx
Reusable pill badge. Receives: type string. Renders correct color from TASK_TYPES constants.

### app/actions/tasks.ts (add to existing)
updateTaskStatus(taskId, newStatus) server action:
- Update tasks.status
- Update tasks.updated_at
- Insert task_log: action='status_change', metadata={from: oldStatus, to: newStatus}
- Revalidate path /tasks and /board
```

---

### Session 2.3 — Task Detail + Activity Log

**Checklist:**
- [ ] `/tasks/[id]` page
- [ ] `TaskActivityLog` component
- [ ] Add Note dialog
- [ ] Complete task dialog (requires resolution note)
- [ ] Escalate dialog

**Claude Code Prompt:**
```
Build the Task Detail page with activity log and all task action dialogs for the Hadiel IM Ops app.

## Design: Hadiel brand guide
- Card padding: 32px, radius 16px, shadow 0 4px 12px rgba(0,0,0,0.08)
- Dialog: white bg, radius 16px, shadcn Dialog component
- Resolution note highlighted with left border: 3px solid #00C16A, bg rgba(0,193,106,0.05)
- Activity log timestamps: JetBrains Mono 400 13px #8B8F8D
- Font: Inter

## Files to create:

### app/(dashboard)/tasks/[id]/page.tsx
Server component:
- Fetch task by id (join with assignee profile, creator profile)
- Fetch all task_logs for this task ordered by created_at ASC
- Fetch escalation record if task.status = 'escalated'
- Render: task header card + activity log + action buttons

Task header card shows:
- Type badge + Status badge
- Title (Inter 700 24px)
- Assigned to · Created by · Date
- Carried Over badge if applicable
- Description (if present)
- Action buttons (see below) — only show relevant ones per current status

### components/tasks/TaskActivityLog.tsx
Client component. Receives: task_logs array.

Renders chronological list:
- Each entry: timestamp (JetBrains Mono 13px #8B8F8D) + author name (Inter 600 14px) + note (Inter 400 14px #4B4F4D)
- Status change entries: italic gray, show "Status: X → Y" format
- Resolution note entry: left border 3px #00C16A, bg rgba(0,193,106,0.05), labeled "Resolution"
- Escalation entry: left border 3px #EF4444, bg rgba(239,68,68,0.05)

### components/tasks/AddNoteDialog.tsx
shadcn Dialog:
- Title: "Add Note"
- Textarea: "What action did you take?" — required, min 10 chars
- Cancel (secondary) + "Save Note" (primary green) buttons
- On submit: calls addTaskNote(taskId, note) server action
- Inserts into task_logs: action='note_added', note=text, created_by=currentUser

### components/tasks/CompleteTaskDialog.tsx
shadcn Dialog:
- Title: "Mark as Completed"
- Body text: "Provide a resolution note before closing this task."
- Textarea: "Resolution note" — REQUIRED. Submit button disabled until filled (min 10 chars).
- Cancel + "Mark Complete" (primary green) buttons
- On submit: calls completeTask(taskId, resolutionNote)
  - Update task status to 'completed'
  - Set task.resolution_note = text
  - Insert task_log: action='completed', note=resolutionNote

### components/tasks/EscalateDialog.tsx
shadcn Dialog:
- Title: "Escalate Task"
- Input: "Escalated to" (department or person name) — required
- Textarea: "Reason for escalation" — required
- Cancel + "Escalate" (bg #EF4444 red) buttons
- On submit: calls escalateTask(taskId, escalatedTo, reason)
  - Update task status to 'escalated'
  - Insert into escalations table: task_id, reason, escalated_to, created_by
  - Insert task_log: action='escalated', note=reason

All server actions in app/actions/tasks.ts. Revalidate /tasks, /board, /escalations after each action.
```

---

### Session 2.4 — Carry-Forward Logic

**Checklist:**
- [ ] `initializeDailyBoard()` server function
- [ ] Triggered on board page load
- [ ] Clones yesterday's unresolved tasks

**Claude Code Prompt:**
```
Implement the carry-forward logic for the Hadiel IM Ops app daily board.

## What this does:
On the first load of the board page each day (Africa/Lagos / WAT timezone), if no tasks exist for today's date, automatically clone any tasks from yesterday with status 'pending' or 'in_progress' as new tasks for today, flagged as carried_over = true.

## Files to create/update:

### lib/board.ts
Export async function initializeDailyBoard(supabase, todayDate: string):
1. SELECT COUNT(*) from tasks WHERE date = todayDate
2. If count > 0: return early (board already initialized)
3. SELECT * from tasks WHERE date = yesterday AND status IN ('pending','in_progress')
4. For each task found:
   INSERT new task: title, description, type, assignee_id, created_by (keep same), status='pending', date=todayDate, carried_over=true, source_task_id=originalTask.id
   Also INSERT task_log: task_id=newTask.id, note='Carried forward from [yesterday date]', action='carried_over', created_by=originalTask.created_by
5. Return count of tasks carried over

todayDate and yesterdayDate must be computed in WAT (Africa/Lagos) using date-fns-tz:
  import { toZonedTime, format } from 'date-fns-tz'
  const WAT = 'Africa/Lagos'
  const now = toZonedTime(new Date(), WAT)
  const today = format(now, 'yyyy-MM-dd', { timeZone: WAT })

### app/(dashboard)/board/page.tsx
Update to call initializeDailyBoard(supabase, today) at the top of the server component before fetching tasks.
Log the result (e.g. "Carried over N tasks from yesterday").

No UI changes needed — carried-over tasks already show the badge in TaskCard via the carried_over field.
```

---

## Phase 3 — Board & Escalations

### Session 3.1 — Department Kanban Board

**Checklist:**
- [ ] `/board` — 4-column kanban layout
- [ ] Filter bar (assignee, type)
- [ ] Realtime subscription hook
- [ ] "New Task" button for Team Lead/Admin

**Claude Code Prompt:**
```
Build the Department Kanban Board page for the Hadiel IM Ops app. This is the central shared workspace — all team members see it in real-time.

## Design: Hadiel brand guide
- Page bg: #F8FAF9
- Column backgrounds (tinted per status):
  Pending:     #FEF9C3
  In Progress: #DBEAFE
  Completed:   #DCFCE7
  Escalated:   #FEE2E2
- Column header: Inter 600 12px uppercase + count badge pill
- Escalated column header text: #EF4444
- Cards: white, radius 16px, shadow 0 4px 12px rgba(0,0,0,0.08)
- Font: Inter

## Files to create:

### app/(dashboard)/board/page.tsx
Server component:
- Call initializeDailyBoard() (carry-forward)
- Fetch all tasks for today (WAT date), join with assignee profiles
- Fetch all profiles for filter dropdown
- Pass to TaskBoard client component

### components/tasks/TaskBoard.tsx
Client component. Receives: initialTasks[], profiles[].

Layout:
- Filter bar at top: "Assignee" Select + "Task Type" Select + "Clear filters" link + [New Task button — only if role is team_lead or admin]
- 4 columns in flex row, each min-w-[280px], overflow-x-auto on the row
- Column: header (label + count badge) + scrollable card list
- Render TaskCard for each task in that column
- Empty column state: centered text "No [status] tasks" in muted gray

Realtime:
- useEffect: subscribe to Supabase Realtime on 'tasks' table, filter: date=today
- On INSERT: add new task to correct column
- On UPDATE: move task to correct column (remove from old, add to new)
- Cleanup subscription on unmount

### hooks/useTaskBoard.ts
Custom hook encapsulating the Realtime logic.
Returns: { tasks, isLoading }
Accepts: initialTasks[]

Filter logic (client-side):
- Filter by assignee_id if assignee filter set
- Filter by type if type filter set
- Apply both filters simultaneously
```

---

### Session 3.2 — Escalation Manager

**Checklist:**
- [ ] `/escalations` — table view
- [ ] Active / Resolved filter tabs
- [ ] Resolve escalation action (Team Lead only)
- [ ] Notification bell badge (unread count)

**Claude Code Prompt:**
```
Build the Escalation Manager page and notification badge for the Hadiel IM Ops app.

## Design: Hadiel brand guide
- Page bg: #F8FAF9
- Table card: white bg, radius 16px, shadow 0 4px 12px rgba(0,0,0,0.08), overflow hidden
- Table header: Inter 600 12px uppercase #8B8F8D, bg #F8FAF9
- Escalated badge: bg #FEE2E2, text #B91C1C
- Resolved badge: bg #DCFCE7, text #15803D
- Resolve button: secondary outline green for Team Lead
- Time elapsed: JetBrains Mono 13px #8B8F8D
- Font: Inter

## Files to create:

### app/(dashboard)/escalations/page.tsx
Server component:
- Fetch all escalations with joined: task (title, type), created_by profile, escalated_to string
- Separate into active (resolved=false) and resolved (resolved=true)
- Pass to EscalationsTable client component

### components/escalations/EscalationsTable.tsx
Client component. Receives: escalations[], userRole.

Layout:
- Tabs: "Active ([n])" and "Resolved ([n])" using shadcn Tabs
- Table columns: Task Title | Type Badge | Reason | Escalated To | Raised By | Time Elapsed | Status | Action
- Time elapsed: calculate from created_at to now() — format as "2h 14m ago"
- Action column: "Resolve" button (secondary green outline) — only visible if userRole in ['team_lead','admin'] AND escalation.resolved = false

### components/escalations/ResolveEscalationDialog.tsx
shadcn Dialog:
- Title: "Resolve Escalation"
- Shows: task title, reason, escalated_to (read-only)
- Textarea: "Resolution note" — required
- Cancel + "Mark Resolved" (primary green) buttons
- On submit: calls resolveEscalation(escalationId, resolutionNote) server action
  - Update escalations: resolved=true, resolution_note, resolved_by=currentUser.id, resolved_at=now()
  - Insert task_log on linked task: action='escalation_resolved', note=resolutionNote
  - Revalidate /escalations and /board

### Notification bell badge
In components/layout/Header.tsx:
- Add useEffect to fetch COUNT of escalations WHERE resolved=false
- Set up Supabase Realtime subscription on escalations table for INSERT events
- Show red badge (#EF4444) on Bell icon with count if > 0
- Also add same badge to Escalations nav item in Sidebar.tsx
```

---

## Phase 4 — EOD Reporting

### Session 4.1 — EOD Submission Form

**Checklist:**
- [ ] `/reports` page — member view
- [ ] Auto-populated task counts
- [ ] EOD submission server action
- [ ] Submitted state with timestamp

**Claude Code Prompt:**
```
Build the EOD (End of Day) report submission form for the Hadiel IM Ops app.

## Design: Hadiel brand guide
- Page bg: #F8FAF9
- Card: white, radius 16px, shadow 0 4px 12px rgba(0,0,0,0.08), padding 32px
- Auto-populated stat chips: border 1px solid #00C16A, #00C16A value text, #8B8F8D label
- Input focus ring: #00C16A
- Submit button: full-width, bg #00C16A, white text, radius 12px
- Submitted banner: bg #DCFCE7, border-left 4px solid #00C16A, text #15803D
- Font: Inter

## Files to create:

### app/(dashboard)/reports/page.tsx
Server component:
- Get current user
- Fetch today's tasks for this user: COUNT all, COUNT completed, COUNT pending, COUNT escalated
- Check if EOD report already submitted today (query eod_reports WHERE member_id=user AND date=today)
- If submitted: show submitted state (banner + summary)
- If not submitted: show EODForm

### components/reports/EODForm.tsx
Client component. Receives: completedCount, pendingCount, escalationsCount, userId, date.

Layout (single column card):
- Heading: "End of Day Report" + today's date
- "Today's Summary" section — 3 read-only stat chips in a row:
  ✓ Completed: [n]  |  ⏳ Pending: [n]  |  ⚠ Escalated: [n]
  Each chip: border 1px solid #00C16A, rounded-lg, px-16 py-12, value in Inter 700 24px #00C16A, label in Inter 400 12px #8B8F8D
- Divider
- Textarea: "Issues Encountered" — placeholder "Describe any issues or blockers you faced today..."
- Textarea: "Observations" — placeholder "Any operational notes or patterns you noticed..."
- Textarea: "Follow-ups Required" — placeholder "List any tasks or actions that need follow-up tomorrow..."
- Submit EOD Report button — full width, primary green
- Loading state on submit

### app/actions/reports.ts
submitEODReport(data) server action:
- Upsert into eod_reports (conflict on member_id + date)
- Fields: member_id, date, completed_count, pending_count, escalations_count, issues, observations, follow_ups, submitted_at=now()
- Revalidate /reports
- Return success
```

---

### Session 4.2 — Department Report & Archive

**Checklist:**
- [ ] Department report view (Team Lead/Admin)
- [ ] `/reports/[date]` — any date
- [ ] Date picker for archive navigation
- [ ] Print-optimized CSS

**Claude Code Prompt:**
```
Build the Department Report view and report archive for the Hadiel IM Ops app.

## Design: Hadiel brand guide
- Page bg: #F8FAF9
- Summary card: white, radius 16px, shadow 0 4px 12px rgba(0,0,0,0.08), border-left 4px solid #00C16A
- Table: white card, clean rows, Inter 400 14px
- Print mode: sidebar/header hidden, content full-width, clean typography, all expandable rows expanded
- Font: Inter

## Access: Team Lead and Admin only. Redirect members to /reports (personal form).

## Files to create:

### app/(dashboard)/reports/[date]/page.tsx
Server component:
- Check user role — redirect to /reports if role = 'member'
- Parse date param (validate YYYY-MM-DD format)
- Fetch all eod_reports for that date with joined profile names
- Aggregate totals: sum(completed_count), sum(pending_count), sum(escalations_count)
- Fetch count of members who have NOT yet submitted (compare profiles.count vs eod_reports.count)
- Pass all to DepartmentReport component

### components/reports/DepartmentReport.tsx
Client component. Receives: date, reports[], aggregates, missingSubmissions[].

Layout:
1. Header: "Department Report — [formatted date]" + Print button (Lucide Printer icon, secondary outline)
2. Summary stats row (3 cards): Total Completed | Total Pending | Total Escalated
3. "Not yet submitted" alert if missingSubmissions.length > 0 — list names, amber background #FEF9C3
4. Member breakdown table:
   Columns: Member | Completed | Pending | Escalated | Issues | Observations | Follow-ups | Submitted At
   Issues/Observations/Follow-ups: truncated with expand toggle (show first 80 chars + "Show more")
5. Print button calls window.print()

### Print CSS in globals.css:
@media print {
  .sidebar, .header, .no-print { display: none !important; }
  .print-content { width: 100%; padding: 0; }
  body { background: white; font-family: Inter; }
  .card { box-shadow: none; border: 1px solid #E5E7EB; }
}

### Update app/(dashboard)/reports/page.tsx:
For Team Lead/Admin: add a "View Department Report" section below personal form
- Date picker input (HTML date input, defaults to today)
- "View Report" link button → /reports/[selected-date]
- Quick links: Yesterday | Last 7 days list of dates with reports
- Query distinct dates from eod_reports for archive list
```

---

## Phase 5 — Admin & Polish

### Session 5.1 — Admin Panel

**Checklist:**
- [ ] `/admin` — team member table
- [ ] Invite member (Supabase invite)
- [ ] Edit role + deactivate/activate
- [ ] Admin-only route guard

**Claude Code Prompt:**
```
Build the Admin Panel for the Hadiel IM Ops app. Accessible only to users with role = 'admin'.

## Design: Hadiel brand guide
- Page bg: #F8FAF9
- Table card: white, radius 16px, shadow 0 4px 12px rgba(0,0,0,0.08), overflow hidden
- Role badges: #00C16A bg for team_lead, #DBEAFE bg for member, #111111 bg for admin — all white text, small pill
- Active badge: bg #DCFCE7 text #15803D | Inactive: bg #FEE2E2 text #B91C1C
- Invite button: primary green top-right
- Font: Inter

## Files to create:

### middleware or page-level guard
In app/(dashboard)/admin/page.tsx — check user role server-side. If not admin, redirect to /dashboard with error message.

### app/(dashboard)/admin/page.tsx
Server component:
- Fetch all profiles ordered by created_at DESC
- Pass to MemberTable client component

### components/admin/MemberTable.tsx
Client component. Receives: members[].

Table columns: Avatar + Full Name | Email | Role | Status | Joined Date | Actions

Actions per row:
- "Edit Role" button → EditRoleDialog
- "Deactivate" / "Activate" toggle → calls toggleMemberStatus() server action
- Cannot deactivate yourself (disable button with tooltip "Cannot deactivate your own account")

### components/admin/EditRoleDialog.tsx
shadcn Dialog:
- Shows member name
- Select: member | team_lead | admin
- Save button (primary green)
- On submit: calls updateMemberRole(memberId, newRole) server action

### components/admin/InviteMemberDialog.tsx
shadcn Dialog (triggered by "Invite Member" button):
- Input: Full Name (required)
- Input: Email address (required)
- Select: Initial role (member / team_lead)
- "Send Invite" button (primary green)
- On submit: calls inviteMember(email, fullName, role) server action
  - Use Supabase admin.auth.inviteUserByEmail({ email, data: { full_name, role } })
  - Use SUPABASE_SERVICE_ROLE_KEY via service role client
  - The handle_new_user trigger auto-creates the profile on first login
- Success: show "Invite sent to [email]" toast

### app/actions/admin.ts
- updateMemberRole(memberId, role)
- toggleMemberStatus(memberId, isActive)
- inviteMember(email, fullName, role) — uses service role client
All revalidate /admin after execution.
```

---

### Session 5.2 — Dashboard

**Checklist:**
- [ ] `/dashboard` — landing page
- [ ] Stats cards (4)
- [ ] Personal task queue
- [ ] Active escalations alert (Team Lead)
- [ ] EOD reminder after 4 PM WAT

**Claude Code Prompt:**
```
Build the Dashboard landing page for the Hadiel IM Ops app. This is the first page users see after login.

## Design: Hadiel brand guide
- Page bg: #F8FAF9
- Stat cards: white, radius 16px, shadow 0 4px 12px rgba(0,0,0,0.08), padding 24px
- Completed card: border-left 4px solid #00C16A
- Escalated card: border-left 4px solid #EF4444
- Stat value: Inter 700 40px #111111
- Stat label: Inter 400 14px #8B8F8D
- Task queue card: white, radius 16px, shadow
- EOD reminder banner: bg #FEF9C3 border-left 4px solid #F59E0B text #92400E
- Font: Inter

## Files to create:

### app/(dashboard)/dashboard/page.tsx
Server component:
- Get current user + profile (name, role)
- WAT date = today in Africa/Lagos timezone
- Fetch: COUNT all tasks today, COUNT completed, COUNT pending, COUNT escalated
- Fetch: user's own pending + in_progress tasks (max 5), ordered by carried_over DESC, created_at ASC
- Fetch: active escalation count (if role in team_lead/admin)
- Check: has user submitted EOD report today? (query eod_reports)
- Pass all to Dashboard client component

### components/dashboard/DashboardView.tsx
Client component. Receives: stats, myTasks[], escalationCount, hasSubmittedEOD, userProfile, currentHourWAT.

Layout:
1. Greeting: "Good morning, [first name]." (or afternoon/evening based on WAT hour) — Inter 600 24px
2. Date: "Tuesday, 20 May 2026" — Inter 400 16px #8B8F8D
3. Stats grid (4 cards, 2x2 on mobile, 4x1 on desktop):
   - Total Tasks Today (Lucide LayoutGrid icon #00C16A)
   - Completed (CheckCircle2 icon #22C55E) + border-left #00C16A
   - Pending (Clock icon #F59E0B)
   - Escalated (AlertCircle icon #EF4444) + border-left #EF4444
4. EOD Reminder banner (shown if currentHourWAT >= 16 AND NOT hasSubmittedEOD):
   "⚠ End of day report not yet submitted. Submit before 5:30 PM." → link to /reports
5. Active Escalations alert (shown if role = team_lead/admin AND escalationCount > 0):
   "There are [n] active escalations requiring attention." → link to /escalations
6. "My Tasks Today" section:
   - List of personal pending/in-progress tasks as compact rows (title + type badge + status badge + link)
   - "View all" link → /tasks
   - Empty state: "You have no active tasks. " + link to board
```

---

### Session 5.3 — Polish & Mobile

**Checklist:**
- [ ] Sonner toast notifications throughout
- [ ] Empty states on all pages
- [ ] Skeleton loaders on data-fetching pages
- [ ] Mobile responsive (bottom tab bar, list board)
- [ ] Error boundaries
- [ ] Favicon + metadata

**Claude Code Prompt:**
```
Add final polish to the Hadiel IM Ops app: toast notifications, empty states, skeleton loaders, mobile layout, and metadata.

## 1. Sonner Toast Setup
In app/(dashboard)/layout.tsx: add <Toaster richColors position="top-right" />
All server actions should return { success: true } or { error: string }.
Client components call toast.success() or toast.error() based on action result.

Key toasts:
- Task created: "Task created successfully"
- Task started: "Task marked as In Progress"
- Task completed: "Task completed"
- Task escalated: "Task escalated — team lead notified"
- Note added: "Note saved"
- EOD submitted: "EOD report submitted"
- Escalation resolved: "Escalation resolved"
- Member invited: "Invite sent to [email]"

## 2. Empty States
Design: Lucide icon (48px #8B8F8D) + heading (Inter 600 16px #4B4F4D) + subtext (Inter 400 14px #8B8F8D) + optional CTA button.

Create components/ui/EmptyState.tsx — reusable component with: icon, heading, subtext, actionLabel, actionHref props.

Apply to:
- /board — each empty column: icon ClipboardList, "No [status] tasks"
- /tasks — empty list: icon CheckSquare, "No tasks assigned today", CTA "Create Task"
- /escalations — empty active tab: icon ShieldCheck, "No active escalations. All clear."
- /reports/[date] — no submissions: icon FileX, "No reports submitted for this date."
- /admin — no members: icon Users, "No team members yet. Invite the first one."

## 3. Skeleton Loaders
Create components/ui/TaskCardSkeleton.tsx:
- Mirrors TaskCard layout, all content replaced with animate-pulse gray rectangles
- bg #F1F3F2, rounded corners matching the real card

Use in:
- /board: 3 skeleton cards per column while loading
- /tasks: 5 skeleton rows
- /escalations: 4 skeleton table rows

## 4. Mobile Layout
In components/layout/Sidebar.tsx:
- Add lg:flex hidden behavior — sidebar hides on mobile
- On mobile (< 1024px), show nothing (handled by bottom tab bar)

Create components/layout/BottomTabBar.tsx:
- Fixed bottom bar, bg white, border-top 1px solid #F1F3F2
- 5 tabs: Dashboard | Board | Tasks | Escalations | Reports
- Active tab: #00C16A icon + text, inactive: #8B8F8D
- Only visible below lg breakpoint (lg:hidden)
- Escalations tab shows red badge if unread count > 0

In components/tasks/TaskBoard.tsx:
- On mobile (useMediaQuery or window.innerWidth < 768):
  - Replace 4-column layout with vertical accordion or tab view
  - Show one status at a time with tab switcher at top

## 5. Error Boundary
Create app/(dashboard)/error.tsx:
- "Something went wrong" card with Lucide AlertTriangle icon
- Show error.message in development
- "Try again" button + "Go to Dashboard" link

## 6. Metadata + Favicon
In app/layout.tsx:
export const metadata = {
  title: 'Hadiel IM Ops',
  description: 'Information Management Department — Daily Operations',
}

Add favicon: create a simple green square favicon with "H" in public/favicon.ico or use a green circle SVG.
```

---

## Phase 6 — Mail Inbox Integration

> **Integration:** Zoho Mail Outgoing Webhook → Next.js API Route → Supabase → Realtime
> **Prerequisite:** App must be deployed to Vercel before Zoho webhook can be configured (webhook needs a live public URL).

---

### Session 6.1 — Webhook API Route + DB Migration

**Checklist:**
- [ ] Add `mail_inbox` table to Supabase
- [ ] Add `WEBHOOK_SECRET` to `.env.local` and Vercel env vars
- [ ] Create `/api/webhooks/mail` route
- [ ] Subject keyword detection logic
- [ ] Test webhook locally with ngrok or curl

**Claude Code Prompt:**
```
Add the Zoho Mail webhook integration to the Hadiel IM Ops app.

## Step 1: Database migration
Run this SQL in Supabase SQL editor — add the mail_inbox table:

CREATE TABLE mail_inbox (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_email    TEXT NOT NULL,
  sender_name     TEXT,
  subject         TEXT NOT NULL,
  body            TEXT,
  received_at     TIMESTAMPTZ NOT NULL,
  detected_type   TEXT DEFAULT 'other'
                    CHECK (detected_type IN (
                      'onboarding','deactivation','access_request',
                      'bulk_email','client_escalation','platform_issue','other'
                    )),
  status          TEXT NOT NULL DEFAULT 'pending'
                    CHECK (status IN ('pending','converted','dismissed')),
  converted_to    UUID REFERENCES tasks(id),
  converted_by    UUID REFERENCES profiles(id),
  converted_at    TIMESTAMPTZ,
  dismissed_by    UUID REFERENCES profiles(id),
  dismissed_at    TIMESTAMPTZ,
  dismiss_reason  TEXT,
  raw_payload     JSONB,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX mail_inbox_status_idx   ON mail_inbox(status);
CREATE INDEX mail_inbox_received_idx ON mail_inbox(received_at DESC);

ALTER TABLE mail_inbox ENABLE ROW LEVEL SECURITY;

CREATE POLICY "mail_inbox_select" ON mail_inbox
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "mail_inbox_insert" ON mail_inbox
  FOR INSERT WITH CHECK (false);

CREATE POLICY "mail_inbox_update" ON mail_inbox
  FOR UPDATE USING (auth.role() = 'authenticated');

Also enable Realtime on mail_inbox in Supabase dashboard.

## Step 2: Environment variable
Add to .env.local:
WEBHOOK_SECRET=hadiel_im_webhook_2026   ← generate a strong random string

## Step 3: Create lib/mail-detection.ts
Export function detectTaskType(subject: string): TaskType
Logic (case-insensitive includes check):
- 'onboard'                              → 'onboarding'
- 'deactivat' | 'offboard' | 'terminat' → 'deactivation'
- 'access' | 'permission' | 'provision'  → 'access_request'
- 'bulk' | 'blast' | 'broadcast'         → 'bulk_email'
- 'escalat' | 'complaint' | 'urgent'     → 'client_escalation'
- 'issue' | 'error' | 'problem' | 'bug'  → 'platform_issue'
- (no match)                             → 'other'
Check in the order above — first match wins.

## Step 4: Create app/api/webhooks/mail/route.ts
POST handler:

1. Read x-webhook-secret header. If it doesn't match process.env.WEBHOOK_SECRET, return 401.

2. Parse request body (JSON):
   { sender_email, sender_name, subject, body, received_at }

3. Validate: sender_email and subject must be present. Return 400 if missing.

4. Call detectTaskType(subject) to get detected_type.

5. Use Supabase SERVICE ROLE client (not the user client — this is a server-to-server call with no user session):
   Create it with createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)

6. Insert into mail_inbox:
   { sender_email, sender_name, subject, body, received_at: new Date(received_at), detected_type, raw_payload: body }

7. Return 200 JSON: { success: true }

Handle errors: catch any DB error, log it, return 500.

## Step 5: Test locally
Install ngrok (npm install -g ngrok) or use: npx ngrok http 3000
This gives a public URL like https://abc123.ngrok.io
Test with curl:
curl -X POST https://abc123.ngrok.io/api/webhooks/mail \
  -H "Content-Type: application/json" \
  -H "x-webhook-secret: hadiel_im_webhook_2026" \
  -d '{"sender_email":"test@company.com","sender_name":"Test User","subject":"Onboarding Request - John Doe","body":"Please onboard the above staff.","received_at":"2026-05-20T09:00:00Z"}'

Verify the row appears in Supabase mail_inbox table.
```

---

### Session 6.2 — Inbox Page + Realtime

**Checklist:**
- [ ] `/inbox` page with 3 tabs (Pending / Converted / Dismissed)
- [ ] Expandable email rows with body preview
- [ ] Realtime subscription — new emails appear instantly
- [ ] Inbox badge on sidebar nav

**Claude Code Prompt:**
```
Build the Mail Inbox page for the Hadiel IM Ops app.

## Design: Hadiel brand guide
- Page bg: #F8FAF9
- Card: white, radius 16px, shadow 0 4px 12px rgba(0,0,0,0.08)
- Unread row (< 30 mins old): left border 3px solid #00C16A
- Expanded row bg: #F8FAF9
- Font: Inter

## Files to create:

### app/(dashboard)/inbox/page.tsx
Server component:
- Fetch ALL mail_inbox rows ordered by received_at DESC
- Separate into: pending (status='pending'), converted, dismissed
- Pass counts and items to MailInboxView client component

### components/inbox/MailInboxView.tsx
Client component. Receives: pending[], converted[], dismissed[].

Layout:
- Page heading: "Mail Inbox" (Inter 700 28px) + live pending count badge (#00C16A)
- shadcn Tabs: "Pending ([n])" | "Converted ([n])" | "Dismissed ([n])"

Pending tab:
- Each item renders as MailInboxRow component
- Supabase Realtime subscription on mail_inbox INSERT events
- On new INSERT: prepend to pending list with a brief green flash animation
- Empty state: Lucide MailCheck icon + "No new emails. All caught up."

Converted tab:
- Table view: Sender | Subject | Type Badge | Converted to (task link) | Converted by | Time
- Read-only, no actions

Dismissed tab:
- Table view: Sender | Subject | Reason | Dismissed by | Time
- "Restore" button per row → calls restoreInboxItem(id) server action → sets status back to 'pending'

### components/inbox/MailInboxRow.tsx
Client component. Receives: mailItem object.

Collapsed state:
- Avatar (sender initials, #8B8F8D bg)
- Sender email (Inter 500 14px)
- Subject (Inter 500 14px #111111)
- Type badge (from TASK_TYPES constants)
- Time received (Inter 400 13px #8B8F8D, JetBrains Mono)
- Chevron icon to expand

Expanded state (toggle on row click):
- Full email body in scrollable box (max-h-48, overflow-y-auto)
- bg #F8FAF9, border 1px solid #F1F3F2, radius 8px, padding 16px
- Inter 400 14px #4B4F4D
- Action row: [→ Convert to Task] (primary green) + [Dismiss] (outline #EF4444 text)

Unread detection: if received_at > now() - 30 minutes → left border 3px solid #00C16A

### Update components/layout/Sidebar.tsx
Add Mail Inbox nav item:
- Icon: Inbox (Lucide)
- Label: "Mail Inbox"
- Route: /inbox
- Badge: pending count, bg #00C16A, white text (fetch count from Supabase on mount, update via Realtime)
- Position: after My Tasks, before Escalations
```

---

### Session 6.3 — Convert to Task + Dismiss Flow

**Checklist:**
- [ ] Convert to Task dialog (pre-filled from email)
- [ ] Dismiss dialog with optional reason
- [ ] Server actions for both flows
- [ ] Auto-log "Created from email" in task_logs

**Claude Code Prompt:**
```
Build the Convert to Task and Dismiss flows for the Mail Inbox in the Hadiel IM Ops app.

## Design: Hadiel brand guide
- Dialog: white bg, radius 16px, shadow
- Convert button: primary green #00C16A
- Dismiss button: bg transparent, border #EF4444, text #EF4444
- Input focus ring: #00C16A

## Files to create:

### components/inbox/ConvertToTaskDialog.tsx
shadcn Dialog. Receives: mailItem (sender_email, sender_name, subject, body, detected_type), profiles[].

Header:
- "Convert Email to Task" title
- Read-only info: "From: [sender_name] <[sender_email]>" — Inter 400 14px #8B8F8D

Form fields (all editable):
1. Task Title * — Input pre-filled with email subject
2. Task Type * — Select pre-filled with detected_type from mail item (editable)
3. Description — Textarea pre-filled with email body (editable, 6 rows)
4. Assign To * — Select dropdown of active profiles

Footer:
- [Cancel] secondary outline button
- [Create Task →] primary green button, disabled until Title + Type + Assignee filled

On submit: calls convertEmailToTask(mailItemId, taskData) server action:
  a. Insert into tasks table: { title, description, type, assignee_id, created_by=currentUser, status='pending', date=today(WAT) }
  b. Insert into task_logs: { task_id=newTask.id, note='Task created from email — [sender_email]', action='created_from_email', created_by=currentUser }
  c. Update mail_inbox: { status='converted', converted_to=newTask.id, converted_by=currentUser, converted_at=now() }
  d. Revalidate /inbox, /tasks, /board
  e. Return { success: true, taskId: newTask.id }

After success:
- Close dialog
- Toast: "Task created from email" (Sonner success)
- The mail row disappears from Pending tab (moved to Converted)

### components/inbox/DismissDialog.tsx
shadcn Dialog. Receives: mailItemId.

Content:
- "Dismiss Email" title
- Body: "This email will be moved to Dismissed. You can restore it later if needed."
- Textarea: "Reason (optional)" — placeholder "e.g. Not relevant to our department"
- [Cancel] + [Dismiss] buttons

On submit: calls dismissInboxItem(mailItemId, reason?) server action:
  a. Update mail_inbox: { status='dismissed', dismissed_by=currentUser, dismissed_at=now(), dismiss_reason=reason }
  b. Revalidate /inbox

### app/actions/inbox.ts
Export all server actions:
- convertEmailToTask(mailItemId, { title, type, description, assigneeId })
- dismissInboxItem(mailItemId, reason?)
- restoreInboxItem(mailItemId)  ← sets status back to 'pending', clears dismissed fields

All use the server Supabase client and revalidate /inbox.

### Update components/dashboard/DashboardView.tsx
Add a "Mail Inbox" quick-stat if pending count > 0:
- Show amber banner: "📬 [n] emails waiting to be converted to tasks." → link to /inbox
- Show only if pending count > 0
- Fetch pending count server-side on dashboard load
```

---

### Session 6.4 — Zoho Mail Configuration

**Checklist:**
- [ ] App deployed to Vercel (required before this step)
- [ ] Zoho Mail outgoing webhook configured
- [ ] Subject filter set in Zoho
- [ ] End-to-end test with real email

**This is a configuration session — no code to write. Follow these steps:**

```
ZOHO MAIL OUTGOING WEBHOOK SETUP
──────────────────────────────────

Step 1: Log in to Zoho Mail with the designated Hadiel IM inbox account

Step 2: Go to:
  Settings (gear icon) → Developer Space → Webhooks → Outgoing Webhooks

Step 3: Click "Create New Configuration"

Step 4: Fill in:
  Custom Username:   HadielIMOps
  Webhook URL:       https://your-app.vercel.app/api/webhooks/mail
  Entity:            Mail

Step 5: Add conditions (filters — so not every email triggers it):
  Condition type: Subject
  Operator:       Contains any of
  Values:         onboard, deactivation, access, request, escalation,
                  issue, bulk, offboard, provision, complaint

  → This means only emails whose subject contains one of these words
    will trigger the webhook. All other emails are ignored.

Step 6: Save
  Zoho will send a test POST to your webhook URL.
  Your app must respond with 200 OK.
  If it fails, check: Vercel deployment logs, WEBHOOK_SECRET env var.

Step 7: End-to-end test
  Send a test email from any address to the designated Hadiel inbox with
  subject: "Onboarding Request - Test User"
  
  Expected result:
  1. Zoho fires webhook within seconds
  2. Row appears in Supabase mail_inbox table
  3. /inbox page shows new pending item in real-time (no refresh needed)
  4. detected_type = 'onboarding'

IMPORTANT:
- The Zoho webhook will auto-disable if your URL is unresponsive for an
  extended period. Monitor Vercel uptime.
- Add the webhook secret to Vercel env vars, not just .env.local:
  Vercel Dashboard → Project → Settings → Environment Variables
  Key: WEBHOOK_SECRET
  Value: [your secret]
```

---

## Reference: Build Order Per Session

For every session, follow this pattern:
1. **DB/server action first** — write the query or server action
2. **Server component** — fetch data, pass as props
3. **Client component** — render UI, wire interactions
4. **Test in browser** — confirm happy path works
5. **Edge cases** — empty state, loading, error, wrong role

---

## Files to Keep Open in Claude Code

| File | Why |
|---|---|
| `02-TRD.md` | File structure, TypeScript types |
| `04-UIUXBrief.md` | Colors, fonts, component specs |
| `05-BackendSchema.md` | Table schemas, RLS policies, SQL queries |

---

## Deployment Checklist

- [ ] Supabase project created + schema applied (Session 1.2 SQL)
- [ ] Realtime enabled on: `tasks`, `escalations`, `eod_reports`
- [ ] Environment variables set in Vercel
- [ ] Supabase Auth → Site URL set to production Vercel URL
- [ ] Supabase Auth → Email invite template customized
- [ ] Initial admin user created via Supabase dashboard
- [ ] Admin sets `profiles.role = 'admin'` for themselves in SQL editor
- [ ] Remaining team members invited via /admin panel
- [ ] Internal URL shared with Hadiel IM department
