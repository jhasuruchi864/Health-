# VitaSync — Complete Personal AI Health & Wellness Tracker

**VitaSync** is a private, production-quality personal health & wellness management platform. It enables users to monitor daily health, hydration, nutrition, sleep, fitness, women's health, mental wellness, body vitals, medications, medical records, and AI-assisted wellness insights in a unified, secure, dark-mode-first web application.

---

## 1. Project Vision & Objectives

- **Unified Personal Health Hub:** Consolidate fragmented health tracking (water, nutrition, sleep, fitness, vitals, medications, mental wellness, women's health, and medical documents) into one cohesive platform.
- **Privacy-First Architecture:** All personal records are strictly scoped to the authenticated user (`user_id`), stored in PostgreSQL, and medical documents are kept in private server storage outside the public web root.
- **Real Data, Zero Hardcoding:** Every dashboard metric, chart, and AI insight is computed from actual saved database records.
- **Responsible AI:** Provide an AI wellness companion that summarizes recorded data and offers habit suggestions with clear medical disclaimers—never diagnosing or prescribing.

---

## 2. Key Features

- **Authentication & Private Account:** Registration, login, logout, password management, and protected routes.
- **Main Dashboard:** Personalized greeting, daily wellness overview, progress rings, weekly analytics, and AI insights.
- **Water & Hydration Tracker:** Quick-add buttons, custom ml, progress ring, daily/weekly charts.
- **Food & Nutrition Tracker:** Breakfast/Lunch/Dinner/Snacks, manual macro entry, daily macro breakdown.
- **Sleep Tracker:** Bedtime, wake-up time, duration, quality rating, consistency insights.
- **Fitness & Activity Tracker:** Steps, distance, workouts, calories burned, manual vs. wearable source distinction.
- **Women's Health Tracker:** Menstrual calendar, cycle history, estimated next period (non-diagnostic), flow/symptoms/PMS journal, toggleable & privacy-locked.
- **Mental Wellness Tracker:** Mood, stress, energy, journal, breathing exercises, meditation timer.
- **Body & Vitals Tracker:** Weight, height, auto-BMI, BP, heart rate, SpO2, temperature, glucose, out-of-range labels.
- **Medication & Reminders:** Medicine schedule, dosage, frequency, taken/missed tracking, appointment & routine reminders.
- **Private Medical Vault:** Secure upload, categorization, search, download, and deletion of lab reports and prescriptions.
- **AI Health Companion:** Chat interface grounded in user's recorded data with medical disclaimers.
- **Reports & Analytics:** Daily/weekly/monthly reports with CSV and PDF export.

---

## 3. Technology Stack

### Frontend (Planned — Phase 3)

- **Framework:** React.js + Vite
- **Styling:** Tailwind CSS (Dark Health-Tech Theme: `#101116` background, `#191B24` cards, `#A78BFA` purple, `#38BDF8` electric blue)
- **Typography:** Space Grotesk (headings) & Inter (body)
- **Icons:** Lucide React
- **Charts:** Recharts
- **Animations:** Framer Motion
- **Routing:** React Router

### Backend (Implemented — Phase 1)

- **Framework:** Python 3.13 + Flask 3.1.0
- **ORM & Migrations:** Flask-SQLAlchemy 3.1.1 + Flask-Migrate 4.1.0 (Alembic)
- **Authentication:** Flask-Login 0.6.3 + Flask-WTF 1.2.2 (CSRF) + Werkzeug 3.1.3 password hashing
- **CORS:** Flask-CORS 5.0.1
- **Database:** PostgreSQL (`psycopg[binary]`)

---

## 4. System Architecture

```text
[ React + Vite SPA ]  <--->  [ Flask REST API (/api/*) ]  <--->  [ PostgreSQL ]
                                       |
                                       +---> [ Private File Storage (backend/private_uploads/) ]
                                       +---> [ AI API (Backend-only via AI_API_KEY) ]
```

---

## 5. Folder Structure

```text
Health/
├── .gitignore
├── README.md
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── src/
│       ├── App.jsx
│       ├── index.css
│       ├── main.jsx
│       ├── api/client.js
│       ├── components/
│       │   ├── Layout.jsx
│       │   └── ProtectedRoute.jsx
│       ├── context/AuthContext.jsx
│       └── pages/
│           ├── Login.jsx
│           ├── Register.jsx
│           └── ForgotPassword.jsx
└── backend/
    ├── .env.example
    ├── config.py
    ├── requirements.txt
    ├── run.py
    └── app/
        ├── __init__.py
        ├── extensions.py
        ├── models/
        │   ├── __init__.py
        │   ├── user.py          # User, UserProfile
        │   ├── health.py        # DailyHealth, WaterLog, FoodLog, SleepLog, ActivityLog
        │   ├── wellness.py      # MenstrualLog, MoodLog, VitalRecord
        │   ├── medical.py       # Medication, MedicationLog, MedicalDocument
        │   └── planning.py      # HealthGoal, Reminder, Notification, AIInsight
        └── routes/
            ├── auth.py            # /api/auth/*
            ├── dashboard.py       # /api/dashboard
            ├── water.py           # /api/water/*
            ├── nutrition.py       # /api/nutrition/*
            ├── sleep.py           # /api/sleep/*
            ├── fitness.py         # /api/fitness/*
            ├── womens_health.py   # /api/womens-health/*
            ├── mental_wellness.py # /api/mental-wellness/*
            ├── vitals.py          # /api/vitals/*
            ├── medications.py     # /api/medications/*
            ├── planning.py        # /api/planning/* (goals, reminders, notifications)
            ├── profile.py         # /api/profile/*
            ├── vault.py           # /api/vault/*
            ├── reports.py         # /api/reports/*
            └── ai_companion.py    # /api/ai/*
```

---

## 6. Installation Instructions

### Backend Setup

```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
# Edit .env with your PostgreSQL credentials and SECRET_KEY
python run.py
```

---

## 7. Environment Variables Setup

Copy `backend/.env.example` to `backend/.env` and configure:

| Variable | Description | Example |
| --- | --- | --- |
| `FLASK_ENV` | Environment mode | `development` |
| `SECRET_KEY` | Flask session & CSRF secret | `change-this-to-a-strong-random-secret-key` |
| `DATABASE_URL` | PostgreSQL connection URI | `postgresql+psycopg://postgres:postgres@localhost:5432/vitasync` |
| `CORS_ORIGINS` | Allowed frontend origins | `http://localhost:5173` |
| `UPLOAD_FOLDER` | Private medical vault directory | `private_uploads` |
| `MAX_CONTENT_LENGTH` | Max upload size in bytes | `10485760` (10 MB) |
| `AI_API_KEY` | Backend-only AI provider key | *(optional)* |

---

## 8. PostgreSQL Database Configuration

1. Ensure PostgreSQL is running and create the `vitasync` database:

   ```sql
   CREATE DATABASE vitasync;
   ```

2. Run migrations (once `DATABASE_URL` is configured in `backend/.env`):

   ```powershell
   cd backend
   $env:FLASK_APP="run.py"
   .\venv\Scripts\flask.exe db init
   .\venv\Scripts\flask.exe db migrate -m "Initial schema"
   .\venv\Scripts\flask.exe db upgrade
   ```

---

## 9. API Documentation (Implemented)

### Health Check

- `GET /api/health` — Returns `{ "status": "ok", "service": "VitaSync API" }`

### Authentication (`/api/auth`)

- `GET /api/auth/csrf-token` — Returns a CSRF token for SPA requests
- `POST /api/auth/register` — Register a new user (`full_name`, `email`, `password`)
- `POST /api/auth/login` — Authenticate and start session (`email`, `password`)
- `POST /api/auth/logout` — End current session *(auth required)*
- `GET /api/auth/me` — Get current authenticated user and profile *(auth required)*
- `POST /api/auth/change-password` — Update password (`current_password`, `new_password`) *(auth required)*
- `POST /api/auth/forgot-password` — Non-enumerating password reset request (`email`)

### Core Health & Wellness Modules (All `@login_required` & user-scoped)

- **Dashboard:** `GET /api/dashboard`
- **Water:** `GET/POST /api/water`, `PUT/DELETE /api/water/<id>`
- **Nutrition:** `GET/POST /api/nutrition`, `DELETE /api/nutrition/<id>`
- **Sleep:** `GET/POST /api/sleep`, `DELETE /api/sleep/<id>`
- **Fitness:** `GET/POST /api/fitness`, `DELETE /api/fitness/<id>`
- **Women's Health:** `GET/POST /api/womens-health`, `DELETE /api/womens-health/<id>`
- **Mental Wellness:** `GET/POST /api/mental-wellness`, `DELETE /api/mental-wellness/<id>`
- **Body & Vitals:** `GET/POST /api/vitals`, `DELETE /api/vitals/<id>`
- **Medications:** `GET/POST /api/medications`, `POST /api/medications/<id>/log`, `DELETE /api/medications/<id>`
- **Planning:** `GET/POST /api/planning/goals`, `GET/POST /api/planning/reminders`, `GET /api/planning/notifications`
- **Profile & Settings:** `GET/PUT /api/profile`, `GET /api/profile/export`, `DELETE /api/profile/account`
- **Medical Vault:** `GET/POST /api/vault`, `GET /api/vault/<id>/download`, `DELETE /api/vault/<id>`
- **Reports:** `GET /api/reports/summary`, `GET /api/reports/export/csv`
- **AI Companion:** `POST /api/ai/chat`

---

## 10. Authentication & Security Details

- Passwords hashed with Werkzeug (`generate_password_hash` / `check_password_hash`).
- HttpOnly, SameSite=Lax session cookies managed by Flask-Login.
- CSRF protection enabled globally via Flask-WTF (`CSRFProtect`).
- All private endpoints enforce `@login_required` and `user_id` ownership checks.
- Medical documents are stored in `backend/private_uploads/` outside any public static folder.

---

## 11. Screenshots

*Screenshots will be added as frontend UI pages are completed in Phase 3 & Phase 4.*

---

## 12. Development Roadmap & Progress Tracking

- [x] Project setup
- [ ] Authentication *(endpoints implemented; pending PostgreSQL migration & E2E test)*
- [ ] Dashboard
- [ ] Water tracker
- [ ] Nutrition tracker
- [ ] Sleep tracker
- [ ] Fitness tracker
- [ ] Women's health tracker
- [ ] Mental wellness
- [ ] Body and vitals
- [ ] Medication management
- [ ] Medical vault
- [ ] AI health companion
- [ ] Reports and analytics
- [ ] Security testing
- [ ] Final deployment

---

## 13. Testing Instructions

Start the backend server and verify the health endpoint:

```powershell
cd backend
.\venv\Scripts\python.exe run.py
# In another terminal:
Invoke-RestMethod http://localhost:5000/api/health
```

---

## 14. Known Limitations & Future Improvements

- **Known Limitations:** Frontend UI and Phase 2 CRUD APIs are not yet implemented; `forgot-password` currently returns a non-enumerating stub response without email delivery.
- **Future Improvements:** Wearable device sync integrations, automated email/push notifications, and multi-language support.

---

## 15. Author & Project Information

- **Project:** VitaSync — Personal AI Health & Wellness Tracker
- **Branch:** `phase-10/final-release`
- **Security Headers:** `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin` enforced on all API responses.
- **CI/CD:** GitHub Actions (`.github/workflows/ci.yml`) runs backend `unittest` and frontend `vite build` on every push and PR.

### Production Deployment (Docker Compose)
```powershell
docker compose up --build -d
```
