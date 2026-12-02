# Scrummy Cookie Co.

A premium, modern storefront for a UK artisan cookie business, built incrementally in line with [AGENTS.md](./AGENTS.md).

## Current progress

**Stage 5 — Collection scheduling and capacity controls (implementation in progress).** Stage 4 has been tested by the owner and is retained as the base for this branch.

Stages 1–4 are retained. Stage 5 adds admin-managed collection slots, capacity limits, optional order cut-offs, customer slot selection and server-side capacity reservation for saved demo submissions. These submissions are still not accepted orders and no payment or collection is arranged.

**Not live commerce:** prices, ingredients, allergen statements and collection arrangements require owner approval. Stage 5 collection scheduling is a configurable demo workflow; there is no payment processing or customer email.

## Requirements

- Node.js 20.9+
- npm
- PostgreSQL

## Setup

1. Run `npm install`.
2. Copy `.env.example` to `.env` in the repository root (Prisma CLI reads this file).
3. Replace the example `DATABASE_URL` with your PostgreSQL connection string before running database commands. A placeholder URL is sufficient only for Prisma Client generation; it does not connect to a database.
4. Set `ADMIN_EMAIL`, `ADMIN_INITIAL_PASSWORD` and a random `AUTH_SECRET` (at least 32 characters).
5. Run `npm run db:generate`, then `npm run db:push`.
6. Run `npm run db:seed` to add the demo products and initial owner account.
7. Run `npm run dev`.

Without a database URL, the public storefront retains its demo catalogue in development. Admin functions require a working database. Production database failures are surfaced.

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start development server |
| `npm run build` | Generate Prisma Client and build |
| `npm run start` | Run production build |
| `npm run lint` | Run ESLint |
| `npm test` | Run collection date and capacity unit tests |
| `npm run typecheck` | Generate Prisma Client and typecheck |
| `npm run db:generate` | Generate Prisma Client |
| `npm run db:push` | Apply schema to PostgreSQL |
| `npm run db:seed` | Seed demo products and initial admin |

## Scrummy Cookie Co. brand system

The website uses the approved Scrummy Cookie Co. brand profile:

- **Primary navy:** `#20245C`
- **Blush pink:** `#F8E9E7`
- **Vanilla cream:** `#FFF9F2`
- **Dusty pink:** `#D98F96`
- **Biscuit:** `#C58B55`
- **Chocolate brown:** `#6B4936`
- **Oat beige:** `#E8CFAE`
- **Typography:** Fredoka for headings, Poppins for body copy and Caveat for handwritten accents.
- **Brand line:** “Freshly Baked, Always Scrummy.”
- **Visual motifs:** subtle pink gingham, heart details, rounded forms and warm cookie-inspired accents.

The shared tokens and base styles live in `app/globals.css`. Google Fonts are loaded through the stylesheet; system sans-serif fallbacks remain available if the font service cannot be reached.

## Stage 4 functionality

- PostgreSQL models for products, admin users, orders and order items.
- Product creation/editing, publishing/unpublishing, archiving/restoring.
- Owner-managed product descriptions, price in pence, ingredients and allergen information.
- bcrypt password verification and eight-hour signed HTTP-only admin sessions.
- Server-side admin checks for dashboard pages and mutations.
- Review of demo checkout submissions, selected collection slots and order-status updates.
- Admin collection-slot management with date, time window, optional order cut-off, capacity and active/closed controls.
- Cancelling a saved demo order releases one space; reopening a cancelled order must reacquire capacity.
- Unit tests cover UK winter/summer time conversion, daylight-saving gaps, invalid cut-offs and collection capacity availability.
- Customer-facing collection availability and server-side capacity checks when saving a demo submission.
- Product prices remain optional; no business facts or allergen claims are invented.

After updating to the Stage 5 branch, run `npm run db:generate` and `npm run db:push` to apply the new collection-slot model to your configured database. Existing order records are retained; collection slots are initially empty and must be configured in the admin dashboard. The seed command updates the configured owner password when run. Do not run it casually against a production database. Complete a security review before public launch.

## Planned stages

1. Project foundation, design system and homepage.
2. Product catalogue and detail pages.
3. Basket and server-side validation.
4. Database, admin authentication and product/order management — tested on `stage-4-database-admin`.
5. Collection scheduling and capacity — underway on `stage-5-collection-scheduling`.
6. Stripe Checkout, verified webhooks and transactional emails.
7. FAQ/content management and grounded AI chatbot.
8. Legal placeholders, accessibility, tests and deployment readiness.

See [AGENTS.md](./AGENTS.md) for full project requirements.