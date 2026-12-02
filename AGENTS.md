# Scrummy Cookie Co. — Codex Project Instructions

You are building a production-minded e-commerce website for **Scrummy Cookie Co.**, a UK artisan cookie business. This repository is currently being initialised, so create the application from scratch.

## Working approach

- First inspect the repository and this file. Then create a short implementation plan and build the project in small, testable stages.
- Use a current stable Next.js App Router setup with React, TypeScript and Tailwind CSS.
- Keep components reusable, accessible, responsive and strongly typed.
- Prefer simple, maintainable solutions over unnecessary complexity.
- Do not invent business facts, prices, product ingredients, allergen statements, delivery/collection promises or contact details. Use clearly labelled editable placeholders until the owner supplies confirmed information.
- Do not commit secrets. Provide an `.env.example` containing variable names only.
- Keep the README up to date with setup, development, testing, environment variables and deployment instructions.

## Brand and visual direction

Create a premium, modern artisan bakery identity for Scrummy Cookie Co. The visual style should feel warm, inviting and polished:
- Warm cream/off-white backgrounds.
- Rich chocolate-brown typography and accents.
- Restrained caramel/biscuit tones.
- Strong food photography placeholders that can be replaced with real product images.
- Generous whitespace, clear hierarchy, refined typography and subtle interactions.
- Mobile-first responsive layouts and accessible contrast.

Avoid a generic template appearance. Build a distinctive brand experience with a strong homepage hero, clear calls to action and attractive product presentation.

## Customer-facing experience

Build these areas:

1. **Homepage**
   - Brand header/navigation and footer.
   - Hero section introducing Scrummy Cookie Co. with a prominent shop CTA.
   - Featured cookies/products, brand story teaser and clear ordering/collection information.
   - Trust-building sections that only use verified business information or editable placeholders.

2. **Shop and product pages**
   - Product catalogue with attractive cards.
   - Individual product detail pages with images, description, price, availability and quantity selection.
   - Product data must come from the database once the database layer is implemented.
   - Product ingredients and allergen information must be owner-managed and displayed carefully; never infer or generate safety-critical allergen claims.

3. **Basket and checkout**
   - Add, remove and update quantities.
   - Validate stock/availability and calculate totals on the server; never trust client-submitted prices.
   - Support collection-date selection, subject to configurable availability and capacity.
   - Include a special-request/comments field.
   - Show a clear allergen notice and link to the business's confirmed allergen information.
   - Initially accept orders with payment due on collection by card or cash; clearly tell customers secure online payments are coming soon.
   - Record collection payment only through an authenticated admin action; do not mark an order fulfilled until payment is recorded.
   - Integrate Stripe Checkout in the later secure-payments stage using server-side session creation and verified webhooks. Do not mark orders paid based only on a browser redirect.
   - Provide customer confirmation and business notification emails through a transactional email outbox.

4. **Customer information**
   - Contact, FAQs, collection information, privacy policy, terms and cancellation/refund information.
   - Use clearly marked draft placeholders for business-specific/legal content that requires owner review.

## Admin dashboard

Create a protected admin area with role-appropriate authentication. It should support:
- Viewing, filtering and updating orders and order statuses.
- Creating, editing, publishing/unpublishing and archiving products.
- Managing product prices, descriptions, images, availability, ingredients and allergen information.
- Configuring collection dates, opening windows, order cut-offs and per-slot capacity.
- Managing FAQs and the chatbot knowledge base.
- Editing business settings and customer-facing content.
- Basic sales/order reporting.

Never expose admin routes or mutations without server-side authorisation. Validate all inputs server-side.

## AI customer-support chatbot

Add a customer-facing chatbot using the OpenAI API, but only after the core shop and ordering flow is stable.
- Ground answers in an admin-editable FAQ/business knowledge base.
- It may answer questions about products, ordering, collection and policies only when supported by approved business content.
- It must not invent prices, availability, ingredients, allergen details, delivery promises or policy terms.
- For unsupported or safety-sensitive questions, clearly say it cannot confirm and direct the customer to contact the business.
- Keep API keys server-side; apply input validation, sensible rate limits and safe error handling.
- Do not send payment details or unnecessary personal data to the model.

## Suggested technical architecture

- Next.js App Router, React, TypeScript and Tailwind CSS.
- PostgreSQL with Prisma ORM.
- Secure authentication suitable for an admin account.
- Stripe Checkout and webhook signature verification.
- OpenAI API for the optional chatbot.
- Transactional email provider behind a small service abstraction.
- Image storage through a configurable provider.
- Zod or equivalent schema validation for server inputs.

Choose compatible current stable package versions and document any important trade-offs. If external credentials are not available, implement safe interfaces and local/demo fallbacks without pretending integrations are live.

## UK-specific requirements

- GBP currency formatting.
- Dates displayed in DD/MM/YYYY format; store timestamps consistently and handle the business's configured UK timezone.
- Design for a UK customer audience.
- Include appropriate draft pages/sections for privacy, terms, refunds/cancellations, cookies and allergen information. Clearly flag content that requires business/legal review before launch.
- Do not assume the business offers delivery; make collection the initial configurable fulfilment method unless the owner confirms otherwise.

## Security and quality

- Validate all inputs on the server.
- Enforce authentication and authorisation for admin functions.
- Protect payment flows with Stripe webhook signature verification and idempotent order processing.
- Never store raw card details.
- Use environment variables for secrets and provide an `.env.example`.
- Add useful loading, empty, validation and error states.
- Include accessibility basics: semantic HTML, keyboard navigation, labels, focus states and appropriate image alt text.
- Add tests for important business logic, especially basket totals, order creation, collection capacity and payment webhook handling.
- Run linting, type checking and tests; fix failures before considering a stage complete.

## Delivery order

Build in this order, keeping the application runnable after each stage:

1. Project foundation, design system, responsive homepage and navigation.
2. Product catalogue and product detail pages using seeded demo data.
3. Basket and server-validated order creation.
4. Database schema, admin authentication and product/order management.
5. Collection scheduling and capacity controls.
6. Stripe Checkout, verified webhooks and transactional emails.
7. FAQ/content management and grounded AI chatbot.
8. Legal/content placeholders, accessibility, tests, documentation and deployment readiness.

At the end of each stage:
- Summarise what was implemented.
- List files and key decisions.
- Report commands/tests run and their results.
- Identify credentials or owner-supplied information still needed.
- Do not claim a feature is production-ready if it has not been configured and tested with real credentials.

## Owner decisions and placeholders

Do not block the initial design/build on missing business details. Use clearly labelled placeholders and create an owner setup checklist for:
- Logo and brand assets.
- Confirmed cookie names, descriptions, prices, ingredients and allergen statements.
- Product photography.
- Collection address, days, times, cut-offs and capacity.
- Contact email and business details.
- Refund/cancellation and privacy policy wording.
- Stripe, database, email, image-storage and OpenAI credentials.

Start with stage 1 and proceed incrementally.