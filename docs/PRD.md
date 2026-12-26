# Brookie Brew — Product Requirements

## What this is

Brookie Brew is a specialty coffee brand operating across 8 branches in Bangkok.
This project builds the internal tooling they need to run the business — currently
managed through a mix of spreadsheets, LINE groups, and manual counting.

Three separate products, built in order:

1. **Management Dashboard** — in progress
2. **Brand Website** — not started
3. **Customer Ordering App** — not started

---

## 1. Management Dashboard

A web-based internal tool for the shop owner and management team. Not customer-facing.

**Who uses it**
- Shop owner — full visibility across all branches, revenue, and team
- Managers — daily sales, stock levels, and team coverage for their branch
- Management staff — reports, member data, employee records, exports

**What it replaces**
- Sales tracked manually in Google Sheets
- Stock checks done by walking the floor and texting HQ
- Member data scattered across the POS system with no central view
- Employee records kept in LINE groups and paper files

**Pages shipped**
- Overview — revenue KPIs, top products, member tiers, team summary
- Sales — monthly/quarterly/yearly revenue, channel breakdown, traffic heatmap,
  product rankings, YoY comparison, 3-month rolling forecast
- Members (CRM) — member list, lifecycle status, tier breakdown, churn tracking, export
- Stock — inventory table, reorder list, expiry tracking, movement log, export
- Employees — roster, branch coverage, tenure distribution, ID card, export

**What it does not do**
- Not a POS system — it reads data, it does not process transactions
- Not a payroll system — employee costs are visible but payroll is handled elsewhere
- No real-time push notifications — data refreshes on page load
- No customer-facing features

**Tech**
- Frontend: React + TypeScript, deployed on Cloudflare Workers
- Backend: FastAPI + SQLite (dev) / PostgreSQL (prod), deployed on Railway
- Auth: JWT, single role for now (admin)

---

## 2. Brand Website

Public-facing marketing site. Target: potential customers and corporate clients
looking up the brand before visiting or placing a catering order.

**Goals**
- Present the brand (story, values, coffee sourcing)
- Show all branch locations with hours and map links
- Display the menu (read-only, no ordering)
- Handle catering / event enquiry form

**What it does not do**
- Online ordering (that is the app)
- Blog or content publishing
- Booking / reservations

---

## 3. Customer Ordering App

Mobile app for customers to order ahead for pickup or delivery.

**Goals**
- Browse menu, build order, pay
- Track loyalty points and tier status
- View order history
- Push notifications for order ready

**What it does not do (v1)**
- Table ordering / dine-in QR
- Subscription / prepaid credits
- Third-party delivery integration (Grab, LINE MAN) — those run separately

---

## Out of scope (all products)

- Accounting or tax filing
- HR / payroll
- Supplier ordering / procurement automation
- Franchise management tools
