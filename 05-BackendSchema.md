# 05 — Backend Schema
## Hadiel IM Department Daily Operations App

**Database:** Supabase (PostgreSQL)  
**Auth:** Supabase Auth (`auth.users`)  
**RLS:** Enabled on all tables

---

## 1. Schema Overview

```
auth.users (Supabase managed)
    │
    └── profiles (1:1)
            │
            ├── tasks (assignee_id, created_by)
            │       │
            │       ├── task_logs (task_id)
            │       └── escalations (task_id)
            │
            ├── eod_reports (member_id)
            │
            └── mail_inbox (converted_by)
                    │
                    └── → tasks.id (converted_to)
```

---

## 2. Table Definitions

### `profiles`
Extends `auth.users` with role and display info.

```sql
CREATE TABLE profiles (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name   TEXT NOT NULL,
  email       TEXT NOT NULL,
  role        TEXT NOT NULL DEFAULT 'member'
                CHECK (role IN ('member', 'team_lead', 'admin')),
  is_active   BOOLEAN NOT NULL DEFAULT true,
  avatar_url  TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

---

### `tasks`
Core task record for each operational request.

```sql
CREATE TABLE tasks (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title           TEXT NOT NULL,
  description     TEXT,
  type            TEXT NOT NULL
                    CHECK (type IN (
                      'onboarding', 'deactivation', 'access_request',
                      'bulk_email', 'client_escalation', 'platform_issue', 'other'
                    )),
  status          TEXT NOT NULL DEFAULT 'pending'
                    CHECK (status IN ('pending', 'in_progress', 'completed', 'escalated')),
  assignee_id     UUID NOT NULL REFERENCES profiles(id),
  created_by      UUID NOT NULL REFERENCES profiles(id),
  date            DATE NOT NULL DEFAULT CURRENT_DATE,  -- WAT date of the task
  carried_over    BOOLEAN NOT NULL DEFAULT false,
  source_task_id  UUID REFERENCES tasks(id),           -- original task if carried over
  resolution_note TEXT,                                -- required on completion
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX tasks_date_idx ON tasks(date);
CREATE INDEX tasks_assignee_idx ON tasks(assignee_id);
CREATE INDEX tasks_status_idx ON tasks(status);
```

---

### `task_logs`
Chronological activity log per task.

```sql
CREATE TABLE task_logs (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id     UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  note        TEXT NOT NULL,
  action      TEXT,                    -- e.g. 'status_change', 'note_added', 'escalated'
  metadata    JSONB,                   -- e.g. { from: 'pending', to: 'in_progress' }
  created_by  UUID NOT NULL REFERENCES profiles(id),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX task_logs_task_idx ON task_logs(task_id);
```

---

### `escalations`
Escalation record linked to a task.

```sql
CREATE TABLE escalations (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id         UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  reason          TEXT NOT NULL,
  escalated_to    TEXT NOT NULL,       -- department name or person name (free text)
  resolution_note TEXT,
  resolved        BOOLEAN NOT NULL DEFAULT false,
  created_by      UUID NOT NULL REFERENCES profiles(id),
  resolved_by     UUID REFERENCES profiles(id),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  resolved_at     TIMESTAMPTZ
);

CREATE INDEX escalations_task_idx ON escalations(task_id);
CREATE INDEX escalations_resolved_idx ON escalations(resolved);
```

---

### `eod_reports`
End-of-day submission per member per day.

```sql
CREATE TABLE eod_reports (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id           UUID NOT NULL REFERENCES profiles(id),
  date                DATE NOT NULL DEFAULT CURRENT_DATE,
  completed_count     INT NOT NULL DEFAULT 0,
  pending_count       INT NOT NULL DEFAULT 0,
  escalations_count   INT NOT NULL DEFAULT 0,
  issues              TEXT,
  observations        TEXT,
  follow_ups          TEXT,
  submitted_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  UNIQUE(member_id, date)              -- one report per member per day
);

CREATE INDEX eod_reports_date_idx ON eod_reports(date);
CREATE INDEX eod_reports_member_idx ON eod_reports(member_id);
```

---

### `mail_inbox`
Inbound email log. One row per email received via Zoho Mail outgoing webhook.

```sql
CREATE TABLE mail_inbox (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  -- Email content
  sender_email    TEXT NOT NULL,
  sender_name     TEXT,
  subject         TEXT NOT NULL,
  body            TEXT,
  received_at     TIMESTAMPTZ NOT NULL,

  -- Auto-detection
  detected_type   TEXT DEFAULT 'other'
                    CHECK (detected_type IN (
                      'onboarding', 'deactivation', 'access_request',
                      'bulk_email', 'client_escalation', 'platform_issue', 'other'
                    )),

  -- Lifecycle
  status          TEXT NOT NULL DEFAULT 'pending'
                    CHECK (status IN ('pending', 'converted', 'dismissed')),

  -- Conversion tracking
  converted_to    UUID REFERENCES tasks(id),       -- task created from this email
  converted_by    UUID REFERENCES profiles(id),    -- who converted it
  converted_at    TIMESTAMPTZ,

  -- Dismissal tracking
  dismissed_by    UUID REFERENCES profiles(id),
  dismissed_at    TIMESTAMPTZ,
  dismiss_reason  TEXT,

  -- Audit
  raw_payload     JSONB,                           -- full Zoho webhook payload
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX mail_inbox_status_idx    ON mail_inbox(status);
CREATE INDEX mail_inbox_received_idx  ON mail_inbox(received_at DESC);
CREATE INDEX mail_inbox_type_idx      ON mail_inbox(detected_type);
```

---

## 3. Row Level Security (RLS) Policies

### `profiles`
```sql
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- All authenticated users can view all profiles (needed for assignment dropdowns)
CREATE POLICY "profiles_select" ON profiles
  FOR SELECT USING (auth.role() = 'authenticated');

-- Users can update their own profile only
CREATE POLICY "profiles_update_own" ON profiles
  FOR UPDATE USING (auth.uid() = id);

-- Only admins can insert/delete profiles (via service role in API routes)
```

### `tasks`
```sql
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

-- All authenticated users can view all tasks
CREATE POLICY "tasks_select" ON tasks
  FOR SELECT USING (auth.role() = 'authenticated');

-- Authenticated users can create tasks
CREATE POLICY "tasks_insert" ON tasks
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- Assignee or creator can update their tasks; team_lead/admin can update any
CREATE POLICY "tasks_update" ON tasks
  FOR UPDATE USING (
    auth.uid() = assignee_id
    OR auth.uid() = created_by
    OR EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid()
      AND role IN ('team_lead', 'admin')
    )
  );
```

### `task_logs`
```sql
ALTER TABLE task_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "task_logs_select" ON task_logs
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "task_logs_insert" ON task_logs
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');
```

### `escalations`
```sql
ALTER TABLE escalations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "escalations_select" ON escalations
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "escalations_insert" ON escalations
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- Only team_lead/admin can resolve escalations
CREATE POLICY "escalations_update" ON escalations
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid()
      AND role IN ('team_lead', 'admin')
    )
  );
```

### `eod_reports`
```sql
ALTER TABLE eod_reports ENABLE ROW LEVEL SECURITY;

-- Members see only their own; team_lead/admin see all
CREATE POLICY "eod_reports_select" ON eod_reports
  FOR SELECT USING (
    auth.uid() = member_id
    OR EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid()
      AND role IN ('team_lead', 'admin')
    )
  );

-- Members can only insert/update their own
CREATE POLICY "eod_reports_insert" ON eod_reports
  FOR INSERT WITH CHECK (auth.uid() = member_id);

CREATE POLICY "eod_reports_update" ON eod_reports
  FOR UPDATE USING (auth.uid() = member_id);
```

### `mail_inbox`
```sql
ALTER TABLE mail_inbox ENABLE ROW LEVEL SECURITY;

-- All authenticated users can view all inbox items
CREATE POLICY "mail_inbox_select" ON mail_inbox
  FOR SELECT USING (auth.role() = 'authenticated');

-- Only the webhook service role can insert (via API route using service key)
-- No direct insert from authenticated users
CREATE POLICY "mail_inbox_insert" ON mail_inbox
  FOR INSERT WITH CHECK (false);   -- blocked for normal users; API route uses service role

-- Any authenticated user can update (convert or dismiss)
CREATE POLICY "mail_inbox_update" ON mail_inbox
  FOR UPDATE USING (auth.role() = 'authenticated');
```

---

## 4. Triggers

### Auto-update `updated_at` on tasks
```sql
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER tasks_updated_at
  BEFORE UPDATE ON tasks
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
```

### Auto-create profile on user signup
```sql
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, email, full_name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email)
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();
```

---

## 5. Realtime Configuration

Enable Realtime on these tables in Supabase dashboard:
- `tasks` — full broadcast
- `escalations` — insert events
- `eod_reports` — insert events (for Team Lead dashboard)
- `mail_inbox` — insert events (new email appears live on /inbox)

---

## 6. Useful Queries

### Get today's board (all tasks for today)
```sql
SELECT t.*, 
       a.full_name AS assignee_name,
       c.full_name AS created_by_name
FROM tasks t
JOIN profiles a ON t.assignee_id = a.id
JOIN profiles c ON t.created_by = c.id
WHERE t.date = CURRENT_DATE
ORDER BY t.created_at ASC;
```

### Get yesterday's unresolved tasks for carry-forward
```sql
SELECT * FROM tasks
WHERE date = CURRENT_DATE - INTERVAL '1 day'
  AND status IN ('pending', 'in_progress');
```

### Get department EOD summary for a given date
```sql
SELECT 
  p.full_name,
  e.completed_count,
  e.pending_count,
  e.escalations_count,
  e.issues,
  e.observations,
  e.follow_ups,
  e.submitted_at
FROM eod_reports e
JOIN profiles p ON e.member_id = p.id
WHERE e.date = '2026-05-19'
ORDER BY e.submitted_at ASC;
```

### Get all pending inbox items (ordered newest first)
```sql
SELECT * FROM mail_inbox
WHERE status = 'pending'
ORDER BY received_at DESC;
```

### Get converted inbox items with linked task info
```sql
SELECT 
  m.*,
  t.title        AS task_title,
  t.status       AS task_status,
  p.full_name    AS converted_by_name
FROM mail_inbox m
LEFT JOIN tasks    t ON m.converted_to = t.id
LEFT JOIN profiles p ON m.converted_by = p.id
WHERE m.status = 'converted'
ORDER BY m.converted_at DESC;
```

### Subject keyword → task type detection (reference logic)
```
Subject contains (case-insensitive)     →  detected_type
─────────────────────────────────────────────────────────
onboard                                 →  onboarding
deactivat / offboard / terminate        →  deactivation
access / permission / provision         →  access_request
bulk / blast / broadcast                →  bulk_email
escalat / complaint / urgent            →  client_escalation
issue / error / problem / bug / fault   →  platform_issue
(no match)                              →  other
```
