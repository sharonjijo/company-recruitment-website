# Acme Careers — Company Recruitment Website

A modern company recruitment portal with its own backend, database, and HR dashboard.
Candidates apply directly through the website; applications are stored securely in the
company database and synchronized in the background with a connected Recruitment
Management Software (RMS) via Celery. Real-time updates are pushed to HR users over
Django Channels (WebSockets).

## Architecture

```
compweb/                 Django project (settings, urls, asgi, celery)
  accounts/              Custom User model + roles (HR Admin / Recruiter / Interviewer), auth
  departments/           Departments
  jobs/                  Job posts (draft / published / closed), public + admin APIs
  candidates/            Candidate applications, statuses, sync status, bulk actions
  resumes/               Resume upload (PDF/DOC/DOCX, max 10MB) with validation
  interviews/            Interview scheduling + feedback
  notifications/         HR notifications (broadcast over WebSocket)
  integrations/          RMS config, sync client, Celery sync tasks, sync logs
  reports/               Daily/weekly/monthly + funnel + export CSV
  dashboard/             Overview, analytics, company settings, pagination, exceptions
  websocket/             Real-time consumers (HR updates)
frontend/                React + Vite + Tailwind SPA
  src/pages/             Public site (Home, Careers, Job Details, Apply, ...)
  src/dashboard/         HR dashboard pages
```

## Tech Stack

- **Backend:** Django, Django REST Framework, Django Channels, Celery, Redis, SQLite (dev)
- **Frontend:** React, Vite, Tailwind CSS, React Router, Axios, Framer Motion, Recharts
- **Auth:** Django Session Authentication (HTTP-only cookies, CSRF, SameSite=Lax). No JWT.

## Prerequisites

- Python 3.11+
- Node.js 18+ (for the frontend)
- Redis (optional — only needed for live Celery/Channels; mock mode works without it)

## Backend setup

```bash
cd compweb
python -m venv venv
source venv/bin/activate          # Windows: venv\Scripts\activate
pip install -r requirements.txt

cp .env.example .env             # adjust as needed
python manage.py migrate
python manage.py createsuperuser  # create an HR admin
python manage.py runserver
```

Create an HR team member via the Django admin or the dashboard "Recruiters" page
(only HR Admins can invite). Log in at `http://localhost:8000/dashboard/login`.

### Running with Celery + Redis (recommended)

```bash
redis-server
celery -A compweb worker -l info
```

> In development you can set `CELERY_TASK_ALWAYS_EAGER=True` in `.env` to run sync
> tasks synchronously without a running Redis/Celery worker.

### WebSocket (real-time)

Run with an ASGI server, e.g.:

```bash
pip install uvicorn
uvicorn compweb.asgi:application --port 8000
```

(The Vite dev server proxies `/ws` to the backend, so the dashboard receives live
updates for new applications, status changes, and synchronization events.)

## Frontend setup

```bash
cd frontend
npm install
npm run dev
```

The app runs at `http://localhost:5173` and proxies API/WebSocket traffic to the
Django backend on port 8000 (see `vite.config.js`).

## RMS Integration

Configure the RMS connection in **Dashboard → RMS Integration**. The sync client
(`integrations/services.py`) performs real HTTP calls when an RMS URL is provided.
When no URL is configured it runs in a **safe mock mode** so the full synchronization
pipeline (candidate → status → notes → interview details) can be exercised end-to-end.
Each candidate carries a stable `unique_id` (UUID) to prevent duplicates and keep the
company website and RMS consistent.

## Key features

- Public careers site: hero, culture, why-join, featured jobs, departments, benefits,
  testimonials, recruitment process, CTA, full job details, and a multi-step application
  form with resume upload (PDF/DOC/DOCX, 10 MB limit).
- HR dashboard: overview stats, candidate management (search/filter/sort/bulk actions/
  notes/status/resume download), job management (CRUD/publish/close), departments,
  recruiters, interviews, reports, analytics, notifications, RMS integration, settings.
- Security: session auth, HTTP-only + SameSite cookies, CSRF, role-based permissions,
  resume validation, input validation, audit logging.
- Real-time: Django Channels pushes new applications, status changes, sync completions,
  and interviews to connected HR dashboards.
