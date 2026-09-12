# Technical Implementation Plan: Life RPG

Life RPG is a production-ready, full-stack web application designed to transform real-world productivity tasks into an engaging RPG progression system. It features a persistent relational PostgreSQL database, a secure FastAPI backend serving as the single source of truth for game logic, and an immersive, responsive React/TypeScript frontend with dark fantasy RPG aesthetics.

---

## User Review Required

> [!IMPORTANT]
> **Primary Source of Truth**: This plan adheres strictly to all 36 sections of the project specification. No shortcuts or client-side trust assumptions are made.
>
> **Python 3.14 Compatibility & Database Driver**: The local environment runs Python 3.14.0. We will use SQLAlchemy 2.0 with `psycopg[binary]` / `asyncpg` for PostgreSQL. The backend will support both PostgreSQL (production and local instance) and a configurable test database URL for CI/test isolation.
>
> **Zero Client Trust**: All calculations (XP, level-ups, gold balance, attribute boosts, streak days) are executed strictly inside backend services within atomic transactions.

---

## A. Recommended Architecture

```
                    ┌──────────────────────────────────────────────┐
                    │               CLIENT BROWSER                 │
                    │   React 18/19 + TypeScript + Vite            │
                    │   Tailwind CSS + Framer Motion               │
                    │   TanStack Query + React Router              │
                    └──────────────────────┬───────────────────────┘
                                           │ HTTPS / JSON (REST API)
                                           │ Bearer JWT Authentication
                                           ▼
                    ┌──────────────────────────────────────────────┐
                    │               FASTAPI BACKEND                │
                    │   - API Routers (/auth, /quests, /shop, ...) │
                    │   - Security & JWT Auth Middleware           │
                    │   - Ownership Guard (Tenant Isolation)       │
                    │   - RPG Progression Engine                   │
                    │   - Economy & Streak Services                │
                    └──────────────────────┬───────────────────────┘
                                           │ SQLAlchemy 2.0 ORM
                                           │ Alembic Migrations
                                           ▼
                    ┌──────────────────────────────────────────────┐
                    │             POSTGRESQL DATABASE              │
                    │   - users, characters, streaks               │
                    │   - quests, quest_completions                │
                    │   - items, inventory, transactions           │
                    └──────────────────────────────────────────────┘
```

### Key Architectural Layers
1. **Frontend Presentation**:
   - **Vite + React + TypeScript**: High performance, type-safe single-page application.
   - **Tailwind CSS**: Custom dark-fantasy theme palette (obsidian slate, runic gold, arcane purple, vitality crimson, mystic azure).
   - **Framer Motion**: Micro-interactions for quest completions, glowing XP bar fills, and full-screen particle level-up celebrations.
   - **TanStack Query (React Query)**: Caching, automatic cache invalidation on quest complete/shop purchase, optimistic UI updates where safe.
2. **Backend Application**:
   - **FastAPI**: Asynchronous, performant, automatic OpenAPI/Swagger documentation, strict Pydantic v2 schemas.
   - **Game Logic Services**:
     - `ProgressionService`: Centralized XP thresholds, multi-level ascension, attribute multipliers.
     - `StreakService`: Timezone-aware date calculations, same-day completion deduplication, streak preservation.
     - `EconomyService`: Atomic gold transactions, balance verification ($Gold \ge 0$), inventory unlocks.
     - `QuestService`: Difficulty-reward governance, quest lifecycle validation.
3. **Data & Storage**:
   - **PostgreSQL**: Relational database with strict foreign keys, unique constraints, check constraints, and indexes.
   - **Alembic**: Reproducible database migrations.
4. **Security & Authorization**:
   - Salted password hashing via `passlib` (bcrypt / argon2).
   - JWT tokens with expiration and signature verification.
   - Row-level isolation: every quest, character, inventory, and transaction query is scoped by `user_id == current_user.id`.

---

## B. Folder Structure

```
Life-RPG/
├── frontend/
│   ├── public/
│   │   ├── favicon.ico
│   │   └── sounds/                     # Subtle audio cues (quest complete, level up)
│   ├── src/
│   │   ├── assets/                     # Fantasy badges, icons, banners
│   │   ├── components/
│   │   │   ├── common/                 # Button, Input, Card, Modal, Badge, ProgressBar, Skeleton
│   │   │   ├── layout/                 # Navbar, Sidebar, MobileNav, AppShell
│   │   │   ├── quest/                  # QuestCard, QuestList, QuestFormModal, QuestCompleteModal
│   │   │   ├── character/              # AvatarDisplay, AttributeRadar, StatCard, LevelUpModal
│   │   │   ├── shop/                   # ShopItemCard, PurchaseConfirmModal, CurrencyBadge
│   │   │   ├── inventory/              # InventoryGrid, ItemDetailModal, EquipToggle
│   │   │   └── streak/                 # StreakCounter, Heatmap
│   │   ├── context/                    # AuthContext, ThemeContext, AudioContext
│   │   ├── hooks/                      # useAuth, useQuests, useCharacter, useShop, useStreak
│   │   ├── pages/
│   │   │   ├── LandingPage.tsx
│   │   │   ├── RegisterPage.tsx
│   │   │   ├── LoginPage.tsx
│   │   │   ├── DashboardPage.tsx
│   │   │   ├── QuestsPage.tsx
│   │   │   ├── CharacterPage.tsx
│   │   │   ├── ShopPage.tsx
│   │   │   ├── InventoryPage.tsx
│   │   │   ├── HistoryPage.tsx
│   │   │   └── SettingsPage.tsx
│   │   ├── routes/                     # AppRoutes, ProtectedRoute
│   │   ├── services/                   # api.ts, authApi.ts, questApi.ts, shopApi.ts
│   │   ├── types/                      # TypeScript definitions (User, Quest, Item, Character)
│   │   ├── utils/                      # formatters.ts, sound.ts, constants.ts
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── index.css
│   ├── tailwind.config.js
│   ├── tsconfig.json
│   ├── vite.config.ts
│   └── package.json
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   ├── v1/
│   │   │   │   ├── auth.py             # Register, Login, Me
│   │   │   │   ├── quests.py           # CRUD + Complete
│   │   │   │   ├── character.py        # Character stats + attributes
│   │   │   │   ├── streak.py           # Streak status + history
│   │   │   │   ├── shop.py             # Catalog + Purchase
│   │   │   │   ├── inventory.py        # User inventory + Equip
│   │   │   │   └── history.py          # Quest completion log
│   │   │   └── deps.py                 # Dependency injection (db session, current_user)
│   │   ├── core/
│   │   │   ├── config.py               # Settings (Pydantic BaseSettings)
│   │   │   ├── security.py             # Password hashing & JWT functions
│   │   │   └── database.py             # Engine, SessionLocal, Base
│   │   ├── models/
│   │   │   ├── user.py
│   │   │   ├── character.py
│   │   │   ├── quest.py
│   │   │   ├── streak.py
│   │   │   ├── item.py
│   │   │   ├── inventory.py
│   │   │   └── transaction.py
│   │   ├── schemas/                    # Pydantic request/response schemas
│   │   ├── services/
│   │   │   ├── progression.py          # Level formulas, XP calculations, multi-level up
│   │   │   ├── streak_service.py       # Timezone-aware streak logic
│   │   │   ├── economy_service.py      # Transactions, gold deduction, inventory granting
│   │   │   └── quest_service.py        # Reward calculation, lifecycle enforcement
│   │   └── main.py                     # FastAPI application factory
│   ├── alembic/                        # Migration scripts
│   ├── tests/
│   │   ├── conftest.py
│   │   ├── test_auth.py
│   │   ├── test_quests.py
│   │   ├── test_progression.py
│   │   ├── test_streaks.py
│   │   ├── test_shop_inventory.py
│   │   └── test_security_isolation.py  # Strict User A vs User B tests
│   ├── alembic.ini
│   ├── requirements.txt
│   └── Dockerfile
├── .env.example
├── .gitignore
└── README.md
```

---

## C. Database Schema

```mermaid
erDiagram
    users ||--|| characters : has
    users ||--|| streaks : tracks
    users ||--o{ quests : creates
    users ||--o{ quest_completions : completes
    users ||--o{ inventory : owns
    users ||--o{ transactions : logs
    items ||--o{ inventory : contains
    quests ||--o{ quest_completions : logs

    users {
        uuid id PK
        string email UK
        string username UK
        string hashed_password
        boolean is_active
        string timezone
        timestamp created_at
        timestamp updated_at
    }

    characters {
        uuid id PK
        uuid user_id FK,UK
        string name
        string title
        string avatar_url
        string theme
        integer level
        integer current_xp
        integer gold
        integer strength
        integer intellect
        integer health
        integer discipline
        timestamp updated_at
    }

    quests {
        uuid id PK
        uuid user_id FK
        string title
        text description
        string category
        string difficulty
        integer xp_reward
        integer gold_reward
        string attribute_target
        timestamp due_date
        string status
        timestamp created_at
        timestamp completed_at
    }

    quest_completions {
        uuid id PK
        uuid user_id FK
        uuid quest_id FK
        string quest_title
        string category
        string difficulty
        integer xp_earned
        integer gold_earned
        string attribute_gained
        integer attribute_points
        timestamp completed_at
    }

    streaks {
        uuid id PK
        uuid user_id FK,UK
        integer current_streak
        integer longest_streak
        date last_activity_date
        timestamp updated_at
    }

    items {
        uuid id PK
        string name UK
        text description
        integer price
        string type
        string rarity
        string asset_url
        boolean is_available
        timestamp created_at
    }

    inventory {
        uuid id PK
        uuid user_id FK
        uuid item_id FK
        boolean is_equipped
        timestamp acquired_at
    }

    transactions {
        uuid id PK
        uuid user_id FK
        integer amount
        integer balance_after
        string transaction_type
        string description
        string reference_id
        timestamp created_at
    }
```

### Table Definitions and Constraints
1. **`users`**:
   - `id`: UUID Primary Key
   - `email`: VARCHAR(255) UNIQUE NOT NULL, INDEX
   - `username`: VARCHAR(50) UNIQUE NOT NULL, INDEX
   - `hashed_password`: VARCHAR(255) NOT NULL
   - `timezone`: VARCHAR(50) DEFAULT 'UTC'
   - `created_at`: TIMESTAMPTZ DEFAULT NOW()
2. **`characters`**:
   - `user_id`: UUID FOREIGN KEY (users.id) UNIQUE, ON DELETE CASCADE
   - `level`: INTEGER DEFAULT 1 NOT NULL
   - `current_xp`: INTEGER DEFAULT 0 NOT NULL
   - `gold`: INTEGER DEFAULT 0 NOT NULL, `CHECK (gold >= 0)`
   - Attributes: `strength`, `intellect`, `health`, `discipline` (INTEGER DEFAULT 10 NOT NULL)
3. **`quests`**:
   - `user_id`: UUID FOREIGN KEY (users.id) INDEX, ON DELETE CASCADE
   - `difficulty`: VARCHAR(20) NOT NULL (`easy`, `medium`, `hard`, `epic`)
   - `status`: VARCHAR(20) DEFAULT 'pending' INDEX (`pending`, `completed`, `archived`)
   - `xp_reward`, `gold_reward`: Calculated and validated by backend
   - `attribute_target`: Target attribute affected (`intellect`, `strength`, `health`, `discipline`)
4. **`quest_completions`**:
   - Immutable audit trail of completions. Survives quest deletion (`ON DELETE SET NULL`).
5. **`streaks`**:
   - `user_id`: UUID FOREIGN KEY (users.id) UNIQUE
   - `current_streak`, `longest_streak`: INTEGER DEFAULT 0
   - `last_activity_date`: DATE NULL
6. **`items`**:
   - Virtual catalog of cosmetic upgrades (themes, avatars, badges, titles).
7. **`inventory`**:
   - Unique constraint `(user_id, item_id)` to prevent duplicate purchases of unique cosmetics.
8. **`transactions`**:
   - Full audit trail of economy adjustments (`quest_reward`, `shop_purchase`), tracking `amount` and `balance_after`.

---

## D. API Endpoints

All endpoints are prefixed with `/api/v1`.

| Module | Method | Path | Description | Protected |
| :--- | :--- | :--- | :--- | :--- |
| **Auth** | `POST` | `/auth/register` | Register new user, creates starter character & streak | No |
| | `POST` | `/auth/login` | Authenticate with credentials, returns JWT token | No |
| | `GET` | `/auth/me` | Fetch authenticated user profile & character snapshot | Yes |
| | `POST` | `/auth/logout` | Client token invalidation acknowledgement | Yes |
| **Quests** | `GET` | `/quests` | List user quests (filters: status, category, difficulty) | Yes |
| | `POST` | `/quests` | Create quest (backend derives balanced rewards) | Yes |
| | `GET` | `/quests/{id}` | Get single quest detail (ownership check) | Yes |
| | `PUT` | `/quests/{id}` | Update pending quest | Yes |
| | `DELETE` | `/quests/{id}` | Delete quest (ownership check) | Yes |
| | `POST` | `/quests/{id}/complete` | Complete quest (triggers Progression Engine) | Yes |
| **Character** | `GET` | `/character` | Full character sheet, attributes, level progress | Yes |
| | `PUT` | `/character` | Update cosmetic details (name, active title, avatar) | Yes |
| **Streak** | `GET` | `/streak` | Current streak, longest streak, activity calendar | Yes |
| **Shop** | `GET` | `/shop/items` | Item catalog with user ownership flags | Yes |
| | `POST` | `/shop/purchase` | Atomic gold deduction, inventory grant, transaction log | Yes |
| **Inventory** | `GET` | `/inventory` | List owned items and equipped statuses | Yes |
| | `POST` | `/inventory/{item_id}/equip` | Equip/unequip cosmetic item (avatar, theme, title) | Yes |
| **History** | `GET` | `/history` | Paginated completion log with rewards breakdown | Yes |

---

## E. Frontend Pages

1. **Landing Page (`/`)**:
   - Immersive hero section with animated headline: *"Turn Your Real Life into an Epic RPG"*.
   - Feature highlights: Quests, Attribute Progression, Daily Streaks, Equipment Shop.
   - Prominent CTAs: *"Begin Your Journey"* & *"Enter the Guild"*.
2. **Registration Page (`/register`)**:
   - Fantasy scroll card with username, email, password fields.
   - Character class flavor selector (e.g. Scholar, Warrior, Monk, Ranger) initializing starting theme and title.
3. **Login Page (`/login`)**:
   - Sleek authentication card with quick demo login shortcuts for instant evaluation.
4. **Dashboard (`/dashboard`)**:
   - **Hero Character Card**: Avatar display with glowing frame, Level badge, numerical and visual XP bar (`1,240 / 1,500 XP`), Gold balance with shimmering coin indicator.
   - **Streak Banner**: Flame animation, current streak count, and daily activity indicator.
   - **Attribute Radar / Stat Bars**: Intellect, Strength, Health, Discipline with real-time level progress.
   - **Today's Quests**: Interactive quest cards with difficulty badges, reward previews, and one-click completion trigger.
   - **Quick Quest Launcher**: Floating button to quickly add quests without leaving the dashboard.
5. **Quests Page (`/quests`)**:
   - Filter bar: Status (Pending, Completed, All), Categories (Coding, Fitness, Health, Discipline), Difficulties.
   - Quest cards with full descriptions, due date countdowns, edit and delete menus.
   - Create/Edit Quest Modal with real-time reward estimate calculation.
6. **Character Page (`/character`)**:
   - Full RPG character sheet.
   - Attribute deep-dive: points, current bonuses, historical attribution.
   - Lifetime statistics: Total Quests Completed, Total XP Earned, Boss Quests Defeated.
7. **Shop Page (`/shop`)**:
   - Fantasy marketplace grid grouped by item type (Avatars, Themes, Badges, Titles).
   - Rarity borders (Common, Rare, Epic, Legendary).
   - "Purchase" button with price and automatic disabled state if Gold is insufficient or already owned.
8. **Inventory Page (`/inventory`)**:
   - Grid of all acquired items.
   - "Equip" / "Active" toggle with instantaneous UI theme/avatar updating.
9. **History Page (`/history`)**:
   - Chronicle log displaying past quest completions with timestamp, XP earned, Gold earned, and attribute boost.
10. **Profile / Settings Page (`/settings`)**:
    - User account management, password update, timezone preference, sound toggle, and sign out.

---

## F. RPG Progression Formula

### 1. Non-Linear Level Formula
The XP required to reach Level $L+1$ from Level $L$ follows a quadratic curve so that higher levels demand progressively more dedication:
$$\text{XP to next level}(L) = 100 \times L + 50 \times (L - 1)^2$$

| Current Level | XP Needed for Next Level | Cumulative XP Required |
| :---: | :---: | :---: |
| **Level 1** | 100 XP | 100 XP |
| **Level 2** | 250 XP | 350 XP |
| **Level 3** | 500 XP | 850 XP |
| **Level 4** | 850 XP | 1,700 XP |
| **Level 5** | 1,300 XP | 3,000 XP |
| **Level 10** | 4,950 XP | 16,800 XP |

### 2. Balanced Quest Rewards
Users cannot specify arbitrary rewards. The backend calculates rewards based strictly on difficulty:

| Difficulty | XP Reward | Gold Reward | Attribute Gain | Recommended Real-World Effort |
| :--- | :---: | :---: | :---: | :--- |
| **Easy** | +50 XP | +20 Gold | +2 points | Short task (10-25 mins: quick chore, 10 pushups) |
| **Medium** | +100 XP | +45 Gold | +5 points | Focused task (30-60 mins: 1 hr study, gym session) |
| **Hard** | +250 XP | +110 Gold | +12 points | Significant milestone (2-4 hrs deep work, long run) |
| **Epic** | +500 XP | +250 Gold | +30 points | Major breakthrough (project completion, exam passed) |

### 3. Category to Attribute Mapping
- **Coding / Tech / Studying / Reading** $\to$ **Intellect**
- **Gym / Strength / Calisthenics / Sports** $\to$ **Strength**
- **Running / Nutrition / Sleep / Walking** $\to$ **Health**
- **Meditation / Focus Habits / Organization** $\to$ **Discipline**

### 4. Multi-Level Ascent Algorithm
When a large XP payload (e.g. an Epic quest reward) is granted, the progression service executes:
```python
levels_gained = 0
while character.current_xp + xp_reward >= xp_needed_for_level(character.level):
    xp_to_level = xp_needed_for_level(character.level)
    xp_reward -= (xp_to_level - character.current_xp)
    character.current_xp = 0
    character.level += 1
    levels_gained += 1
character.current_xp += xp_reward
```
This ensures precision even when skipping multiple levels in a single reward event.

---

## G. Authentication & Security Approach

1. **Password Hashing**:
   - `passlib` with `bcrypt` (or `argon2`). No plaintext passwords stored or logged.
2. **JWT Access Tokens**:
   - Cryptographically signed with `HS256` using `SECRET_KEY` loaded from environment variables.
   - Token payload includes `sub` (user_id) and `exp` (expiration timestamp, default 24h).
3. **Session & State Management**:
   - Frontend stores JWT in secure client memory and browser storage for session restoration on page reload.
   - Axios / Fetch interceptor automatically attaches `Authorization: Bearer <token>` to every request.
   - On `401 Unauthorized`, client cleans session and redirects to `/login`.
4. **Tenant Isolation (Row-Level Security)**:
   - FastAPI dependency `get_current_user` validates token and retrieves active `User`.
   - Every single query for `Quest`, `Character`, `Streak`, `Inventory`, or `Transaction` explicitly contains `filter(Model.user_id == current_user.id)`.
   - Any access attempt to another user's resource yields `404 Not Found` (to avoid resource enumeration) or `403 Forbidden`.

---

## H. Development Phases

We will strictly follow the ordered 16 phases:

- **Phase 1: Project Setup**: Initialize Vite + React + TypeScript + Tailwind frontend; FastAPI backend structure, virtual environment, and dependency manifests.
- **Phase 2: Database & Migrations**: Define SQLAlchemy models, configure connection pool, initialize Alembic, and create initial migration.
- **Phase 3: Authentication**: Implement password hashing, JWT generation, registration, login, `/auth/me`, and protected route middleware.
- **Phase 4: Quest CRUD**: Implement quest model, creation with server-side reward validation, listing, updating, and deletion.
- **Phase 5: RPG Progression**: Implement `ProgressionService` with non-linear formula, multi-level up support, attribute updates, and quest completion endpoint.
- **Phase 6: Streak System**: Implement timezone-aware streak tracking, first activity, same-day deduplication, consecutive day addition, and reset on missed days.
- **Phase 7: Gold / Economy**: Implement gold balance management, negative balance guard (`CHECK (gold >= 0)`), and audit trail transaction logging.
- **Phase 8: Shop & Inventory**: Implement shop catalog seeds, atomic purchase endpoint with row locks, inventory tracking, and cosmetic equipping.
- **Phase 9: Frontend Integration**: Build API clients, React Query queries/mutations, AuthContext, ProtectedRoute, and connect pages to backend.
- **Phase 10: UI Polish & Animations**: Apply dark fantasy theme styling, Framer Motion transitions, level-up celebration modal with particles, and audio cues.
- **Phase 11: Accessibility & Responsiveness**: Mobile drawer navigation, responsive grids, ARIA attributes, visible focus rings, and keyboard navigation.
- **Phase 12: Error Handling & Edge Cases**: Empty states ("No quests yet..."), loading skeletons, error banners, and network retry handling.
- **Phase 13: Testing**: Write and execute comprehensive Pytest suite (auth, quests, progression, streaks, economy, shop, two-user isolation) and frontend build verification.
- **Phase 14: Production Configuration**: CORS configuration, `.env.example`, production Dockerfile / start scripts, zero localhost hardcoding.
- **Phase 15: README & Git Preparation**: Write exhaustive README.md with architecture diagrams, setup guides, and create structured Git commits.
- **Phase 16: Deployment Verification**: Perform end-to-end user flow walkthrough and verify against the acceptance checklist.

---

## I. Testing Strategy

### Backend Automated Tests (`pytest`)
1. **`test_auth.py`**:
   - Successful registration creates User, default Character, and Streak.
   - Duplicate email / username registration rejected with 400.
   - Login with valid credentials returns Bearer token.
   - Login with invalid password returns 401.
   - Protected `/auth/me` with invalid/expired token returns 401.
2. **`test_quests.py`**:
   - Quest creation properly enforces difficulty-to-reward calculation.
   - Client cannot override backend reward values.
   - Quest update allowed only when pending.
   - Quest deletion removes quest.
3. **`test_progression.py`**:
   - Quest completion awards correct XP, Gold, and Attribute points.
   - Completing an already completed quest is rejected (no double rewards).
   - Single level-up triggers correctly when threshold reached.
   - Multi-level jump triggers when reward exceeds multiple thresholds.
4. **`test_streaks.py`**:
   - First quest completion initializes streak = 1.
   - Completing a second quest on the same day maintains streak = 1 (no duplicate streak increment).
   - Completing a quest on consecutive day increments streak = 2 and updates longest streak.
   - Completing a quest after a missed day resets current streak = 1 while preserving longest streak.
5. **`test_economy_and_shop.py`**:
   - Quest completion increases Gold and writes transaction record.
   - Purchasing an item deducts Gold and grants item in inventory.
   - Purchasing with insufficient Gold returns 400 (Gold never becomes negative).
   - Purchasing duplicate unique cosmetic is prevented.
   - Equipping an item sets `is_equipped = True` and unequips other items of the same type.
6. **`test_security_isolation.py` (Two-User Test)**:
   - User A registers and creates a quest.
   - User B registers and attempts to:
     - View User A's quest -> 404 / 403
     - Update User A's quest -> 404 / 403
     - Delete User A's quest -> 404 / 403
     - Complete User A's quest -> 404 / 403
     - Access User A's character or inventory -> 404 / 403

### Frontend Verification
- TypeScript compiler verification: `npx tsc --noEmit`.
- Production bundle verification: `npm run build`.
- Browser responsive layout checks: Mobile (375px), Tablet (768px), Desktop (1280px+).

---

## J. Deployment Strategy

1. **Frontend Deployment**:
   - Configured for static hosting on Vercel / Netlify / Cloudflare Pages.
   - Environment variable: `VITE_API_BASE_URL` pointing to production backend URL.
2. **Backend Deployment**:
   - Production ASGI server via `uvicorn app.main:app --host 0.0.0.0 --port $PORT`.
   - Ready for deployment on Render / Railway / Fly.io / AWS.
   - Environment variables: `DATABASE_URL`, `SECRET_KEY`, `ALGORITHM`, `CORS_ORIGINS`.
3. **Database**:
   - Managed PostgreSQL (Render Postgres, Neon, Supabase, AWS RDS).
   - Alembic migrations executed on deployment startup (`alembic upgrade head`).
4. **Environment Isolation**:
   - `.env.example` created with template variables. No credentials or secrets committed to git.

---

## K. Risks & Edge Cases

| Risk / Edge Case | Likelihood | Impact | Mitigation Strategy |
| :--- | :---: | :---: | :--- |
| **Timezone Discrepancies in Streak Tracking** | High | High | User timezone is captured during registration or detected via browser (`Intl.DateTimeFormat().resolvedOptions().timeZone`) and stored in `users.timezone`. Streak calculations evaluate activity dates converted to the user's local timezone rather than UTC midnight. |
| **Race Conditions in Shop Purchases (Double Spending)** | Medium | High | Use database transaction isolation with pessimistic row-level locking (`with_for_update`) on the character record during purchase, ensuring concurrent requests cannot spend the same gold twice. |
| **Double Quest Completion Trigger** | Medium | High | When completing a quest, verify `status == 'pending'` inside an atomic transaction. Immediately set `status = 'completed'` and `completed_at = now()` before distributing XP, Gold, and attributes. Subsequent requests fail immediately. |
| **Python 3.14 Driver Compatibility** | Low | High | Python 3.14 is new. We use modern `psycopg[binary]` / `asyncpg` which are compatible with SQLAlchemy 2.0. In test environments, SQLite is also supported via connection URL toggle, ensuring seamless test execution. |
| **Client-Side Reward Tampering** | High | High | The client API payload for creating a quest only accepts `title`, `description`, `category`, and `difficulty`. The backend progression engine determines and sets the rewards. Quest complete endpoints accept only `quest_id`. |
| **Loss of State on Page Reload** | High | Medium | Auth token stored in browser storage; TanStack Query hydrates cache on startup via `/auth/me`, `/character`, `/quests`, `/streak` queries. |

---

## Verification Plan

### Automated Verification
```powershell
# 1. Run backend unit & integration tests
pytest backend/tests -v

# 2. Run two-user security isolation test specifically
pytest backend/tests/test_security_isolation.py -v

# 3. Typecheck frontend
cd frontend
npm run typecheck

# 4. Build frontend for production
npm run build
```

### Manual Acceptance Verification
1. Open Landing Page -> Click "Register".
2. Register as `adventurer1` -> lands on Dashboard.
3. Verify starter character: Level 1, 0 XP, 0 Gold, attributes at 10, Streak 0.
4. Create Quest "Master TypeScript" (Medium, Category: Coding).
5. Verify quest card displays `+100 XP`, `+45 Gold`, `+5 Intellect`.
6. Click "Complete Quest" -> observe Framer Motion "Quest Complete!" animation and sound effect.
7. Verify XP bar smoothly fills, Gold increases to 45, Intellect increases to 15, Streak becomes 1.
8. Create and complete an Epic quest -> verify full-screen "Level Up!" celebration as level jumps from 1 to 2.
9. Navigate to Shop -> verify items are displayed.
10. Purchase an item -> verify Gold decreases, item appears in Inventory.
11. Navigate to Inventory -> click "Equip" on purchased item.
12. Refresh page -> verify all stats, equipped items, quests, and streak remain intact.
13. Logout and login as `adventurer2` -> verify `adventurer2` cannot see any of `adventurer1`'s quests or inventory.
