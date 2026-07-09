# Sterick

Invoice generator for freelancers — a React Native (CLI) mobile app and a React web app, both backed by the same FastAPI + MySQL API.

- **Theme:** yellow background (`#FFD60A`), black text, Poppins font (Medium / SemiBold / Bold)
- **Architecture:** clean architecture on both sides — layered `core / domain / data / presentation` in the app, `api / services / repositories / models` in the backend
- **Sessions:** JWT access tokens + rotating refresh tokens stored in MySQL; the app persists sessions in AsyncStorage and silently refreshes expired tokens

## Project structure

```
Sterick/
├── backend/              # FastAPI + SQLAlchemy + MySQL
│   └── app/
│       ├── api/          # Routers & endpoint handlers (v1)
│       ├── core/         # Settings, security (JWT, password hashing)
│       ├── db/           # Engine, session, base
│       ├── models/       # SQLAlchemy models (users, sessions, clients, invoices)
│       ├── repositories/ # Data access layer
│       ├── schemas/      # Pydantic request/response models
│       └── services/     # Business logic (auth, invoices, PDF generation)
├── mobile/               # React Native CLI app (TypeScript)
│   └── src/
│       ├── assets/fonts/ # Poppins TTFs (linked natively)
│       ├── core/         # Theme, config, token storage
│       ├── domain/       # Entities / types
│       ├── data/         # HTTP client + repositories
│       └── presentation/ # Screens, components, navigation, state (zustand)
└── web/                  # React web app (Vite + TypeScript + React Router)
    └── src/
        ├── core/         # Config, token storage (localStorage)
        ├── domain/       # Entities / types
        ├── data/         # HTTP client + repositories
        ├── state/        # Auth store (zustand)
        ├── components/   # Layout, fields, badges, empty states
        └── pages/        # Login, register, dashboard, invoices, clients
```

## Features

- Register / login / logout with persisted sessions (stay logged in across app restarts)
- Clients: create, edit, delete
- Invoices: line items, tax rate, discount, currency, notes, auto-numbering (`INV-0001`)
- Status flow: draft → sent → paid (+ overdue), with filtering
- Dashboard: paid vs outstanding totals, recent invoices
- Branded PDF download for every invoice (yellow/black theme)

## Backend setup

Requirements: Python 3.11+ and a running MySQL server.

```powershell
cd backend
python -m venv .venv          # already created if you used the setup session
.\.venv\Scripts\pip install -r requirements.txt
```

Edit `backend/.env` and set your MySQL password (a JWT secret was already generated):

```
DB_PASSWORD=your_mysql_password
```

Run the API (it creates the `sterick` database and tables automatically on first start):

```powershell
.\.venv\Scripts\uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

Interactive API docs: http://127.0.0.1:8000/docs

## Mobile setup

Requirements: Node 22+, JDK 17, Android SDK (all detected on this machine).

```powershell
cd mobile
npm install
npm run android        # builds and launches on emulator/device
```

Notes:

- The Android emulator reaches your machine's API via `10.0.2.2` — already configured in `src/core/config.ts`.
- Testing on a **physical device**? Replace the base URL in `src/core/config.ts` with your PC's LAN IP (e.g. `http://192.168.1.5:8000/api/v1`) and allow port 8000 through Windows Firewall.
- Fonts are linked via `react-native.config.js`; if you ever re-add assets run `npx react-native-asset`.

## Web setup

Requirements: Node 22+ and the backend running.

```powershell
cd web
npm install
npm run dev            # http://localhost:5173 (or next free port)
```

- Same yellow/black Poppins theme as the mobile app, responsive down to mobile widths.
- The API URL defaults to `http://127.0.0.1:8000/api/v1`; override it by creating `web/.env` with `VITE_API_BASE_URL=https://your-api.example.com/api/v1`.
- Production build: `npm run build` → deploy the `dist/` folder to any static host (Vercel, Netlify, Cloudflare Pages — all free).

## Going live (cost-effective path)

- **API:** deploy `backend/` to any free/cheap host (Railway, Render, a $4 VPS). Set env vars from `.env.example`.
- **MySQL:** free tiers exist on Railway/Aiven/PlanetScale-compatible hosts.
- **Web:** `cd web && npm run build`, deploy `dist/` to Vercel/Netlify/Cloudflare Pages for free, with `VITE_API_BASE_URL` pointed at your deployed API.
- **App:** build a release APK with `cd mobile/android && .\gradlew assembleRelease`, then distribute directly or via the Play Store ($25 one-time fee).
- Point `API_BASE_URL` in `mobile/src/core/config.ts` at your deployed API before building the release.
