# PROGRESS.md — Brookie Brew

---

## Shipped

### Management Dashboard (`apps/dashboard/`)
Live at `https://brookie-brew-frontend.brookie-brew-frontend.workers.dev`

- **Login** — JWT auth, Thai copy, success toast, light/dark toggle
- **Overview** — revenue KPIs, monthly bar chart, top products, member tiers,
  sales channel breakdown, team summary, branch + year filter
- **Sales** — period presets (week/month/quarter/year/custom), product category
  filter, channel + sub-channel + payment filter, branch filter, revenue trend
  chart with forecast line, YoY comparison, traffic heatmap, top products table,
  group/drinks breakdown, channel/payment panel, export CSV/XLSX
- **Members (CRM)** — member table, lifecycle status, tier breakdown, churn
  tracking, member card modal, export CSV/XLSX
- **Stock** — inventory table, reorder list, expiry tracking, category health,
  movement log, inventory value chart, export CSV/XLSX
- **Employees** — roster table, branch coverage, tenure distribution chart,
  ID card modal, export CSV/XLSX
- **Sidebar** — collapsible, mobile drawer, dark/light toggle, logout confirm modal
- **Theme** — full light/dark mode via CSS variables

### API (`apps/api/`)
Live at `https://brookie-brew-production.up.railway.app`

- FastAPI + SQLAlchemy + SQLite (dev) / PostgreSQL (prod)
- JWT auth with bcrypt passwords
- DB seeds on startup (employees, stock, members, revenue, branches, suppliers)
- Routes: `/api/auth`, `/api/dashboard`, `/api/sales`, `/api/crm`,
  `/api/stock`, `/api/employees`, `/api/branches`
- Branch + year filter on dashboard and sales endpoints

### Project Setup
- Monorepo structure: `apps/dashboard/`, `apps/api/`, `apps/website/`, `apps/mobile/`
- `docs/PRD.md` — product requirements
- `docs/AGENTS.md` — coding rules and commands
- Deployed: Railway (API) + Cloudflare Workers (dashboard)
- GitHub: `https://github.com/robin-tennessine/brookie-brew` (private)

---

## Up Next

### Dashboard polish
- [ ] Connect remaining mock data to real API endpoints
- [ ] Role-based access (owner vs manager vs staff view)
- [ ] Mobile responsiveness pass on Sales and Stock pages

### Brand Website (`apps/website/`)
- [ ] Pick stack (Astro or Next.js)
- [ ] Design: brand story, branch locations, menu (read-only), catering enquiry form

### Customer Ordering App (`apps/mobile/`)
- [ ] Pick stack (React Native / Expo)
- [ ] Design: menu browse, cart, checkout, loyalty points, order history

---

## Decisions Log

| Date | Decision | Reason |
|---|---|---|
| 2026-12-21 | Chart.js over Recharts | Recharts was too slow to bundle with Vite |
| 2026-12-22 | Inline CSS over Tailwind | Avoids build tooling complexity, full CSS variable control |
| 2026-12-25 | Cloudflare Workers over Vercel | Vercel blocked due to git commit author mismatch |
| 2026-12-25 | SQLite for prod (Railway) | Simpler for portfolio demo; PostgreSQL-ready via psycopg2 |
| 2026-12-26 | Monorepo `apps/` structure | Room for website and mobile app under one repo |
