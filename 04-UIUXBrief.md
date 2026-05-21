# 04 — UI/UX Design Brief
## Hadiel IM Department Daily Operations App

> **Brand Source:** Hadiel Brand Style Guide v1.0
> All colors, typography, spacing, and component styles pulled directly from the official Hadiel brand guide.

---

## 1. Design Philosophy

**Utilitarian clarity, Hadiel brand-native.** This is an internal ops tool used under daily pressure — tasks flying in, escalations to manage, EOD deadlines looming. The UI must be fast to scan, instant to act on, and zero-friction to navigate. It should feel like it belongs inside the Hadiel ecosystem — clean, calm, human-centered, and efficient.

**Direction:** Healthcare-grade ops dashboard. Light background (`#F8FAF9`), green-accented actions, strong whitespace, soft rounded corners. Minimal clutter, high readability, clear data hierarchy.

---

## 2. Design Tokens (Hadiel Brand Guide)

Paste into `globals.css` — used across all components:

```css
:root {
  /* Brand greens */
  --primary-green:   #00C16A;
  --deep-green:      #008C4F;
  --accent-green:    #35D68A;

  /* Neutrals */
  --white:           #FFFFFF;
  --off-white:       #F8FAF9;
  --light-gray:      #F1F3F2;
  --medium-gray:     #8B8F8D;
  --dark-gray:       #4B4F4D;
  --text-primary:    #111111;

  /* Functional */
  --success:         #22C55E;
  --warning:         #F59E0B;
  --error:           #EF4444;
  --info:            #3B82F6;

  /* Radius */
  --radius-sm:       8px;
  --radius-md:       12px;
  --radius-lg:       16px;
}
```

Also update shadcn's `--primary` in `globals.css` to use Hadiel green:
```css
:root {
  --primary: 156 100% 38%;          /* #00C16A */
  --primary-foreground: 0 0% 100%;
  --ring: 156 100% 38%;
}
```

---

## 3. Color Palette Map

```
Page background:       #F8FAF9   --off-white
Card background:       #FFFFFF   --white
Sidebar background:    #111111   --text-primary
Sidebar active:        #00C16A   left border + rgba(0,193,106,0.08) tint
Primary action:        #00C16A   --primary-green
Primary hover:         #008C4F   --deep-green
Text primary:          #111111   --text-primary
Text secondary:        #8B8F8D   --medium-gray
Border / dividers:     #F1F3F2   --light-gray

Task status colors:
  Pending:             #F59E0B   --warning
  In Progress:         #3B82F6   --info
  Completed:           #22C55E   --success
  Escalated:           #EF4444   --error
  Carried Over:        #8B8F8D   --medium-gray (muted badge)
```

---

## 4. Typography (Hadiel Brand Guide)

**Primary typeface:** Inter  
**Fallback:** Poppins  
**Mono (logs, timestamps):** JetBrains Mono

```css
/* globals.css */
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400&display=swap');

body {
  font-family: 'Inter', sans-serif;
  color: #111111;
  background: #F8FAF9;
}
```

### Type Scale

| Element        | Weight       | Size   | Usage |
|----------------|--------------|--------|-------|
| H1             | Bold 700     | 48px   | Auth screen title |
| H2             | SemiBold 600 | 36px   | Major section headers |
| H3             | SemiBold 600 | 28px   | Panel / card headers |
| Body Large     | Regular 400  | 18px   | Descriptions, intros |
| Body           | Regular 400  | 16px   | General UI text |
| Small          | Regular 400  | 14px   | Labels, metadata, badges |
| Button         | Medium 500   | 16px   | All button labels |
| Mono / Log     | Regular 400  | 13px   | Timestamps, IDs, activity log |

---

## 5. Layout System

### Spacing (Hadiel 8px grid)
```
8px   — tight padding, icon gaps
16px  — component internal padding
24px  — between related elements
32px  — card padding, section gaps
48px  — major vertical separation
64px  — page-level rhythm
```

### App Shell
```
┌────────────┬──────────────────────────────────────┐
│            │  Header (64px): Title · Clock · Bell  │
│  Sidebar   ├──────────────────────────────────────┤
│  (240px)   │                                       │
│  #111111   │  Page content area                    │
│            │  bg: #F8FAF9                          │
│            │  max-w-6xl, px-8, centered            │
│            │                                       │
└────────────┴──────────────────────────────────────┘
```

### Sidebar
- Background: `#111111`
- Text: `#FFFFFF`, Lucide icons, `strokeWidth={1.5}`
- **Active route:** `3px solid #00C16A` left border + `rgba(0,193,106,0.08)` bg tint + `#00C16A` text
- **Hover:** `rgba(255,255,255,0.06)` bg
- Bottom: user full name (Inter 500 14px) + role chip + logout

### Header
- Background: `#FFFFFF`
- Height: `64px`, `border-bottom: 1px solid #F1F3F2`
- Left: Page title — Inter SemiBold 600 18px `#111111`
- Right: WAT clock (Inter 400 14px `#8B8F8D`) → Bell icon (badge `#EF4444`) → Avatar + dropdown

---

## 6. Component Specifications

### Buttons

**Primary**
```css
background:    #00C16A;
color:         #FFFFFF;
border-radius: 12px;
font:          Inter 500 16px;
padding:       12px 24px;
hover:         #008C4F;
```

**Secondary / Outline**
```css
background:    transparent;
border:        1px solid #00C16A;
color:         #00C16A;
border-radius: 12px;
hover:         rgba(0,193,106,0.08) background;
```

**Destructive (Escalate / Deactivate)**
```css
background:    #EF4444;
color:         #FFFFFF;
border-radius: 12px;
hover:         #DC2626;
```

---

### Cards

```css
background:    #FFFFFF;
border-radius: 16px;
box-shadow:    0 4px 12px rgba(0,0,0,0.08);
padding:       24px;
/* No border stroke — shadow only */
```

Stat card with active green metric:
```css
border-left: 4px solid #00C16A;
```

Escalation/error card:
```css
border-left: 4px solid #EF4444;
```

---

### Inputs

```css
border:        1px solid #DADADA;
border-radius: 10px;
padding:       14px 16px;
font:          Inter 400 16px;
color:         #111111;

/* Focus */
border-color:  #00C16A;
box-shadow:    0 0 0 3px rgba(0,193,106,0.15);
```

---

### Task Card

```
┌──────────────────────────────────────────────┐
│ [TYPE BADGE]                  [STATUS BADGE] │
│ Task Title — Inter 600 16px #111111          │
│ Assigned to: Name · Created: 9:14 AM         │
│ [↩ Carried from 18 May]  ← if applicable    │
│──────────────────────────────────────────────│
│  [Start]   [Add Note]   [Escalate]           │
└──────────────────────────────────────────────┘
```

- Background: `#FFFFFF`, radius `16px`, shadow `0 4px 12px rgba(0,0,0,0.08)`
- Type badges: 11px Inter 500 uppercase pill
- Status badge: right-aligned, solid pill per status color

### Task Type Badges
```
Onboarding:         #DCFCE7 bg  /  #15803D text
Deactivation:       #FEE2E2 bg  /  #B91C1C text
Access Request:     #DBEAFE bg  /  #1D4ED8 text
Bulk Email:         #FEF9C3 bg  /  #92400E text
Client Escalation:  #FFEDD5 bg  /  #C2410C text
Platform Issue:     #F3E8FF bg  /  #7E22CE text
Other:              #F1F3F2 bg  /  #4B4F4D text   (Hadiel light-gray / dark-gray)
```

---

### Kanban Board

```
┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐
│  PENDING (n) │ │IN PROGRESS(n)│ │ COMPLETED(n) │ │ ESCALATED(n) │
│  #FEF9C3 bg  │ │  #DBEAFE bg  │ │  #DCFCE7 bg  │ │  #FEE2E2 bg  │
├──────────────┤ ├──────────────┤ ├──────────────┤ ├──────────────┤
│  TaskCard    │ │  TaskCard    │ │  TaskCard    │ │  TaskCard    │
└──────────────┘ └──────────────┘ └──────────────┘ └──────────────┘
```

- Column min-width: `280px`, independent scroll
- Column header: Inter 600 12px uppercase + count pill
- Escalated header text: `#EF4444`

---

### Dashboard Stats Cards

```
┌──────────────────────┐
│  🟢                  │  ← Lucide icon, #00C16A 24px
│  24                  │  ← Inter 700 40px #111111
│  Total Tasks Today   │  ← Inter 400 14px #8B8F8D
└──────────────────────┘
```

- Completed card: `border-left: 4px solid #00C16A`
- Escalated card: `border-left: 4px solid #EF4444`
- All: radius `16px`, shadow `0 4px 12px rgba(0,0,0,0.08)`

---

### Activity Log Entry

```
10:32 AM   John Adeyemi      "User account created. Benefit assigned."
10:45 AM   [system]          Status: Pending → In Progress
11:02 AM   John Adeyemi      Status: In Progress → Completed
                             Resolution: "Onboarding complete. Access confirmed."
```

- Timestamp: JetBrains Mono 400 13px `#8B8F8D`
- Name: Inter 600 14px `#111111`
- Note: Inter 400 14px `#4B4F4D`
- System events: Inter 400 italic 14px `#8B8F8D`
- Resolution note: `border-left: 3px solid #00C16A`, `bg: rgba(0,193,106,0.05)`, Inter 400 14px

---

### EOD Form

- Card: `#FFFFFF`, radius `16px`, padding `32px`
- Auto-populated counts: read-only stat chips — `#00C16A` border, `#00C16A` value text, `#8B8F8D` label
- Textareas: Hadiel input style (green focus ring)
- Submit: full-width primary green button
- Submitted state: `bg #DCFCE7`, `border #00C16A`, `text #15803D`, Lucide `CheckCircle2` icon

---

## 7. Iconography

**Library:** Lucide React (Hadiel-recommended)  
**Style:** `strokeWidth={1.5}`, `size={20}`

```
Dashboard:    LayoutDashboard
Board:        Kanban
My Tasks:     CheckSquare
Escalations:  AlertTriangle
Reports:      FileText
Admin:        Users
Logout:       LogOut
Pending:      Clock
In Progress:  Loader2
Completed:    CheckCircle2
Escalated:    AlertCircle
Bell:         Bell
Carry Over:   RefreshCw
Add Note:     MessageSquare
```

---

## 8. Responsive Behavior

- **Desktop (1280px+):** Full sidebar (240px) + 4-column kanban
- **Tablet (768–1280px):** Sidebar collapses to 64px icon-only rail, board scrolls horizontally
- **Mobile (< 768px):** Bottom tab bar (5 items) replaces sidebar, board renders as vertical card list grouped by status

---

## 9. Empty & Loading States

- **Empty board:** Lucide `ClipboardList` 48px `#8B8F8D` + "No tasks yet today. Create the first one." + primary green CTA
- **Loading:** Skeleton cards — `bg #F1F3F2`, `animate-pulse`, 3 per column
- **EOD submitted:** `bg #DCFCE7`, Lucide `CheckCircle2` `#00C16A`, "Report submitted at 4:47 PM. See you tomorrow."

---

## 10. Key Interaction Patterns

- **Status transition:** Action button → optimistic UI → Supabase confirm → Sonner toast
- **Escalate flow:** shadcn Dialog → Reason textarea + Escalated To input → red Escalate button → column update
- **Complete task:** Dialog → Resolution Note (required, blocks submit if empty) → green Confirm → Completed column
- **Carry-over badge:** Gray pill — hover tooltip "Carried from [original date]"
- **Notification bell:** Dropdown — unread escalations in bold, `#EF4444` badge count

---

## 11. shadcn/ui Components

```
Button, Badge
Card, CardHeader, CardContent, CardFooter
Dialog, DialogContent, DialogHeader, DialogFooter, DialogTitle
Textarea, Input, Label
Select, SelectTrigger, SelectContent, SelectItem
Separator, Skeleton
Sonner (toast notifications — not Toast)
Avatar, AvatarFallback, AvatarImage
DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem
Tabs, TabsList, TabsTrigger, TabsContent
Table, TableHeader, TableBody, TableRow, TableHead, TableCell
Tooltip, TooltipTrigger, TooltipContent, TooltipProvider
```

---

## 12. Mail Inbox Page — `/inbox`

### Purpose
Displays all inbound emails received via Zoho Mail webhook. Any team member can view the inbox and convert an email into a task or dismiss it as irrelevant.

### Page Layout

```
┌──────────────────────────────────────────────────────────────┐
│  📬 Mail Inbox                    [Pending: 4] [Today: 12]   │
├────────────────┬─────────────────────────────────────────────┤
│ Pending (4)    │ Converted (8)  │ Dismissed (0)              │  ← Tabs
├────────────────┴─────────────────────────────────────────────┤
│  FROM              SUBJECT              TYPE       TIME       │
│─────────────────────────────────────────────────────────────│
│  hr@employer.com   Onboarding - Ada J  [Onboarding] 9:02AM   │
│  ▼ expanded row:                                              │
│    Body preview: "Please onboard the above..."               │
│    [→ Convert to Task]   [Dismiss]                           │
│─────────────────────────────────────────────────────────────│
│  it@company.ng     Access Request - IT [Access Req] 8:45AM   │
│  admin@client.com  Deactivation - Tola [Deactivat]  8:30AM   │
└──────────────────────────────────────────────────────────────┘
```

### Tab States

**Pending tab** — emails awaiting action
- Table rows are clickable to expand/collapse body preview
- Each expanded row shows: full body text + Convert + Dismiss buttons
- New emails appear at top in real-time (Supabase Realtime)
- Unread indicator: bold sender + subject if received in last 30 mins

**Converted tab** — audit trail
- Extra columns: Converted to (task title, green link) | Converted by | Time
- Read-only — no actions

**Dismissed tab** — irrelevant emails
- Extra columns: Dismissed by | Reason | Time
- "Restore" button to move back to Pending

### Inbox Item Row
```
┌─────────────────────────────────────────────────────────────┐
│  [Avatar initials]  sender@email.com                        │
│  Subject line — Inter 500 14px #111111                      │
│  [TYPE BADGE]                              9:02 AM  [↓]     │
└─────────────────────────────────────────────────────────────┘

Expanded:
┌─────────────────────────────────────────────────────────────┐
│  Email body (Inter 400 14px #4B4F4D, max 300px scrollable)  │
│                                                             │
│  [→ Convert to Task]          [Dismiss]                     │
└─────────────────────────────────────────────────────────────┘
```

- Row background: `#FFFFFF`
- Expanded row bg: `#F8FAF9`
- Unread (< 30 mins): left border `3px solid #00C16A`
- Convert button: primary green
- Dismiss button: secondary outline, `#EF4444` text

### Convert to Task — Side Panel / Dialog

Opens a pre-filled task creation dialog when user clicks "Convert to Task":

```
┌─────────────────────────────────────────────┐
│  Convert Email to Task                   ✕  │
│─────────────────────────────────────────────│
│  From: hr@employer.com                       │
│  Subject: Onboarding Request - Ada Johnson  │  ← read-only
│─────────────────────────────────────────────│
│  Task Title *                               │
│  [Onboarding Request - Ada Johnson      ]   │  ← pre-filled, editable
│                                             │
│  Task Type *                                │
│  [Onboarding ▼                          ]   │  ← auto-detected, editable
│                                             │
│  Description                                │
│  [Email body pre-filled here...         ]   │  ← editable textarea
│                                             │
│  Assign To *                                │
│  [Select team member ▼                  ]   │
│                                             │
│  [Cancel]          [Create Task →]          │
└─────────────────────────────────────────────┘
```

On submit:
- Creates task in `tasks` table
- Auto-logs: "Created from email — [sender_email]" in `task_logs`
- Updates `mail_inbox` row: `status = 'converted'`, `converted_to`, `converted_by`, `converted_at`
- Toast: "Task created from email"
- Row moves to Converted tab

### Dismiss Dialog

```
┌─────────────────────────────────────────┐
│  Dismiss Email                       ✕  │
│─────────────────────────────────────────│
│  Reason (optional)                      │
│  [Not relevant to our department    ]   │
│                                         │
│  [Cancel]          [Dismiss]            │
└─────────────────────────────────────────┘
```

### Sidebar Nav Item
- Icon: `Inbox` (Lucide)
- Label: Mail Inbox
- Badge: pending count in `#00C16A` (green — not red, not an alert)
- Position: between My Tasks and Escalations

### Skeleton Loading State
- 5 skeleton rows: gray animated pulse bars mimicking the row layout
- `bg #F1F3F2`, `animate-pulse`

### Empty States
- Pending empty: Lucide `MailCheck` icon + "No new emails. All caught up."
- Converted empty: Lucide `MailOpen` icon + "No emails converted yet today."
