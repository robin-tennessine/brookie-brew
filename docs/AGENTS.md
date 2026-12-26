# AGENTS.md — Brookie Brew

Rules and commands for working in this codebase.

---

## Project Structure

```
brookie-brew/
├── apps/
│   ├── dashboard/     React management dashboard (live)
│   ├── api/           FastAPI backend (live)
│   ├── website/       Brand website (not started)
│   └── mobile/        Customer ordering app (not started)
├── docs/
│   ├── PRD.md         What we are building
│   ├── AGENTS.md      This file
│   └── PROGRESS.md    What is done and what is next
├── CLAUDE.md          Private dev notes (gitignored)
└── .gitignore
```

---

## Commands

### Dashboard (`apps/dashboard/`)

```bash
npm run dev          # local dev server → localhost:5173
npm run build        # production build → dist/
npx tsc --noEmit     # type check only, no output
```

**Deploy to Cloudflare Workers:**
```bash
VITE_API_URL=https://brookie-brew-production.up.railway.app npm run build
npx wrangler deploy
```

### API (`apps/api/`)

```bash
source .venv/bin/activate
uvicorn app.main:app --port 8001 --reload    # local dev
```

Railway deploys automatically on push to `main`.
Root directory on Railway: `apps/api/`

---

## Stack Constraints

**Dashboard**
- Styling: inline CSS + CSS variables only — no Tailwind, no CSS modules
- State: React useState/useEffect only — no Redux, no Zustand, no React Query
- Charts: Chart.js via react-chartjs-2 — do not add Recharts or D3
- No new npm packages without a clear reason

**API**
- ORM: SQLAlchemy — do not write raw SQL unless necessary
- Validation: Pydantic v2 — all request/response models go in `app/schemas/`
- New routes: add to `app/routes/`, register in `app/main.py`
- DB changes: use Alembic migrations, do not edit tables manually

---

## Coding Rules

**General**
- TypeScript strict mode is on — no `any`, no `@ts-ignore`
- Run `npx tsc --noEmit` before every build
- No comments unless the WHY is non-obvious
- No features beyond what was asked

**UI**
- CSS variables are defined in `apps/dashboard/src/index.css`
- Always use `var(--token)` for colors — never hardcode hex in components
- Semantic colors must use the toned palette (see CLAUDE.md)
- Section labels: sentence case, no uppercase, no extra letter-spacing
- No inner white glow on card shadows

**Git**
- Commit message: short imperative line, no AI co-author fluff
- Do not commit `.env`, `*.db`, `node_modules/`, `venv/`, `dist/`
- CLAUDE.md is gitignored — keep private notes there, not here
