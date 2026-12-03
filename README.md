# Scrummy Cookie Co.

A premium, modern storefront for a UK artisan cookie business, built incrementally in line with [AGENTS.md](./AGENTS.md).

## Current progress

**Stage 7 — FAQ, content management and grounded customer-support chatbot.** This branch is based on the owner-tested Stage 7 branch and retains the pay-on-collection, collection scheduling, order management and Resend email functionality.

### Cookie bundle deals

- Admins can create, edit, activate/deactivate and delete quantity-based deal tiers at `/admin/deals`.
- Example configuration: 4 eligible cookies = 5% off; 6 eligible cookies = 10% off.
- Eligible cookie quantities combine across different flavours.
- Individual products can be excluded from all multi-buy offers in the product editor.
- The largest qualifying bundle is applied first, then smaller qualifying bundles to the remaining eligible cookies. For example, 10 eligible cookies with the sample tiers receive 10% off 6 cookies and 5% off the remaining 4.
- When a bundle contains different prices, the higher-priced eligible cookies are allocated to the higher discount tier first, to maximise the customer's saving.
- Basket and checkout previews show the subtotal, deal savings and estimated total. The order API independently recalculates all prices and discounts from current database values; browser-submitted totals are never trusted.
- The applied savings are stored with the order and included in admin order details and customer/business emails.
- Products excluded from deals do not count towards thresholds and do not receive discounts.

### Stage 7 support features

- Admin-managed FAQs with draft/published states and display ordering.
- Admin-managed named website content entries, also draft/published.
- A public FAQs page showing published information only.
- A customer-facing support chat available throughout the public site.
- OpenAI responses grounded only in published FAQ and content records.
- Explicit fallback behaviour when the assistant is not configured or the approved knowledge base cannot answer.
- Extra caution for allergen, dietary, intolerance and food-safety questions.

**Not yet production-ready:** complete owner-led testing, review legal/customer-facing content, and add production-grade shared rate limiting, abuse monitoring and privacy/retention review for the chatbot.

## Requirements and setup

- Node.js 20.9+, npm and PostgreSQL.
- Run `npm install`, copy `.env.example` to `.env`, set the database/admin/auth values, then run `npm run db:generate` and `npm run db:push`.
- Configure Resend and OpenAI environment variables as described in `.env.example`.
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

## Pay on collection

Orders are stored in PostgreSQL. Customers choose cash or card payment on collection; no card details are collected. Orders start unpaid, and admins record payment received before fulfilment. Customer and business notifications are sent through the Resend email outbox. Until a sending domain is verified, Resend account restrictions may limit recipients.

## FAQ and AI support

- Manage published and draft FAQ/content at `/admin/content`; public FAQs are at `/faq`.
- Add `OPENAI_API_KEY` to enable the server-side support assistant.
- Only published FAQ/content records are included in chatbot knowledge. The assistant is instructed not to invent unsupported business details or provide allergen assurances.

## Testing

Automated deal calculation tests cover cross-flavour quantity aggregation, excluded products, repeated largest tiers and no-deal quantities. Run `npm test`, then `npm run db:generate`, `npm run db:push`, `npm run typecheck`, `npm run lint` and `npm run build`. The owner should also test real admin setup, basket totals, checkout and confirmation emails against the configured database.
