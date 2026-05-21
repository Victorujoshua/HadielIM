# 01 — Product Requirements Document (PRD)
## Hadiel IM Department Daily Operations App

**Version:** 1.0  
**Date:** May 2026  
**Owner:** Information Management Department, Hadiel HMO  
**Prepared for:** Claude Code build session

---

## 1. Problem Statement

The Information Management Department at Hadiel HMO currently manages its daily operations through a combination of email, WhatsApp group messages, and manual documentation. This creates:

- **No single source of truth** for task ownership and status
- **Duplication of work** when task visibility is low
- **Weak audit trails** — escalations and resolutions are scattered across chat threads
- **Manual EOD reporting** that is time-consuming and inconsistent
- **No historical record** of daily operations or individual performance

---

## 2. Product Vision

A lightweight, internal web application that gives the Hadiel IM Department a structured daily workspace — replacing WhatsApp coordination and manual logging with a real-time task board, assignment system, escalation tracker, and automated EOD reporting.

---

## 3. Target Users

| User Type | Role in App | Description |
|---|---|---|
| Team Member | Standard user | Creates, logs, and completes their assigned tasks |
| Team Lead | Admin/supervisor | Assigns tasks, oversees board, reviews reports |
| Admin | System admin | Manages team members and system configuration |

---

## 4. Core Features

### 4.1 Authentication
- Email + password login (internal use only)
- Role-based access: `Admin`, `Team Lead`, `Member`
- Session persistence

### 4.2 Daily Task Board
- A new board is auto-initialized each day
- Tasks carry forward automatically if unresolved (flagged as `Carried Over`)
- Task types: `Onboarding` | `Deactivation` | `Access Request` | `Bulk Email` | `Client Escalation` | `Platform Issue` | `Other`
- Task statuses: `Pending` → `In Progress` → `Completed` | `Escalated`
- Each task is assigned to one team member
- Real-time updates across all connected team members (Supabase Realtime)

### 4.3 Morning Briefing Panel
- Personal task queue per member (8:00–9:00 AM workflow)
- Highlights: carried-over tasks, new assignments, high-priority items
- Department-wide broadcast from Team Lead (daily task distribution announcement)

### 4.4 Task Execution & Activity Log
- Each task has a timestamped activity log
- Team members add notes/actions taken at each status update
- Resolution note required before marking a task `Completed`
- File attachment support (optional v1.1)

### 4.5 Escalation Manager
- Any task can be flagged `Escalated` with:
  - Escalation reason
  - Escalated-to (department or person name)
  - Timestamp
- Escalated tasks surface in a dedicated escalation view
- Team Lead receives in-app alert on new escalation

### 4.6 End-of-Day (EOD) Report
- Each member submits a personal EOD summary (4:30–5:30 PM)
- Fields: completed tasks count, pending tasks, issues encountered, escalations raised, observations
- Department-level aggregate report auto-generated from member submissions
- Report exportable as PDF or printable view
- All reports archived by date — searchable historical log

### 4.7 Team Management (Admin)
- Create and manage team member accounts
- Assign roles
- View individual workload and task history per member

### 4.8 Dashboard
- Daily stats: total tasks, completed, pending, escalated
- Per-member task counts
- Quick-access to active escalations

---

## 5. Non-Goals (v1.0)

- No integration with external systems (HMO core platform, email APIs)
- No push/email notifications (in-app only)
- No file attachments (deferred to v1.1)
- No mobile native app (web responsive only)
- No multi-department support (IM department only)

---

## 6. Success Metrics

| Metric | Target |
|---|---|
| Daily active usage | All IM team members log in daily |
| Task documentation rate | 100% of tasks have a resolution note |
| EOD report submission | ≥ 90% of members submit daily |
| Escalation response time | Escalations acknowledged within 1 hour |
| Manual WhatsApp coordination | Eliminated within 2 weeks of launch |

---

## 7. Constraints

- Internal use — no public-facing access
- Nigerian operational context (Lagos timezone: WAT, UTC+1)
- Must work on standard office laptops and mobile browsers
- Supabase free tier acceptable for v1.0 (team size < 20)
