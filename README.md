# Scrummy Cookie Co.

A premium, modern storefront for a UK artisan cookie business. The application is being built incrementally in line with [AGENTS.md](./AGENTS.md).

## Current progress

**Stage 1 — Project foundation, design system, responsive homepage and navigation.**

This stage establishes the Next.js App Router application, shared brand styling, responsive site header/footer and the first homepage experience. Product catalogue, basket, checkout, database and admin functionality are intentionally scheduled for later stages.

Business-specific information is represented by clearly marked draft content until it is confirmed by the owner. No real prices, ingredients, allergen statements, collection promises or contact details are invented.

## Requirements

- Node.js 20.9 or newer
- npm

## Getting started

1. Clone the repository.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Copy `.env.example` to `.env.local` if/when local environment variables are needed. Keep real credentials out of Git.
4. Start the development server:

   ```bash
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000).

## Available commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the local development server |
| `npm run build` | Create a production build |
| `npm run start` | Run the production build locally |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run the TypeScript compiler without emitting files |

## Environment variables

See [`.env.example`](./.env.example) for the variable names reserved for upcoming integrations. Stage 1 does not require credentials. Do not add real secrets to the repository.

## Design direction

- Warm cream and off-white surfaces.
- Deep chocolate typography and accents.
- Restrained caramel and biscuit tones.
- Editorial serif display typography paired with a clean sans-serif body face.
- Responsive, mobile-first layouts and accessible focus states.
- Food photography is represented by replaceable image placeholders until approved product photography is supplied.

## Owner setup checklist

The following information is needed before the relevant features can be finalised:

- [ ] Approved logo and brand assets.
- [ ] Confirmed cookie names, descriptions and prices.
- [ ] Owner-approved ingredient lists and allergen statements for each product.
- [ ] Product photography.
- [ ] Collection address, available days/times, order cut-offs and capacity.
- [ ] Business contact email and legal business details.
- [ ] Owner-reviewed privacy, terms, cancellation/refund and cookie-policy wording.
- [ ] Stripe account and API credentials.
- [ ] PostgreSQL database connection.
- [ ] Transactional email provider and credentials.
- [ ] Image-storage provider and credentials.
- [ ] OpenAI API credentials (for the later, grounded support assistant).

## Planned delivery stages

1. Project foundation, design system, responsive homepage and navigation.
2. Product catalogue and product detail pages using seeded demo data.
3. Basket and server-validated order creation.
4. Database schema, admin authentication and product/order management.
5. Collection scheduling and capacity controls.
6. Stripe Checkout, verified webhooks and transactional emails.
7. FAQ/content management and a grounded AI customer-support chatbot.
8. Legal/content placeholders, accessibility review, tests, documentation and deployment readiness.

See [AGENTS.md](./AGENTS.md) for the full engineering and product requirements.
