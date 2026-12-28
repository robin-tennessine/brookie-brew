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

Public-facing marketing site. Target: walk-in customers, delivery customers, and
corporate clients discovering the brand online.

**Reference**: Karo Coffee (karocoffee.com) — the benchmark for structure, visual quality,
and conversion flow. Key takeaways:
- Hero hooks immediately to purchase/delivery, not brand story
- Real drink photography throughout — no gradient placeholders
- Section order follows a sales funnel, not a brand narrative
- Every card has hover interactions (scale, overlay, info reveal)
- Liquid/coffee pour visual effect in at least one hero section

---

### Goals

- Drive delivery orders and bean purchases from the first screen
- Show all branch locations with hours and map links
- Display the full menu with real drink photography
- Handle wholesale / catering enquiry
- Build brand equity without sacrificing conversion

### What it does not do

- Online ordering (that is the app)
- Blog or content publishing
- Booking / reservations

---

### Page structure (homepage, in order)

| # | Section | Purpose |
|---|---------|---------|
| 1 | **Hero** | Sales hook — headline + 3 CTAs: "Order delivery", "Shop beans", "Wholesale" |
| 2 | **Numbers bar** | 2021 · 8 branches · 1 roastery · Bangkok — single-line trust signal |
| 3 | **Bean shop** | 3–4 bean bags with real packaging photos, name, origin, roast, price, buy CTA |
| 4 | **Menu preview** | "Six of fifty drinks" — real drink photos in horizontal scroll or 3-col grid, link to full menu |
| 5 | **Delivery** | Grab Food + Line Man — dark section, strong CTA |
| 6 | **Story / Roastery** | 2-col: copy left, image of roastery right — brief, no fluff |
| 7 | **Membership** | LINE CRM sign-up — QR code, perks list |
| 8 | **Wholesale** | "Pour Brookie Brew at your place" — brief pitch + enquiry link |
| 9 | **Coffee tips** | 3 educational cards |
| 10 | **FAQ** | 4 items, link to full FAQ |
| 11 | **Instagram grid** | 9-cell grid, hover reveals caption |
| 12 | **Branches** | 8 branches list with hours |
| 13 | **Footer** | Links, socials, LINE membership |

---

### Photography strategy

All menu items and product cards must use real photos, not gradient placeholders.
Source: Unsplash or Pexels (free, no attribution required for portfolio).

**Search terms to use per item** (examples):
- Iced americano → "iced americano plastic cup"
- Latte → "latte art flat white overhead"
- Cold brew → "cold brew coffee tall glass ice"
- Pourover → "v60 pour over coffee drip"
- Espresso → "espresso shot ceramic cup"
- Coconut latte → "coconut coffee iced drink thailand"
- Coffee beans → "specialty coffee beans bag kraft"

Target: every menu item has a photo. Beans section uses real packaging-style photos.
Format: `next/image` with `fill` layout, `objectFit: cover`, aspect ratio locked per card.

---

### Animation requirements

**Scroll-triggered (already built — keep and extend)**
- `data-animate="fade-up"` — headings, standalone elements
- `data-animate="stagger"` — grid containers, animates direct children with 90ms offset
- `data-animate="fade"` — full-width panels

**Hover interactions (missing — must add)**
- Product cards (beans, menu drinks): on hover → image scales 1.04, dark overlay fades in,
  "View" or price label appears centered in white
- Branch list rows: left-border gold line expands from 0 to full height on hover
- CTA buttons (pill shape): background slides from transparent to filled on hover using
  `::before` pseudo-element clip-path or box-shadow inset
- Nav links: underline expands from center outward on hover

**Coffee liquid / pour effect (missing — must add)**
- One section (hero right panel or delivery section background) uses a looping video or
  CSS/WebGL liquid animation showing coffee being poured or liquid ripple
- Options in order of preference:
  1. Short looping `.webm` / `.mp4` of coffee pour, `autoplay muted loop playsInline`,
     used as a `<video>` background inside the hero right panel
  2. CSS morphing blob animation using `border-radius` keyframes in warm brown tones
     to simulate liquid movement
  3. `GrainGradient` with animated slow movement already in hero — acceptable fallback
     but does not read as "liquid"
- Recommendation: source a free-use coffee pour video from Pexels Video
  (search "coffee pour slow motion" or "espresso shot")

**Page-load sequence (already built — keep)**
- Hero headline clip-path reveal on load
- Subtitle fade-up after headline

**Reduced motion**
- All GSAP animations must respect `prefers-reduced-motion: reduce` —
  set `gsap.defaults({ ease: 'none' })` inside a media query check and skip
  y-axis movement when reduced motion is preferred

---

### Typography and visual rules

- Display: Playfair Display (proxy for Tiempos Headline), weight 400/italic
- Body: DM Sans, weight 300/400/500
- No ALL CAPS labels
- Sentence case throughout
- No numbered markers (01 / 02 / 03) on non-sequential content
- No terracotta accent — gold (`#c8a97e`) is the only accent color
- No white glow / box-shadow with white
- Line length cap: 68ch on body copy

---

### Pages

| Page | Status | Notes |
|------|--------|-------|
| `/` | In progress | Needs hero rebuild + photos + hover effects |
| `/menu` | Built | Add real photos per item; tabbed category nav already works |
| `/shop` | Stubbed | Beans + equipment + brewing kits + merch |
| `/branches` | Built | Remove LINE ordering buttons (done) |
| `/wholesale` | Built | Form + LINE contact for B2B |
| `/about` | Not started | Brand story, roastery, sourcing |
| `/faq` | Not started | Full FAQ page |
| `/coffee-tips` | Not started | Archive of brewing tips |

---

### Tech

- Next.js 16 App Router, TypeScript, Tailwind CSS 4
- GSAP + @gsap/react + ScrollTrigger for all animations
- @paper-design/shaders-react GrainGradient for texture backgrounds (max 5 WebGL contexts per page)
- next/image for all photography — remotePatterns: unsplash.com, images.pexels.com
- Fonts: next/font/google (Playfair Display + DM Sans)
- CSS variables for all brand tokens (--cream, --black, --warm-grey, --gold, --text-secondary)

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
