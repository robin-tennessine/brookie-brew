# Brookie Brew.

A full-stack portfolio project built to demonstrate real-world software engineering across three products for a specialty coffee brand.

**Live links:**
- Customer website → [brookie-brew-website.pages.dev](https://brookie-brew-website.pages.dev)
- Management dashboard → [brookie-brew-frontend.workers.dev](https://brookie-brew-frontend.brookie-brew-frontend.workers.dev)
- REST API → [brookie-brew-production.up.railway.app](https://brookie-brew-production.up.railway.app/docs)

---

## What's built

### 1. Customer website (`apps/website/`)
Brand and e-commerce site for the customer-facing experience.

**Stack:** Next.js 15 · React 19 · TypeScript · Cloudflare Pages · Stripe Checkout

- Homepage with custom WebGL caustics shader, animated hero, product grid
- Menu, Shop, Branches, About, Wholesale pages
- Cart with per-item quantity editing, real product images, Stripe-powered checkout
- DOM-based custom cursor (zero React re-renders), scroll-triggered animations
- Mobile-first responsive layout, deployed to Cloudflare Pages edge network

### 2. Management dashboard (`apps/dashboard/`)
Internal analytics and operations tool for staff and management.

**Stack:** Vite · React · TypeScript · Chart.js · Cloudflare Workers

- **Overview** — revenue KPIs, monthly trend chart, top products, member tiers, branch/year filter
- **Sales** — period presets, revenue forecast with YoY comparison, traffic heatmap, channel/payment breakdown, export CSV/XLSX
- **CRM** — member table, lifecycle status, churn tracking, tier breakdown, member card modal, export CSV/XLSX
- **Stock** — inventory table, reorder list, expiry tracking, inventory value chart, export CSV/XLSX
- **Employees** — roster, branch coverage, tenure distribution, ID card modal, export CSV/XLSX
- Full light/dark mode, collapsible sidebar, mobile drawer nav

### 3. REST API (`apps/api/`)
Backend powering the dashboard with seeded demo data.

**Stack:** FastAPI · SQLAlchemy · SQLite · Railway · JWT auth

- JWT authentication with bcrypt passwords
- 7 route modules: auth, dashboard, sales, CRM, stock, employees, branches
- DB seeded on startup: employees, inventory, members, revenue, branches, suppliers
- Branch and year filters on analytics endpoints

---

## Project structure

```
brookie-brew/
├── apps/
│   ├── website/     Next.js customer site
│   ├── dashboard/   Vite management SPA
│   ├── api/         FastAPI backend
│   └── mobile/      (planned)
└── docs/
    ├── PRD.md
    ├── PROGRESS.md
    └── AGENTS.md
```

---

## Running locally

**Website**
```bash
cd apps/website
npm install
npm run dev        # http://localhost:3000
```

**Dashboard**
```bash
cd apps/dashboard
npm install
npm run dev        # http://localhost:5173
```

**API**
```bash
cd apps/api
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --port 8001 --reload
# Docs at http://localhost:8001/docs
# Demo credentials: admin@brookie-brew.com / demo
```

---

## Tech decisions

| Decision | Why |
|---|---|
| Inline CSS over Tailwind | Full CSS variable control, no build config complexity |
| Chart.js over Recharts | Faster bundle with Vite |
| Cloudflare Pages/Workers over Vercel | Edge-native, global CDN, free tier |
| SQLite for demo, PostgreSQL-ready | Simpler for portfolio; schema is DB-agnostic via SQLAlchemy |
| DOM-based cursor, no React state | Eliminates re-renders on every mouse move |
