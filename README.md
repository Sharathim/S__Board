# Hive (S-DESK / DPMS) — Academic Department Portal & Collaboration Platform

Hive is a full-stack academic department management and collaboration platform built for Heads of Department (HODs), Faculty, and Students. It unifies project tracking, classroom rosters, custom student forms, accomplishments, study notes, AI-powered placement readiness analysis, department announcements, and real-time notifications across desktop and mobile-adaptive web interfaces.

---

## 1. System Architecture

Hive uses a decoupled client-server architecture with real-time WebSocket updates and containerized deployment:

```
                  ┌──────────────────────────────────────────────────┐
                  │         React 18 SPA (Desktop & Mobile)          │
                  │   Vite · Tailwind CSS · TanStack Query · GSAP    │
                  │     Framer Motion · Three.js · Socket.IO Client  │
                  └────────────────────────┬─────────────────────────┘
                                           │
                          REST API (/api/*) & WebSockets (Socket.IO)
                                           │
                  ┌────────────────────────▼─────────────────────────┐
                  │        Python Flask Backend (Gunicorn/Eventlet)  │
                  │     Blueprints · SQLAlchemy · Flask-Migrate      │
                  │          APScheduler · Groq AI · pdfplumber      │
                  └───────┬───────────────┬───────────────┬──────────┘
                          │               │               │
                 ┌────────▼──────┐ ┌──────▼───────┐ ┌─────▼──────────────┐
                 │  PostgreSQL   │ │    Redis     │ │  External Services │
                 │  (Primary DB) │ │ (Cache/Queue)│ │ Firebase Auth/FCM  │
                 └───────────────┘ └──────────────┘ │ Cloudinary · SMTP  │
                                                    │ Groq LLM API       │
                                                    └────────────────────┘
```

### Adaptive Desktop & Mobile Experience
- `frontend/src/AppEntry.jsx` uses `useIsMobile()` to lazy-load either the desktop shell (`App.jsx`) or the touch-optimized mobile shell (`mobile/MobileApp.jsx`).
- Both shells share the same `AuthContext`, `NotificationContext`, TanStack Query cache, and Socket.IO hooks.

---

## 2. Core Features & Role Capabilities

### Role-Based Access Control (`HOD`, `FACULTY`, `STUDENT`)
- **Authentication & Onboarding**: Firebase Google Sign-In verified server-side via Firebase Admin JWT verification (`/api/auth/verify`). Invite toggles (`InviteLink`) control whether new Faculty or Student onboarding is open. HOD accounts are matched against `HOD_EMAIL` (or `HOD_EMAILS`).
- **Academic Classes Supported**: `UG_1A`, `UG_1B`, `UG_2A`, `UG_2B`, `UG_3A`, `UG_3B`, `PG_1A`, `PG_2A`.

### Modules
1. **HOD Command Dashboard (`/dashboard`)**
   - Department-wide project metrics (total, in progress, completed, pending), student and faculty counts, recent project activity, and latest department announcements.
2. **Projects Registry & Progress Monitor (`/projects`, `/projects/:id`, `/projects/:id/workflow`)**
   - Create and manage team projects with statuses (`NOT_STARTED`, `IN_PROGRESS`, `REVIEW`, `COMPLETED`, `ON_HOLD`, `CANCELLED`).
   - Interactive workflow view and real-time progress feed over Socket.IO (`join_project`, `leave_project`) with multi-attachment uploads, structured progress messages, faculty/HOD feedback comments, and emoji reactions.
   - Automated `APScheduler` background job (`activity_checker.py`) checks for stalled projects every 6 hours and alerts project owners/faculty.
3. **Faculty Directory (`/faculty`)**
   - Directory of faculty members, designations, handled classes, class incharge assignments, update coordinator flags, and faculty invite link toggles.
4. **Classrooms, Student Forms & Accomplishments (`/classes`, `/classes/:className`)**
   - Student rosters per class, detailed student profiles (`StudentDetail`), and Excel exports (`openpyxl`).
   - Dynamic custom forms (`CustomForm`, `FormResponse`) for mark analyses, internships, and custom surveys with attachment downloads.
   - Student accomplishments (`Accomplishment`) across categories (`HACKATHON`, `COURSE_CERTIFICATION`, `WORKSHOP`, `SPORTS`, `PAPER_PRESENTATION`, `VOLUNTEERING`, `OTHER`) with certificate uploads and printable resume-data aggregation.
   - Class Incharge assignment and extra class access permissions for faculty.
5. **Placement AI (`/placement`)**
   - **Students**: Upload PDF resumes (`pdfplumber` text extraction + Cloudinary storage) and evaluate match scores against target `JobRole` taxonomies using Groq LLM failover rotation (`GROQ_API_KEYS`), receiving matched/missing skills and actionable improvement plans.
   - **Class Incharges & HOD**: View class readiness summaries and department skill matrices, assign learning resources (`LearningAssignment`), manage `CompanyCriteria` eligibility thresholds, and export placement readiness reports to Excel.
6. **Notes & Docs (`/notes`)**
   - Structured `Subject` → `Unit` → `UnitFile` repository per class, academic year, and semester, with archiving and `NotesLog` activity tracking.
   - Dedicated Faculty Notes Hub (`/api/notes/faculty/my-classes-subjects`) and scoped `ApiKey` authentication support for external CLI/automation access.
7. **Announcements & Mail (`/updates`, TopBar Mail Composer)**
   - Department-wide updates with tag categorization, attachments, likes, and appointed Faculty/Forum Update Coordinators.
   - Direct SMTP email composer for HODs (`/api/mail`).
8. **Notifications & Settings (`/notifications`, `/settings`)**
   - Real-time in-app notifications panel + Firebase Cloud Messaging (FCM) push notifications with user toggle and profile picture updates.
9. **API Admin & Developer Portal (`/apiadmin`)**
   - API key management (`/api/api-admin`) for scoped programmatic access to Notes endpoints, plus developer telemetry/admin tools (`/api/developer`).

---

## 3. Technology Stack

### Frontend (`frontend/package.json`)
- **Core**: React 18 (`^18.3.0`), Vite (`^5.2.0`), React Router DOM (`^6.23.0`)
- **Data & Real-Time**: `@tanstack/react-query` (`^5.40.0`), `axios` (`^1.7.0`), `socket.io-client` (`^4.7.0`)
- **Styling & Animation**: Tailwind CSS (`^3.4.0`), `gsap` (`^3.15.0`), `framer-motion` (`^12.42.2`), `lucide-react` (`^0.383.0`)
- **Utilities & Media**: `firebase` (`^10.12.0`), `date-fns` (`^3.6.0`), `react-pdf` (`^10.4.1`), `three` (`^0.185.1`), `clsx`

### Backend (`backend/requirements.txt`)
- **Web & Real-Time**: Flask `3.0.0`, Flask-CORS `4.0.0`, Flask-SocketIO `5.3.6`, Eventlet `0.35.1`, Gunicorn `21.2.0`
- **Database & Migrations**: Flask-SQLAlchemy `3.1.1`, Flask-Migrate `4.0.5`, `psycopg2-binary` `2.9.9`
- **Auth, AI & Integrations**: `firebase-admin` `6.4.0`, `cloudinary` `1.36.0`, `groq` `0.18.0`, `pdfplumber` `0.11.4`, `openpyxl` `3.1.2`, `APScheduler` `3.10.4`, `marshmallow` `3.20.1`

---

## 4. Directory Structure

```text
S__Board/
├── .github/workflows/deploy.yml      # CI/CD: builds GHCR images and deploys to EC2
├── .env.example                      # Environment variable template
├── docker-compose.yml                # Production stack (postgres, redis, backend, frontend)
├── docker-compose.dev.yml            # Local PostgreSQL service for development
├── README.md
│
├── backend/
│   ├── Dockerfile
│   ├── entrypoint.sh                 # Runs `flask db upgrade` then starts Gunicorn + Eventlet
│   ├── init_db.py                    # Standalone schema helper / backfill script
│   ├── requirements.txt
│   ├── run.py                        # Local development entry point
│   ├── migrations/                   # Alembic migration versions
│   └── app/
│       ├── __init__.py               # App factory, DB/CORS/SocketIO/Firebase/Cloudinary/APScheduler setup
│       ├── config.py                 # Environment configuration loader
│       ├── extensions.py             # SQLAlchemy, Migrate, SocketIO, CORS instances
│       ├── models/
│       │   ├── __init__.py           # Model exports & CLASSES / FORUM_ELIGIBLE_CLASSES
│       │   ├── user.py               # User & UserRole
│       │   ├── faculty.py            # Faculty profile
│       │   ├── student.py            # Student, StudentDetail, CustomForm, FormResponse
│       │   ├── project.py            # Project, ProjectStatus, project_members
│       │   ├── message.py            # ProjectMessage
│       │   ├── progress_comment.py   # ProgressComment, CommentReaction
│       │   ├── accomplishment.py     # Accomplishment, AccomplishmentCategory
│       │   ├── placement.py          # JobRole, JobRoleSkill, ResumeScan, CompanyCriteria, LearningAssignment
│       │   ├── notes.py              # Subject, Unit, UnitFile, NotesLog
│       │   ├── forum_member.py       # ForumMember
│       │   ├── forum_post.py         # ForumPost, forum_post_likes
│       │   ├── update.py             # Update, update_likes
│       │   ├── invite.py             # InviteLink
│       │   ├── notification.py       # Notification
│       │   └── api_key.py            # ApiKey
│       ├── routes/
│       │   ├── auth.py               # /api/auth
│       │   ├── faculty.py            # /api/faculty
│       │   ├── classes.py            # /api/classes
│       │   ├── notes.py              # /api/classes (notes endpoints)
│       │   ├── notes_hub.py          # /api/notes
│       │   ├── student_forms.py      # /api/classes (student details & custom forms)
│       │   ├── accomplishment.py     # /api/classes (accomplishments & resume data)
│       │   ├── forum.py              # /api/forum
│       │   ├── projects.py           # /api/projects
│       │   ├── updates.py            # /api/updates
│       │   ├── notifications.py      # /api/notifications
│       │   ├── settings.py           # /api/settings
│       │   ├── mail.py               # /api/mail
│       │   ├── placement.py          # /api/placement
│       │   ├── api_admin.py          # /api/api-admin
│       │   └── developer.py          # /api/developer
│       ├── sockets/
│       │   └── progress_monitor.py   # Real-time project room & scan event handlers
│       └── utils/                    # Auth decorators, Cloudinary, FCM, Groq, Mail, Validators
│
└── frontend/
    ├── Dockerfile                    # Nginx container serving Vite dist + runtime config.js
    ├── 40-generate-config.sh         # Injects runtime env vars into /config.js at container start
    ├── config.template.js
    ├── nginx.conf
    ├── package.json
    ├── tailwind.config.js
    ├── vite.config.js
    ├── public/                       # Manifest, service worker (sw.js), logos, PWA icons
    └── src/
        ├── main.jsx
        ├── AppEntry.jsx              # Desktop vs Mobile shell switcher
        ├── App.jsx                   # Desktop router
        ├── index.css                 # Tailwind + custom neomorphic & layout styles
        ├── runtimeConfig.js          # Reads window.__APP_CONFIG__ or Vite env vars
        ├── firebase.js
        ├── api/                      # Axios instance + domain API modules
        ├── context/                  # AuthContext, NotificationContext, TransitionContext
        ├── hooks/                    # useAuth, useIsMobile, useNotifications, useSocket
        ├── components/               # Layout (Sidebar, TopBar, NotificationsPanel), UI, Shared, Public
        ├── pages/                    # Desktop pages (Dashboard, Projects, Faculty, Classes, Placement, Notes, Updates, Settings, ApiAdmin, Public)
        └── mobile/                   # Mobile shell, bottom tab bar, more sheet, and mobile-specific pages
```

---

## 5. Backend API Blueprints

| Prefix | Blueprint | Purpose |
|---|---|---|
| `/api/auth` | `auth_bp` | Firebase token verification, onboarding, FCM token updates |
| `/api/faculty` | `faculty_bp` | Faculty listing, profile updates, class incharge & coordinator management, invites |
| `/api/classes` | `classes_bp`, `notes_bp`, `student_forms_bp`, `accomplishment_bp` | Class rosters, student registration toggle, notes/units, custom forms, accomplishments, Excel exports |
| `/api/notes` | `notes_hub_bp` | Faculty Notes & Docs hub grouped by class, academic year, and semester |
| `/api/projects` | `projects_bp` | Project CRUD, stats, recent activity, timeline messages, progress comments & reactions |
| `/api/placement` | `placement_bp` | Job roles, AI resume scans, class/HOD placement matrices, company criteria, learning assignments, exports |
| `/api/updates` | `updates_bp` | Department announcements, likes, update coordinators |
| `/api/notifications` | `notifications_bp` | Notification feed, read state, unread count |
| `/api/settings` | `settings_bp` | User profile updates and push notification preferences |
| `/api/mail` | `mail_bp` | SMTP status, recipient lists, and HOD mail dispatch |
| `/api/api-admin` | `api_admin_bp` | Scoped API key creation, listing, toggling, and revocation |
| `/api/developer` | `developer_bp` | Telemetry, user/role administration, diagnostics |
| `/api/forum` | `forum_bp` | Forum members, posts, likes, and invites |

---

## 6. Environment Configuration

Copy `.env.example` to `.env` and populate the required values:

### Database & Cache
- `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD`
- `DATABASE_URL` (e.g., `postgresql://dpms_user:password@localhost:5435/dpms`)
- `REDIS_URL` (e.g., `redis://localhost:6385/0`)

### Backend (`backend/app/config.py`)
- `SECRET_KEY`, `FRONTEND_URL`
- `FIREBASE_SERVICE_ACCOUNT_PATH` (path to Firebase Admin service account JSON)
- `HOD_EMAIL` (comma-separated HOD email addresses used during authentication in `backend/app/routes/auth.py`; `.env.example` also references `HOD_EMAILS`)
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_SENDER`
- `GROQ_API_KEY_1`, `GROQ_API_KEY_2`, `GROQ_API_KEY_3` (optional failover keys for Placement AI resume analysis)

### Frontend (`frontend/config.template.js` / Vite)
- `VITE_API_BASE_URL`
- `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`, `VITE_FIREBASE_VAPID_KEY`

---

## 7. Local Development Setup

### Option A: Postgres via Docker + Local Backend/Frontend

1. **Start PostgreSQL**
   ```bash
   docker compose -f docker-compose.dev.yml up -d
   ```

2. **Start the Backend**
   ```bash
   cd backend
   python -m venv venv
   # Windows:
   venv\Scripts\activate
   # Linux/macOS:
   source venv/bin/activate

   pip install -r requirements.txt
   flask db upgrade
   python run.py
   ```
   The Flask API + Socket.IO server runs on `http://localhost:5000` (configure `VITE_API_BASE_URL` accordingly).

3. **Start the Frontend**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   Access the web app at `http://localhost:5173`.

### Option B: Full Production Stack via Docker Compose

```bash
cp .env.example .env
# Place firebase-service-account.json in the project root (mounted by docker-compose.yml)
docker compose up -d
```
- Frontend Nginx container serves on port `3000` (`-> 80`).
- Backend Gunicorn/Eventlet container serves on port `5055` (`-> 5000`) and automatically runs `flask db upgrade` on startup via `backend/entrypoint.sh`.

---

## 8. CI/CD Deployment

Pushes to the `main` branch trigger `.github/workflows/deploy.yml`:
1. **`build-backend`**: Builds `./backend` Docker image and pushes `ghcr.io/sharathim/hive-backend:latest`.
2. **`build-frontend`**: Installs npm dependencies (`Node 20`), builds Vite assets (`npm run build`), and pushes `ghcr.io/sharathim/hive-frontend:latest`.
3. **`deploy`**: Copies `docker-compose.yml` to the EC2 host (`/home/ec2-user/hive/`), pulls the latest images from GHCR, runs `docker compose up -d --remove-orphans`, and prunes old images.
