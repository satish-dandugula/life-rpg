# Life RPG - The Productivity Role-Playing Game ⚔️📜

> Transform mundane real-world productivity tasks into an engaging RPG-style progression system.

Life RPG bridges the psychological gap between immediate effort and delayed gratification. By treating everyday habits, workouts, studies, and coding sessions as RPG quests, users earn immediate game feedback: Experience Points (XP), non-linear level ascensions, character attribute progression, daily streak flames, and virtual Gold spendable in an in-app bazaar.

---

## 🌟 Key Features

- **🛡️ Character Progression**: Non-linear level-ups driven by a quadratic curve where each level demands escalating commitment.
- **🗡️ Quest Management**: Create, view, update, and conquer quests across balanced difficulty tiers (Easy, Medium, Hard, Epic).
- **🧠 RPG Attributes**: Dynamic growth across 4 core virtues:
  - **Intellect**: Coding, reading, study
  - **Strength**: Gym, workouts, calisthenics
  - **Health**: Nutrition, hydration, sleep, cardio
  - **Discipline**: Meditation, focus blocks, habit mastery
- **🔥 Activity Streaks**: Timezone-aware streak tracking rewarding unbroken daily commitment.
- **🪙 Gold Economy & Bazaar**: Earn virtual currency and acquire cosmetics, titles, and custom avatars.
- **📜 Quest Chronicle**: Immutable historical record of completed heroic achievements.
- **🔒 Enterprise Security**: JWT authentication, salted password hashing, and strict row-level user data isolation.

---

## 🏗️ Architecture & Technology Stack

```
   React 18 + TypeScript + Vite + Tailwind CSS + Framer Motion
                               │ (REST API / Bearer JWT)
                               ▼
            FastAPI Backend (Python 3.14 + Pydantic)
                               │ (SQLAlchemy 2.0 ORM)
                               ▼
                     PostgreSQL Database
```

- **Frontend**: React, Vite, TypeScript, Tailwind CSS, Framer Motion, TanStack Query, React Router, Lucide Icons.
- **Backend**: Python, FastAPI, SQLAlchemy 2.0, Alembic, Pydantic v2, JWT Security.
- **Database**: PostgreSQL (relational schemas with constraints and indexes).

---

## 🚀 Quickstart Guide

### Prerequisites
- **Node.js**: v18+ (tested on v24.18)
- **Python**: 3.10+ (tested on 3.14)
- **Git**

### 1. Repository & Environment Setup
```bash
git clone <repository-url>
cd Life-RPG
cp .env.example .env
```

#### Database Options:
- **Production (PostgreSQL)**:
  ```env
  DATABASE_URL="postgresql+psycopg://postgres:postgres@localhost:5432/life_rpg"
  ```
- **Local Development / Fallback (SQLite)**:
  Zero installation required! Set in `.env`:
  ```env
  DATABASE_URL="sqlite:///./life_rpg.db"
  ```

### 2. Database Migrations
Apply all relational tables and default seed items via Alembic:
```bash
# From repository root or backend folder:
alembic upgrade head
```

### 3. Backend Setup
```bash
cd backend

# Create and activate virtual environment
python -m venv .venv
# On Windows:
.\.venv\Scripts\activate
# On Linux/macOS:
source .venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Start the FastAPI development server
uvicorn app.main:app --reload --port 8000
```
- API Docs (Swagger): [http://localhost:8000/docs](http://localhost:8000/docs)
- Health Check: [http://localhost:8000/api/health](http://localhost:8000/api/health)

### 4. Frontend Setup
```bash
cd frontend

# Install dependencies
npm install

# Start Vite development server
npm run dev
```
- Web Application: [http://localhost:5173](http://localhost:5173)

---

## 📐 RPG Progression & Formulas

All progression math is server-authoritative and calculated in `backend/app/services/progression.py`.

### 1. Non-Linear Leveling Curve
The XP required to advance from Level $L$ to Level $L + 1$ is calculated using a quadratic progression formula:
$$\text{XP Required}(L) = 100 \cdot L + 50 \cdot (L - 1)^2$$

- **Level 1 $\to$ 2**: $100(1) + 50(0)^2 = 100\text{ XP}$
- **Level 2 $\to$ 3**: $100(2) + 50(1)^2 = 250\text{ XP}$
- **Level 3 $\to$ 4**: $100(3) + 50(2)^2 = 500\text{ XP}$
- **Level 4 $\to$ 5**: $100(4) + 50(3)^2 = 850\text{ XP}$
- **Level 5 $\to$ 6**: $100(5) + 50(4)^2 = 1300\text{ XP}$

The engine supports multi-level jumps if a single quest awards enough XP to exceed multiple thresholds.

### 2. Quest Difficulty Reward Matrix

| Difficulty | Base XP | Base Gold | Primary Attribute Boost |
| :--- | :---: | :---: | :---: |
| **Easy** | 50 XP | 20 Gold | +2 Stat Points |
| **Medium** | 100 XP | 45 Gold | +5 Stat Points |
| **Hard** | 250 XP | 110 Gold | +12 Stat Points |
| **Epic** | 500 XP | 250 Gold | +30 Stat Points |

### 3. Category to Attribute Mapping

| Habit Category | Attribute Trained | Example Real-Life Tasks |
| :--- | :--- | :--- |
| **Coding / Tech / Study** | **Intellect** | Solving LeetCode, reading textbook, building a project |
| **Gym / Strength / Calisthenics** | **Strength** | Heavy lifting, pushups, pull-up progressions |
| **Running / Sleep / Nutrition** | **Health** | 5km run, 8 hours sleep, meal prep, 3L water intake |
| **Meditation / Focus / Deep Work**| **Discipline** | 20-minute meditation, pomodoro sprints, journaling |

---

## 🗄️ Database Schema & Relational Models

Managed via Alembic migration `20260912_001_initial_tables.py`:

- **users**: UUID primary key, unique email, unique username, hashed password, timestamps.
- **characters**: UUID PK, `user_id` FK (1:1), name, title, level, current_xp, gold, intellect, strength, health, discipline.
- **streaks**: UUID PK, `user_id` FK (1:1), current_streak, longest_streak, last_active_date.
- **quests**: UUID PK, `user_id` FK (1:N), title, description, category, difficulty, xp_reward, gold_reward, attribute, completed, created_at.
- **quest_completions**: UUID PK, `quest_id` FK, `user_id` FK, completed_at, xp_awarded, gold_awarded.
- **items**: UUID PK, name, description, cost, item_type (weapon, armor, avatar, title), rarity, asset_url.
- **inventory**: UUID PK, `user_id` FK, `item_id` FK, equipped, acquired_at.
- **transactions**: UUID PK, `user_id` FK, item_id, amount, transaction_type (quest_reward, shop_purchase), created_at.

---

## 📡 REST API Reference

All protected endpoints require `Authorization: Bearer <JWT_TOKEN>`.

### Authentication (`/api/v1/auth`)
- `POST /register` — Register a new account. Automatically creates starter Character and Streak records.
- `POST /login` — Authenticate with email/username and password. Returns JWT token.
- `GET /me` — Retrieve current authenticated user profile, character stats, and streak.

### Quests (`/api/v1/quests`)
- `GET /` — List all active and completed quests for the authenticated user.
- `POST /` — Create a new quest (server validates rewards based on difficulty).
- `GET /{id}` — Get single quest details.
- `PUT /{id}` — Update quest details.
- `DELETE /{id}` — Delete a quest.
- `POST /{id}/complete` — Complete a quest. Atomically grants XP, Gold, Attribute boosts, triggers level-up calculation, logs completion, and updates daily streak.

### Character & Streaks
- `GET /api/v1/character` — Get current character level, XP curve, gold, and attributes.
- `GET /api/v1/streak` — Get current streak, longest streak, and last active date.

### Economy, Shop & Inventory
- `GET /api/v1/shop/items` — List available bazaar items.
- `POST /api/v1/shop/purchase/{item_id}` — Atomically purchase item with gold balance verification.
- `GET /api/v1/inventory` — Get user's purchased items and equipment status.
- `POST /api/v1/inventory/equip/{item_id}` — Toggle equipment status for cosmetic items.
- `GET /api/v1/history` — Audit trail of completed quests and gold transactions.

### Administrator Console (`/api/v1/admin`)
All admin endpoints strictly require Bearer JWT from an active account with `role == "admin"` (403 Forbidden for normal users).
- `POST /login` — Authenticate an administrator account; normal user credentials receive 403 Forbidden.
- `GET /me` — Retrieve active administrator session details.
- `GET /dashboard/stats` — Real-time telemetry: Total Users, DAU (24h), WAU (7d), MAU (30d), Quests Created, Quests Completed.
- `GET /users` — Paginated user directory with search by username/email, status filter (`all`, `active`, `inactive`), and completion counts.
- `PATCH /users/{id}/status` — Activate or deactivate an account (includes safeguard preventing self-deactivation).

---

## 🛡️ Administrator Provisioning & Console Access

- **Admin Login URL**: `/admin/login`
- **Admin Dashboard URL**: `/admin/dashboard`

### Provisioning the First Administrator
Administrator credentials are never hardcoded. Create or elevate an administrator using the secure backend CLI tool:
```bash
cd backend

# Interactive creation:
python -m app.scripts.create_admin

# Direct CLI creation:
python -m app.scripts.create_admin --username high_arbiter --email admin@liferpg.com --password YourSecurePassword123!

# Or elevate an existing registered user:
python -m app.scripts.create_admin --promote <username_or_email>
```

---

## 🧪 Automated Testing Suite

```bash
# Run Backend Pytest Suite
cd backend
.\.venv\Scripts\pytest -v

# Run Frontend Typecheck & Production Build
cd frontend
npm run typecheck
npm run build
```

**Backend Test Results**: 21/21 Passed
- `test_admin.py`: Dedicated admin login, 403 rejection for normal users, unauthenticated 401 guard, telemetry stats, user management pagination/search/status, and self-deactivation safeguards.
- `test_auth.py`: Registration, starter character auto-creation, duplicate prevention, JWT login.
- `test_quests_and_progression.py`: CRUD lifecycle, reward distribution, attribute increments, single-completion guard.
- `test_level_up_and_multi_level_progression`: Quadratic formula verification, multi-level ascension.
- `test_streaks.py`: Calendar-day streak incrementation, same-day activity deduplication.
- `test_economy_shop_inventory.py`: Catalog seeding, insufficient gold rejection, atomic purchase deduction, inventory unlocking.
- `test_security_isolation.py`: Strict cross-user tenant isolation (preventing User A from reading or completing User B's quests).
- `test_e2e_flow.py`: Full end-to-end user lifecycle test.

---

## 🗺️ Completed Implementation Roadmap

- [x] **Phase 1: Project Scaffolding & Architecture**
- [x] **Phase 2: Database & Migrations** (SQLAlchemy models + Alembic migrations)
- [x] **Phase 3: Authentication & Security** (Argon2id + JWT + tenant isolation)
- [x] **Phase 4: Quest CRUD & Server-side Validation**
- [x] **Phase 5: RPG Progression Engine** (Non-linear XP curve, multi-level ascension)
- [x] **Phase 6: Daily Streak Engine** (Calendar-day deduplication, streak preservation)
- [x] **Phase 7: Gold Economy & Transactions** (Balance checks $Gold \ge 0$, transaction logging)
- [x] **Phase 8: Shop Bazaar & Inventory** (Item catalog, row-locked purchases, equipment toggle)
- [x] **Phase 9: Full Frontend API Integration** (10 pages wired with TanStack Query)
- [x] **Phase 10: UI Polish, Particle Celebrations & Sounds** (Level up celebration modal)
- [x] **Phase 11: Responsiveness & Accessibility** (Responsive mobile drawer + dark fantasy UI)
- [x] **Phase 12: Resilient Error Handling & Empty States** (Empty states & toast notifications)
- [x] **Phase 13: Comprehensive Pytest & Security Isolation Testing** (16/16 tests passing)
- [x] **Phase 14: Production Containerization & Deployment Readiness** (Clean Vite bundle, zero errors)

---

## 🚀 Vercel Monorepo Deployment

This project is configured out of the box for one-click deployment on [Vercel](https://vercel.com):

1. **Root Configuration**: `vercel.json` coordinates both the Python FastAPI serverless function (`api/index.py`) and the Vite React frontend SPA.
2. **Build Settings in Vercel Project**:
   - **Framework Preset**: Vite
   - **Root Directory**: `./` (leave default)
   - **Build Command**: `cd frontend && npm install && npm run build`
   - **Output Directory**: `frontend/dist`
3. **Environment Variables on Vercel**:
   - `DATABASE_URL`: Your hosted PostgreSQL connection string (e.g. Neon, Supabase, AWS RDS).
   - `SECRET_KEY`: Cryptographically random 64-character string.
   - `ENVIRONMENT`: `production`

---

## 🎥 Walkthrough Video Demo Guide

For project grading and demonstration:
- Detailed 90–180s walkthrough script and recording checklist: [`docs/demo_walkthrough_guide.md`](docs/demo_walkthrough_guide.md)
- Covers the full user journey: Registration $\to$ Live Dashboard $\to$ Quest Creation $\to$ Completion & Level Up $\to$ Streak Ignition $\to$ Bazaar Purchase $\to$ Inventory & Chronicle History $\to$ Logout/Login DB Persistence Verification.

---

## 📜 Detailed Implementation Plan

The comprehensive technical architecture, database schemas, RPG formulas, and phase roadmap are documented in [`docs/implementation_plan.md`](docs/implementation_plan.md).
