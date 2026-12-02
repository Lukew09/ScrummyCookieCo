# Scrummy Cookie Co.

A premium, modern storefront for a UK artisan cookie business. The application is being built incrementally in line with [AGENTS.md](./AGENTS.md).

## Current progress

**Stage 3 — Demo basket and server-side order validation.**

The Stage 1 foundation and Stage 2 product catalogue are in place. Stage 3 adds a browser-persisted demo basket, add/remove/update quantity controls, basket summary, checkout preview and a server endpoint that validates product identifiers, quantities and customer input against the server-side catalogue.

**Important:** this is not live commerce. Product prices are still unconfirmed, no payable total can be calculated, and the order endpoint validates a demo request without saving or accepting a real order. There is no payment processing, collection scheduling, customer email or database persistence. Stage 4 introduces the database and later stages add fulfilment and payment integrations. Do not accept customer payments or treat demo checkout submissions as orders.

## Requirements

- Node.js 20.9 or newer
- npm

## Getting started

1. Clone the repository.
2. Install dependencies with `npm install`.
3. Copy `.env.example` to `.env.local` when integrations require environment variables. Never commit secrets.
4. Run `npm run dev` and open [http://localhost:3000](http://localhost:3000).

## Available commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the local development server |
| `npm run build` | Create a production build |
| `npm run start` | Run the production build locally |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run TypeScript without emitting files |

## Basket and order-validation behaviour

- Basket contents are stored in the visitor's browser local storage for this demo.
- Each product quantity is limited to 1–20; basket item count and product slugs are checked again by the server.
- The API obtains product names from the server catalogue and never trusts client-supplied prices.
- Since no approved prices exist, totals remain unpriced.
- The checkout preview validates customer name, email, optional comments and basket contents. It does not persist, send, or accept an order.

## Owner setup checklist

- [ ] Approved logo and brand assets.
- [ ] Confirmed cookie names, descriptions and prices.
- [ ] Owner-approved ingredient lists and allergen statements for each product.
- [ ] Product photography.
- [ ] Collection address, available days/times, order cut-offs and capacity.
- [ ] Business contact email and legal business details.
- [ ] Owner-reviewed privacy, terms, cancellation/refund and cookie-policy wording.
- [ ] PostgreSQL database connection.
- [ ] Stripe account and API credentials.
- [ ] Transactional email provider and credentials.
- [ ] Image-storage provider and credentials.
- [ ] OpenAI API credentials for the later support assistant.

## Planned delivery stages

1. Project foundation, design system, responsive homepage and navigation.
2. Product catalogue and product detail pages using seeded demo data.
3. Basket and server-validated order creation. **Demo basket and server validation implemented; persistent order creation awaits Stage 4 database work and owner-supplied prices.**
4. Database schema, admin authentication and product/order management.
5. Collection scheduling and capacity controls.
6. Stripe Checkout, verified webhooks and transactional emails.
7. FAQ/content management and grounded AI chatbot.
8. Legal/content placeholders, accessibility, tests, documentation and deployment readiness.

See [AGENTS.md](./AGENTS.md) for the full engineering and product requirements.
