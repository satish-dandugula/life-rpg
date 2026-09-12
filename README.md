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

### 1. Repository Setup
```bash
git clone <repository-url>
cd Life-RPG
cp .env.example .env
```

### 2. Backend Setup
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

### 3. Frontend Setup
```bash
cd frontend

# Install dependencies
npm install

# Start Vite development server
npm run dev
```
- Web Application: [http://localhost:5173](http://localhost:5173)

---

## 📖 Detailed Implementation Plan

The comprehensive technical architecture, database schemas, RPG formulas, and phase roadmap are documented in [`docs/implementation_plan.md`](docs/implementation_plan.md).

---

## 🗺️ Phased Roadmap

- [x] **Phase 1: Project Scaffolding & Architecture**
  - Git repository initialization and `.gitignore`
  - `.env.example` configuration
  - FastAPI server foundation with health & status endpoints
  - React + TypeScript + Vite + Tailwind foundation with interactive RPG dashboard
  - Comprehensive architectural and database specifications
- [ ] **Phase 2: Database & Migrations** (SQLAlchemy models + Alembic)
- [ ] **Phase 3: Authentication & Security** (Register, Login, JWT, User isolation)
- [ ] **Phase 4: Quest CRUD & Server-side Validation**
- [ ] **Phase 5: RPG Progression Engine** (Non-linear XP curve, multi-level up)
- [ ] **Phase 6: Daily Streak Engine** (Timezone handling, deduplication)
- [ ] **Phase 7: Gold Economy & Transactions**
- [ ] **Phase 8: Shop Bazaar & Inventory**
- [ ] **Phase 9: Full Frontend API Integration**
- [ ] **Phase 10: UI Polish, Particle Celebrations & Sounds**
- [ ] **Phase 11: Responsiveness & Accessibility**
- [ ] **Phase 12: Resilient Error Handling & Empty States**
- [ ] **Phase 13: Comprehensive Pytest & Security Isolation Testing**
- [ ] **Phase 14: Production Containerization & Deployment Readiness**
