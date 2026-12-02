# Scrummy Cookie Co.

A premium, modern storefront for a UK artisan cookie business. The application is being built incrementally in line with [AGENTS.md](./AGENTS.md).

## Current progress

**Stage 2 — Product catalogue and product detail pages using seeded demo data.**

The application includes the Stage 1 Next.js foundation, responsive branded homepage and navigation, plus a demo cookie catalogue at `/shop` and individual product pages at `/shop/[slug]`. The catalogue has category filters and the product pages include a quantity-selection preview.

Product information is deliberately placeholder content. No real prices, ingredients, allergen statements, stock claims, collection promises or contact details are invented. The basket and purchasing flow are not implemented yet and are planned for Stage 3.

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

See [`.env.example`](./.env.example) for the variable names reserved for upcoming integrations. Stage 2 does not require credentials. Do not add real secrets to the repository.

## Demo product data

The initial product data is stored in [`lib/products.ts`](./lib/products.ts). It is a small seeded catalogue used to build and test the customer-facing experience. Replace the demo records with owner-approved product information before launch. Product data will move to the database when the database layer is introduced in a later stage.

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
2. Product catalogue and product detail pages using seeded demo data. **In progress / implemented on the stage-2 branch; awaiting local verification.**
3. Basket and server-validated order creation.
4. Database schema, admin authentication and product/order management.
5. Collection scheduling and capacity controls.
6. Stripe Checkout, verified webhooks and transactional emails.
7. FAQ/content management and a grounded AI customer-support chatbot.
8. Legal/content placeholders, accessibility review, tests, documentation and deployment readiness.

See [AGENTS.md](./AGENTS.md) for the full engineering and product requirements.
