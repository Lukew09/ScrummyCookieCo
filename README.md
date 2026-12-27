# Scrummy Cookie Co.

A premium, modern storefront for a UK artisan cookie business, built incrementally in line with [AGENTS.md](./AGENTS.md).

## Current progress

**Stage 7.6 — fixes and additional functionality.** This branch adds device photo uploads, improved storefront contrast and a configurable large-order notice, while retaining Stage 7.5 functionality. This branch is based on the owner-tested Stage 7 branch and retains the pay-on-collection, collection scheduling, order management and Resend email functionality.

### Cookie bundle deals

- Admins can create, edit, activate/deactivate and delete quantity-based deal tiers at `/admin/deals`.
- Each tier supports percentage off, a fixed cash amount off each bundle, or rounding each bundle price down to a chosen increment (for example, the nearest £1 or £10).
- Eligible cookie quantities combine across different flavours; individual products can be excluded from all multi-buy offers.
- The largest qualifying bundle is applied first, then smaller qualifying bundles to remaining eligible cookies.
- When a bundle contains different prices, higher-priced eligible cookies are allocated to the higher-value deal first.
- Basket and checkout previews show the subtotal, deal savings and estimated total. The order API independently recalculates all prices and discounts from current database values.
- Applied savings are stored with the order and included in admin order details and customer/business emails.

### Stage 7 support features

- Admin-managed FAQs and named website content entries, with draft/published states.
- A public FAQs page showing published information only.
- A public FAQs page showing published information only.

The AI support chatbot has been removed to avoid third-party AI usage costs. Customers can continue to use the FAQs page and contact the business for further help.

## Requirements and setup

- Node.js 20.9+, npm and PostgreSQL.
- Run `npm install`, copy `.env.example` to `.env`, set database/admin/auth values, then run `npm run db:generate` and `npm run db:push`.
- Configure the Resend environment variables as described in `.env.example`.
- Run `npm run dev`.

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start development server |
| `npm run build` | Generate Prisma Client and build |
| `npm run lint` | Run ESLint |
| `npm test` | Run automated tests |
| `npm run typecheck` | Generate Prisma Client and typecheck |
| `npm run db:generate` | Generate Prisma Client |
| `npm run db:push` | Apply schema to PostgreSQL |
| `npm run db:seed` | Seed demo products and initial admin |

## Brand system

- Primary navy: `#20245C`; blush pink: `#F8E9E7`; vanilla cream: `#FFF9F2`.
- Dusty pink: `#D98F96`; biscuit: `#C58B55`; chocolate brown: `#6B4936`.
- Fredoka headings, Poppins body copy and Caveat handwritten accents.
- “Freshly Baked, Always Scrummy.”

## Stage 7.6 additions\n\n- Admin product forms accept JPEG, PNG and WebP images from the device photo library or camera (maximum 4 MB). Image data is stored in PostgreSQL with the product rather than requiring a separate image-hosting account.\n- Admins configure the large-order threshold at `/admin/order-settings`; the default is 24 cookies. Customers see an accessible notice when their basket reaches the threshold.\n- Footer Instagram link, homepage copy refinement and improved button contrast.\n- After pulling this branch, run `npm run db:generate` and `npm run db:push` to add the `Product.imageDataUrl` field.\n\n## Pay on collection

Customers choose cash or card payment on collection. Orders start unpaid, and admins record payment received before fulfilment. Customer and business notifications are sent through the Resend email outbox. Until a sending domain is verified, Resend account restrictions may limit recipients.

## FAQs and business information

- Manage published and draft FAQ/content at `/admin/content`; public FAQs are at `/faq`.
- The AI support chatbot is not included, so the website makes no OpenAI API requests. Customers can use the FAQs page or contact the business for further help.

## Testing

Automated deal tests cover cross-flavour quantity aggregation, excluded products, percentage discounts, fixed discounts, round-down increments, repeated largest tiers and no-deal quantities. Run `npm test`, `npm run db:generate`, `npm run db:push`, `npm run typecheck`, `npm run lint` and `npm run build`. Owner testing should cover admin deal setup, basket totals, checkout and confirmation emails against the configured database.
