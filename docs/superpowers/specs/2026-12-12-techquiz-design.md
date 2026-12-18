# TECHQUIZ — System Design Document

**Project Title:** TECHQUIZ — A Multi-Part Full-Stack Assessment & Skill-Based Job Recommendation Platform  
**Context:** Master of Computer Applications (MCA) College Project (RGPV Bhopal / IPS Academy, Session 2025–2027), grounded in [TechQuiz_Project_Synopsis_Updated.pdf](../../../TechQuiz_Project_Synopsis_Updated.pdf).  
**Date:** 2026-12-12

---

## 1. Intent and Why

TECHQUIZ bridges academic technical assessment and corporate hiring. Candidates prove their skill in timed technical quizzes across categories and difficulty tiers; the backend evaluates answers securely on the server, awards Verified Skill Badges for high performers (≥ 80%) or skill-gap feedback below threshold, and automatically matches candidates to recruiter job openings whose minimum cutoff scores they clear.

Because this project will be demonstrated live in a college lab/viva environment, reliability without external internet dependencies is critical. Every core workflow—login, quiz taking, CSV bulk import, job posting, recommendation matching, and application status confirmation—must work end-to-end on a local Windows laptop running Node.js and MongoDB.

---

## 2. Goals, Non-Goals, and Anti-Goals

### Goals
1. **Synopsis Fidelity:** Implement the MERN architecture, dual-frontend segmentation (`frontend/` + `admin/`), 8 core data entities, and all 10 system features specified in `TechQuiz_Project_Synopsis_Updated.pdf`.
2. **Offline-Safe Auth + Svix Compliance:** Provide built-in email/password authentication (bcrypt + JWT) for `student`, `admin`, and `recruiter` roles so viva demos never depend on external auth servers, while implementing a real Svix-verified `POST /webhook` endpoint for third-party user-sync events.
3. **Tamper-Proof Assessment & Hiring Cooldown:** Calculate all scores exclusively on the backend and enforce corporate-style re-test cooldowns (6 months / 180 days default, or 1 year / 365 days configurable per quiz).
4. **Closed-Loop Recruitment Workflow:** Automatically generate job recommendations on quiz submission (`score >= job.min_cutoff_score`), allow one-click student applications, let recruiters update application statuses (`Shortlisted` / `Rejected`), and surface those updates back to the student as confirmation.
5. **Viva-Ready Demo Data:** Include a database seed script (categories, quizzes, questions, jobs, demo accounts) and a sample CSV file for live Bulk CSV Question Import demonstration.

### Non-Goals
- External third-party hosted login UI (e.g., Clerk frontend widgets), intentionally replaced by built-in JWT auth.
- Live camera/audio proctoring or OS-level browser lockdown.
- Email/SMS/push notifications (status confirmations live inside the candidate portal).
- Cloud production deployment pipelines (local Windows dev/demo execution is the target).

### Anti-Goals (Failure Modes to Prevent)
- **Leaking Answer Keys:** Never send `is_correct` or correct answer identifiers to the client when serving a quiz attempt.
- **Bypassable Cooldown:** Never rely solely on frontend UI disabling for the 6-month/1-year re-test lock; the backend must reject unauthorized re-attempts before serving questions or accepting submissions.
- **Single Monolithic Frontend:** Never merge the Student app and Admin/Recruiter portal into one codebase/port; synopsis constraint 2.5.1 requires isolated `frontend/` and `admin/` React apps.
- **Broken Viva Demo State:** Never start with an empty database that requires manual setup before showing quizzes or recommendations.

---

## 3. Environment and Constraints

### Verified Local Environment
- **OS:** Windows
- **Node.js:** `v22.23.1` (`npm 11.3.0`)
- **Git:** `git version 2.56.1.windows.1`
- **Database:** Local `MongoDB Server` service installed and running

### Repository & App Segmentation
Workspace `d:\techquiz` will be organized into three isolated packages:
- `backend/` — Node.js + Express.js REST API, Mongoose ODM models, JWT/role middleware, Svix webhook receiver, recommendation engine, and seed script.
- `frontend/` — React.js (v18+, Vite) + Tailwind CSS **Student / Candidate Portal**.
- `admin/` — React.js (v18+, Vite) + Tailwind CSS **Admin & Recruiter Portal** (role-gated views after login).

### Core Data Model (Aligned with Synopsis Section 2.2)
1. **User:** `username`, `email`, `role` (`student` | `admin` | `recruiter`), `password_hash`, `external_id` (optional, for Svix webhook sync), `created_at`.
2. **Category:** `name`, `description`, `created_at`.
3. **Quiz:** `title`, `category` (ref `Category`), `created_by` (ref `User`), `time_limit` (minutes), `difficulty` (`Basic` | `Intermediate` | `Advanced`), `cooldown_days` (`180` default; configurable `180` or `365`), `is_published`, `created_at`.
4. **Question:** `quiz` (ref `Quiz`), `content`, `topic` (string, e.g. `Hooks`, `Routing`, used for skill-gap breakdown), `points`, `type` (`single` | `true_false`, default `single`), and associated **Options** (`text`, `is_correct` — strictly one correct option, stripped from student quiz-fetch payloads).
5. **QuizAttempt *(Agent Call)*:** `user` (ref `User`), `quiz` (ref `Quiz`), `started_at`, `expires_at`, `status` (`in_progress` | `submitted`), ensuring refreshes resume the real server clock and preventing timer resets.
6. **Result:** `user` (ref `User`), `quiz` (ref `Quiz`), `attempt` (ref `QuizAttempt`), `score` (percentage 0–100), `earned_points`, `total_points`, `total_questions`, `correct_count`, `time_spent_seconds`, `badge_awarded` (boolean, `true` when `score >= 80`), `topic_breakdown` (per-topic earned/total stats), `answers_summary` (question, selected option, correct option revealed post-submit, `is_correct`, `topic`), `completed_at`.
7. **Job:** `recruiter` (ref `User`), `category` (ref `Category`), `title`, `company_name`, `min_cutoff_score` (percentage), `experience_level`, `location`, `is_active`, `created_at`.
8. **Recommendation:** `result` (ref `Result`), `user` (ref `User`), `job` (ref `Job`), `match_score`, `status` (`recommended` | `applied` | `shortlisted` | `rejected`), `recruiter_note` (optional, builder's default), `recommended_at`, `updated_at`. Unique compound index on `(user, job)`.

---

## 4. Architecture & Decisions Made

### 4.1 Authentication & Svix Webhook (User-Confirmed)
- **Standard Login/Signup:** Built-in email/password registration and login using `bcrypt` password hashing and signed `JWT` tokens containing `user_id` and `role`.
  - `frontend/` authenticates `student` accounts.
  - `admin/` authenticates `admin` and `recruiter` accounts and enforces role-based views/actions.
  - Note: Exactly **1 seeded Admin account** is provisioned (`admin@techquiz.com`) *(User-Confirmed)*; public registration creates `student` accounts on `frontend/` or `recruiter` accounts on `admin/`, and `admin` role cannot be created via public signup or UI. Seeded demo accounts for Student and Recruiter are also included for immediate viva login.
- **Svix Webhook Receiver *(Agent Call for Schema Details)*:** `POST /webhook` uses the `svix` library to cryptographically verify `svix-id`, `svix-timestamp`, and `svix-signature` headers against `SVIX_WEBHOOK_SECRET`, parsing raw request body before JSON middleware, and upserting `User` documents in MongoDB on `user.created` / `user.updated` events. It supports both Clerk-style nested payloads (`data.id`, `data.email_addresses[0].email_address`, `data.username`, `data.public_metadata.role`) and clean flat payloads (`external_id`, `email`, `username`, `role`). `User.password_hash` is optional so webhook-synced users persist cleanly; if a passwordless synced account attempts password login, the API returns a clear explanatory error.

### 4.2 Assessment Flow, Scoring & Cooldown Policy (User-Confirmed)
1. **Browse & Filter:** Students browse published quizzes filtered by `Category` and `Difficulty` (`Basic`, `Intermediate`, `Advanced`).
2. **Cooldown Lock (TCS/Accenture Model):**
   - A student **cannot** immediately retake a quiz they have already submitted.
   - Default cooldown is **6 months (`180` days)**; Admins can configure **`180` days (6 months)** or **`365` days (1 year)** when creating/editing a quiz *(Agent Call for Admin form options)*.
   - Backend checks `Result` for the latest `completed_at` matching `(user, quiz)`. If `now < completed_at + cooldown_days`, both quiz-start and quiz-submit endpoints return an error with `next_eligible_at`.
   - Frontend shows the locked state and next eligible attempt date on quiz cards.
3. **Timed Attempt, Anti-Cheating & Post-Submit Review *(Agent Call for Attempt Lifecycle)*:**
   - Starting a quiz creates (or resumes) a server-side `QuizAttempt` with `started_at` and `expires_at = started_at + time_limit`. Refreshing the browser resumes the existing attempt and remaining server time rather than resetting the clock.
   - Quiz-attempt questions include `topic`, `points`, `type` (`single` or `true_false`), and `options` **without** `is_correct`.
   - Frontend runs a countdown timer synced to `expires_at` and auto-submits when time expires.
   - Backend accepts submissions up to `expires_at + 30s` grace window. If a submission arrives late (or an expired attempt is finalized), the backend grades whatever answers were submitted (saving `Result` and triggering the 180/365-day cooldown) so letting the clock expire cannot bypass cooldown.
   - Backend computes score from authoritative DB answer keys (`points` awarded for matching the single correct option), saves `Result`, awards a **Verified Skill Badge** if `score >= 80%`, generates topic-wise **Skill-Gap Feedback** (`topic_breakdown`), and—because re-tests are locked for 6–12 months—includes Right/Wrong status plus the **correct answer** per question in the post-submit Result review *(User-Confirmed)*.

### 4.3 Job Recommendation, One-Click Apply & Candidate Visibility (User-Confirmed)
1. **Automated Matching & Job Backfill *(Agent Call for Backfill & Uniqueness)*:**
   - Immediately after saving a `Result`, the recommendation engine queries active `Job` documents matching the quiz's `Category` where `result.score >= job.min_cutoff_score`, computes `match_score`, and upserts `Recommendation` records keyed uniquely on `(user, job)`.
   - Creating or updating an active `Job` (or lowering `min_cutoff_score`) also runs a **backfill pass** over existing qualifying `Result`s in that `Category` so students locked in a 6-month cooldown still receive newly posted matching jobs during live demos.
   - Re-matching never overwrites an existing `'applied'`, `'shortlisted'`, or `'rejected'` status—only `'recommended'` rows can have their `result` / `match_score` updated if a higher qualifying score is earned.
2. **One-Click Apply:** On the Student Results / Recommendations dashboard, candidates click **Apply** on eligible jobs, updating `Recommendation.status` from `recommended` to `applied`.
3. **Recruiter Dual Candidate Views & Status Confirmation *(User-Confirmed)*:**
   - In `admin/`, Recruiters create/manage their `Job` listings (title, company, category, experience level, location, minimum cutoff score).
   - Recruiters get **two candidate views**:
     1. **Applied Candidates:** Students who clicked Apply on the recruiter's jobs—showing candidate name/email, quiz score, difficulty tier, and Verified Skill Badge—where the recruiter updates status to `shortlisted` or `rejected` (with optional `recruiter_note`).
     2. **Pre-Qualified / Verified Badge Talent Pool:** Candidates holding Verified Skill Badges (`score >= 80%`) or qualifying category scores (read-only talent discovery view aligned with Synopsis Section 2.3.3).
   - Students see the updated `Applied` / `Shortlisted` / `Rejected` status (and note, if present) in their Applications section on `frontend/` as hiring confirmation.
   - *(Agent Call for Admin vs Recruiter separation)*: `admin` manages categories, quizzes, CSV imports, and aggregate platform analytics, while `recruiter` owns job postings and candidate hiring status updates.

### 4.4 Admin Bulk CSV Import & Analytics
- Admins can create categories, create quizzes manually (including `cooldown_days`: 6 months / 1 year, and `topic` per question), and **Bulk Import Questions via CSV**:
  - Frontend parses CSV (supporting `topic`, `question`, options, `correct_option`, `points`, `type`), previews/extracts quiz metadata (`technology`/category, `level`/difficulty, `questions`), and submits normalized JSON to the backend API to create/populate a Quiz.
  - Admin dashboard displays platform analytics (total users, quizzes, attempts, pass/badge rate, active jobs/applications).

---

## 5. What Is Left to the Builder

The builder has full freedom over these implementation details without needing further sign-off:
1. **Mongoose Schema Details:** Whether `Option` is embedded in `Question` or stored in a separate collection (as long as the 8 ER entities are cleanly represented and `is_correct` is never leaked to students).
2. **API Route Naming & Validation:** Exact REST endpoint URLs, pagination/filtering query params, and request validation middleware.
3. **Match Score Formula:** How `Recommendation.match_score` weights candidate percentage score, margin above `min_cutoff_score`, and quiz `difficulty` (`Basic` / `Intermediate` / `Advanced`).
4. **CSV Template Schema & Parser:** Exact CSV column headers (documented clearly + downloadable sample CSV in the Admin UI and repo).
5. **UI/UX & Styling:** Tailwind CSS layout, responsive components, countdown timer UI, skill badge visuals, skill-gap breakdown presentation, and charts/stat cards.
6. **Recruiter Account Creation:** Whether `admin/` allows Recruiter self-registration (with role selection) in addition to seeded Recruiter accounts, or Admin-only creation (self-registration for `recruiter` on `admin/` or seeded accounts + admin creation is fine as long as `admin` role cannot be self-assigned publicly).
7. **Verification & Tests:** Automated backend tests covering JWT auth/RBAC, server-side scoring, 180/365-day cooldown enforcement, recommendation cutoff matching, application status transitions, and Svix webhook signature verification.
