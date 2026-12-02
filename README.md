# Scrummy Cookie Co.

A premium, modern storefront for a UK artisan cookie business, built incrementally in line with [AGENTS.md](./AGENTS.md).

## Current progress

**Stage 5.5 — Pay on collection (implementation in progress).** This branch is based on the completed and owner-tested Stage 5 branch.

Customers can now place real database-backed orders, reserve a collection slot, and choose cash or card payment on collection. Secure online payments are clearly described as coming soon. New orders are unpaid until an administrator records payment received. Customer confirmation and business notification emails are queued and sent through Resend when configured.

Unpaid orders expire at the end of their selected collection window. Expiry is processed when collection availability is requested or the admin orders page is opened, and the reserved capacity is released transactionally. This lazy expiry avoids requiring a scheduler during this stage; expired orders cannot be reopened.

**Not yet production-ready:** configure a verified sender domain and business notification address, review customer-facing policies and business information, and complete the owner-led functional/security tests before launch.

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

## Stage 5.5 — Pay on collection

- Real customer orders are saved to PostgreSQL; the former demo-only submission flow is removed.
- Customers are told before ordering that secure online payments are coming soon and that payment is due at collection.
- Customers choose either cash or card on collection. No card details are collected or stored.
- Order totals are calculated server-side from current database prices. If any product has no configured price, the total remains “To be confirmed”.
- Orders start as unpaid. Admins can record payment received only for pending or confirmed orders. An order cannot be fulfilled until payment is recorded, and expired orders cannot be reopened.
- Cancelling an order releases its collection capacity; unpaid orders also expire after their selected collection window ends and release capacity exactly once.
- Customer confirmation and business notification messages are stored in an email outbox and sent using Resend. Configure `EMAIL_PROVIDER_API_KEY`, `EMAIL_FROM` and `BUSINESS_NOTIFICATION_EMAIL`. If the provider is not configured or a send fails, the order remains saved and the outbox records the delivery state.
- Expiry is processed lazily when availability is requested or the admin orders page is opened. A scheduled background job can be added later if continuous expiry processing is required.

After updating to this branch, run `npm run db:generate` and `npm run db:push`. These add payment fields and the email outbox without dropping existing order data. Existing Stage 5 demo orders retain their existing demo flag and receive the schema defaults.

After updating to the Stage 5 branch, run `npm run db:generate` and `npm run db:push` to apply the new collection-slot model to your configured database. Existing order records are retained; collection slots are initially empty and must be configured in the admin dashboard. The seed command updates the configured owner password when run. Do not run it casually against a production database. Complete a security review before public launch.

## Planned stages

1. Project foundation, design system and homepage.
2. Product catalogue and detail pages.
3. Basket and server-side validation.
4. Database, admin authentication and product/order management — tested on `stage-4-database-admin`.
5. Collection scheduling and capacity — completed on `stage-5-collection-scheduling`.
5.5. Pay on collection, order emails, expiry and admin payment controls — underway on `stage-5.5-pay-on-collection`.
6. Stripe Checkout and verified webhooks (future secure online payments).
7. FAQ/content management and grounded AI chatbot.
8. Legal placeholders, accessibility, tests and deployment readiness.

See [AGENTS.md](./AGENTS.md) for full project requirements.