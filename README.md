# Scrummy Cookie Co.

A premium, modern storefront for a UK artisan cookie business, built incrementally in line with [AGENTS.md](./AGENTS.md).

## Current progress

**Stage 6 — Stripe Checkout, verified webhooks and transactional emails (implementation in progress).** Stages 4 and 5 have been tested by the owner and are retained as the base for this branch.

Stages 1–5 are retained. Stage 6 adds server-created Stripe Checkout sessions, database-priced GBP line items, signed webhook verification, idempotent payment event processing, payment-state tracking and a transactional email outbox using Resend. Payment is only recorded after Stripe confirms it server-to-server.

**Not yet production-ready:** configure Stripe and Resend credentials, test the complete webhook and email flow, verify business prices and collection arrangements, and complete legal/security review before accepting live payments. Use Stripe test-mode keys while testing.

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
| `npm test` | Run collection scheduling and payment logic tests |
| `npm run typecheck` | Generate Prisma Client and typecheck |
| `npm run db:generate` | Generate Prisma Client |
| `npm run db:push` | Apply schema to PostgreSQL |
| `npm run db:seed` | Seed demo products and initial admin |

## Stage 6 payment and email setup\n\n1. Add `STRIPE_SECRET_KEY` from your Stripe account (use a test key first).\n2. Register `https://YOUR-DOMAIN/api/stripe/webhook` as a Stripe webhook endpoint. Subscribe to `checkout.session.completed`, `checkout.session.expired`, `checkout.session.async_payment_succeeded`, and `payment_intent.payment_failed`. Copy its signing secret to `STRIPE_WEBHOOK_SECRET`.\n3. Create a Resend account, verify the sending domain, and set `RESEND_API_KEY`, `EMAIL_FROM`, and `BUSINESS_NOTIFICATION_EMAIL`.\n4. Set `NEXT_PUBLIC_SITE_URL` to the canonical site URL.\n5. Run `npm install` after pulling this stage to install the new Stripe SDK dependency, then run `npm run db:generate` and `npm run db:push` to apply the new payment and email tables/fields.\n6. In development, run `stripe listen --forward-to localhost:3000/api/stripe/webhook` and copy the CLI-provided `whsec_...` value into `STRIPE_WEBHOOK_SECRET`. Test with Stripe test cards (for example, `4242 4242 4242 4242`, any future expiry and any CVC) before switching to live credentials. Do not use live payments until the owner has approved all product prices, collection details, customer-facing policies and email content.\n\nA paid order is created as pending admin review. The customer success page is informational only: it does not mark an order paid. Only a correctly signed Stripe webhook can do that. Expired checkout sessions release their collection reservation. Transactional emails are queued in the database and sent through Resend; configure Resend before testing confirmation emails. If email delivery fails, inspect `EmailOutbox` and resend the Stripe event after correcting the provider configuration. Admin status changes are disabled for unpaid live orders. Cancelling a paid order does not automatically issue a Stripe refund; handle refunds separately in Stripe and record them according to the business process.\n\n## Stage 4 functionality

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
5. Collection scheduling and capacity — tested on `stage-5-collection-scheduling`.
6. Stripe Checkout, verified webhooks and transactional emails — underway on `stage-6-stripe-payments-emails`.
7. FAQ/content management and grounded AI chatbot.
8. Legal placeholders, accessibility, tests and deployment readiness.

See [AGENTS.md](./AGENTS.md) for full project requirements.