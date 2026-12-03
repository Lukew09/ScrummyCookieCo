# Scrummy Cookie Co.

A premium, modern storefront for a UK artisan cookie business, built incrementally in line with [AGENTS.md](./AGENTS.md).

## Current progress

**Stage 7 — FAQ, content management and grounded customer-support chatbot.** This branch is based directly on the owner-tested `stage-5.5-pay-on-collection` branch. All existing pay-on-collection, collection scheduling, order management and Resend transactional email functionality is retained.

Stage 7 adds:
- Admin-managed FAQs with draft/published states and display ordering.
- Admin-managed named website content entries, also draft/published.
- A public FAQs page showing published information only.
- A customer-facing support chat available throughout the public site.
- OpenAI responses grounded only in published FAQ and content records.
- Explicit fallback behaviour when the assistant is not configured or the approved knowledge base cannot answer.
- Extra caution for allergen, dietary, intolerance and food-safety questions: the assistant must not provide assurances and directs customers to confirm details with the business.

**Not yet production-ready:** configure the OpenAI API key, add and review accurate FAQ/business information, complete database migration and owner-led functional/security tests. Review all legal and customer-facing content before launch. The Resend sender-domain limitation remains separate from this stage: until a sending domain is verified, Resend may only deliver to the account's permitted test recipient(s), according to its account configuration.

## Requirements

- Node.js 20.9+
- npm
- PostgreSQL

## Setup

1. Run `npm install`.
2. Copy `.env.example` to `.env` in the repository root.
3. Set `DATABASE_URL`, `ADMIN_EMAIL`, `ADMIN_INITIAL_PASSWORD` and a random `AUTH_SECRET` (at least 32 characters).
4. Run `npm run db:generate`, then `npm run db:push`.
5. Run `npm run db:seed` only when creating/updating the initial owner account; do not run casually against production.
6. Add `OPENAI_API_KEY` to enable the assistant. `OPENAI_CHAT_MODEL` is optional and defaults to `gpt-4o-mini`.
7. Run `npm run dev`.

Without an OpenAI key the chat remains visible but explains that it is not configured. Without published FAQ/content entries, it will not attempt to answer from guesses.

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start development server |
| `npm run build` | Generate Prisma Client and build |
| `npm run start` | Run production build |
| `npm run lint` | Run ESLint |
| `npm test` | Run collection and order-policy tests |
| `npm run typecheck` | Generate Prisma Client and typecheck |
| `npm run db:generate` | Generate Prisma Client |
| `npm run db:push` | Apply schema to PostgreSQL |
| `npm run db:seed` | Seed demo products and initial admin |

## Scrummy Cookie Co. brand system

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

## Stage 5.5 — Pay on collection

- Customer orders are saved to PostgreSQL; customers choose cash or card payment on collection.
- Customers are told secure online payments are coming soon. No card details are collected or stored.
- Order totals are calculated server-side from current database prices.
- Orders start unpaid. Admins record payment received; an order cannot be fulfilled until paid.
- Cancelling or expiring an unpaid order releases collection capacity.
- Customer confirmation and business notification messages are stored in an email outbox and sent using Resend. Configure `EMAIL_PROVIDER_API_KEY`, `EMAIL_FROM` and `BUSINESS_NOTIFICATION_EMAIL`.
- A verified sender domain is not required to develop or test the website, but Resend account restrictions can limit recipients until the domain is verified.

## Stage 7 — FAQ, content and AI support

- Visit `/admin/content` while signed in to create and manage FAQs and named content entries.
- Publish only information that has been checked and approved by the business. Draft entries are excluded from the public FAQ and chatbot.
- Public customers can visit `/faq` and open the support chat from the floating “Need a hand?” control.
- The server loads only published FAQ/content records and includes them as the assistant's knowledge source. API keys stay server-side.
- The assistant is instructed to decline unsupported questions rather than infer business details. Allergen and food-safety questions are referred to the business for confirmation.
- Chat input and conversation size are validated; OpenAI requests have a timeout and errors are handled without exposing provider details to customers.
- This is a first implementation. Before public launch, add a production-grade shared rate limiter (for example Redis/Upstash), abuse monitoring, retention/privacy review and adversarial testing of the chatbot.

## Planned stages

1. Project foundation, design system and homepage.
2. Product catalogue and detail pages.
3. Basket and server-side validation.
4. Database, admin authentication and product/order management.
5. Collection scheduling and capacity.
5.5. Pay on collection, order emails, expiry and admin payment controls — owner-tested.
6. Stripe Checkout and verified webhooks (future secure online payments).
7. FAQ/content management and grounded AI chatbot — in progress on this branch.
8. Legal placeholders, accessibility, tests and deployment readiness.

See [AGENTS.md](./AGENTS.md) for full project requirements.
