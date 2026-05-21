# 03 — App Flow Document
## Hadiel IM Department Daily Operations App

---

## 1. Authentication Flow

```
User visits app URL
        │
        ▼
  Middleware checks session
        │
   ┌────┴────┐
No session   Has session
        │           │
        ▼           ▼
   /login      /dashboard
        │
  Enter email + password
        │
  Supabase Auth validates
        │
   ┌────┴────┐
  Fail      Pass
        │        │
  Error msg  Save session cookie
                  │
              /dashboard
```

---

## 2. Daily Workflow (Happy Path)

### 8:00 AM — Member logs in

```
Login → Dashboard
  │
  ├── See: Today's date, WAT time
  ├── See: My Task Queue (personal view)
  │     ├── Carried-over tasks from yesterday (flagged)
  │     └── Newly assigned tasks
  └── See: Department Stats (total tasks, pending, completed, escalated)
```

### 8:30 AM — Team Lead broadcasts daily task list

```
Team Lead → Board Page
  │
  ├── Create new tasks (from email/requests that came in)
  ├── Assign each task to a team member
  └── Optionally post a "Morning Briefing" note visible to all
```

### 9:00 AM – 1:00 PM — Task Execution

```
Member → My Tasks
  │
  ├── Pick a task → Open Task Detail
  │     ├── Read task info + type + any previous notes
  │     ├── Click "Start" → status: Pending → In Progress
  │     ├── Add activity log note (e.g. "User account created in portal")
  │     └── Click "Complete" → Resolution note required → status: Completed
  │
  └── If task cannot be resolved:
        ├── Click "Escalate"
        ├── Fill: Reason + Escalated To
        └── Status → Escalated (appears on Escalation board)
```

### Throughout the Day — Escalation Handling

```
Escalation flagged
  │
  ├── Escalation Manager page updates (realtime)
  ├── Team Lead sees alert badge
  └── Team Lead acknowledges + adds resolution note
        │
        ├── Resolved internally → update escalation record
        └── Forwarded externally → note the outcome
```

### 4:30 PM — EOD Report Submission

```
Member → Reports → Submit EOD
  │
  ├── Form auto-populates:
  │     ├── Completed task count (from DB)
  │     ├── Pending task count (from DB)
  │     └── Escalations count (from DB)
  │
  ├── Member fills in:
  │     ├── Issues encountered (free text)
  │     ├── Operational observations (free text)
  │     └── Any flagged follow-ups
  │
  └── Submit → EOD record saved
```

### 5:00 PM — Department Report (Team Lead)

```
Team Lead → Reports → Today's Department Report
  │
  ├── See all member EOD submissions aggregated
  ├── Department totals: completed / pending / escalated
  ├── All member notes in one view
  └── Export / Print
```

---

## 3. Page-by-Page Flow

### `/dashboard`
- Entry point after login
- Shows: Date, personal task summary, department-wide stats
- Quick links: New Task, Board, Escalations, EOD Report

### `/board`
- Full department task board (all members, today's date)
- Columns: `Pending` | `In Progress` | `Completed` | `Escalated`
- Filter by: Assignee, Task Type
- Real-time updates — tasks move columns without page refresh
- Team Lead can create + assign tasks from this view

### `/tasks/new`
- Create task form
- Fields: Title, Type (dropdown), Description, Assign To (dropdown of team members)
- Only Team Lead / Admin can assign to others; Members default to self

### `/tasks/[id]`
- Task detail view
- Shows: Title, Type, Status, Assignee, Created By, Date
- Activity Log: chronological list of all notes/actions
- Actions: Start | Add Note | Complete (requires resolution note) | Escalate
- Carried-over banner if task was from a previous day

### `/escalations`
- All active escalations
- Columns: Task title, Reason, Escalated To, Time elapsed, Status
- Team Lead can mark resolved + add resolution note
- Filter: Active | Resolved

### `/reports`
- Member view: Submit EOD form + personal submission history
- Team Lead/Admin view: Department report for any date + export

### `/admin`
- Team member list: name, email, role, status (active/inactive)
- Create new member (triggers Supabase invite email)
- Edit role, deactivate account

---

## 4. Task State Machine

```
         ┌─────────┐
         │ PENDING  │◄─────────────────────┐
         └────┬─────┘                      │
              │ Start                      │ (Carry Forward — next day)
              ▼
        ┌───────────┐
        │ IN PROGRESS│
        └──────┬─────┘
               │
       ┌───────┴───────┐
       │               │
       ▼               ▼
  ┌─────────┐    ┌───────────┐
  │COMPLETED│    │ ESCALATED │
  └─────────┘    └─────┬─────┘
                       │
                  ┌────┴────┐
                  │Resolved?│
                  └────┬────┘
                       │ Yes
                       ▼
                  ┌─────────┐
                  │ CLOSED  │
                  └─────────┘
```

---

## 5. Carry-Forward Logic

```
On first board page load of a new day (WAT):
  1. Query: SELECT tasks WHERE date = yesterday AND status IN ('pending', 'in_progress')
  2. For each: INSERT new task with same fields + carried_over = true + date = today
  3. Original task records are NOT deleted (historical record preserved)
  4. New tasks appear on today's board with "Carried Over" badge
```

---

## 6. Navigation Structure

```
Sidebar (all roles):
├── Dashboard
├── Board
├── My Tasks
├── Escalations
└── Reports

Sidebar (Team Lead / Admin adds):
├── Department Report
└── Admin Panel (Admin only)

Header:
├── Today's date + time (WAT)
├── Notification bell (escalation alerts)
└── User avatar + logout
```
