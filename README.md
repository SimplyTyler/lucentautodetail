# Lucent Auto Detail

Full-stack Next.js membership and CRM platform for recurring auto detailing. It includes a public plan builder, account creation and login, a member garage and service-request portal, customer relationship management, Stripe subscriptions and invoicing, PostgreSQL persistence, and Render infrastructure configuration.

## Product Surfaces

- `/` mobile detailing services, contact information, and monthly care plans
- `/book` guest or signed-in scheduling, including service-specific links such as `/book?service=exterior_reset`
- `/membership` per-vehicle plan configurator with live monthly totals
- `/account` account creation and sign in
- `/portal` member vehicles, visits, plan status, and Stripe billing access
- `/admin` live operations dashboard with schedule, billing, and account alerts
- `/admin/customers` editable customer and billing profiles, lifecycle stages, tags, relationship activity, follow-ups, vehicles, invoices, and service history
- `/admin/appointments` create, assign, reschedule, progress, complete, and cancel appointments
- `/admin/invoices` create itemized Stripe invoices, save drafts, send or resend hosted payment pages, download PDFs, void open invoices, and delete drafts
- `/admin/memberships` change plans and care slots, assign vehicles, sync Stripe, cancel, or resume
- `/admin/vehicles` add, edit, search, and remove vehicles across customer accounts
- `/api/webhooks/stripe` subscription lifecycle synchronization
- `/api/health` Render health check

## Local Development

```bash
npm install
npm run dev
```

Without environment variables, the app runs in preview mode. Account actions open a demo portal and no data leaves the local app.

For persistent local data, copy `.env.example` to `.env.local`, create a PostgreSQL database, and run:

```bash
npm run db:migrate
npm run dev
```

## Booking Operations

Use the Render start command `npm run db:migrate && npm start` with `DATABASE_URL` and `SESSION_SECRET` set. Without a database the calendar is a labeled local preview and sends no requests. No extra Stripe configuration is needed for bookings.

Online scheduling offers the next 60 calendar days starting tomorrow, including weekends. Each day has three Phoenix arrival windows (8–11 AM, 11 AM–2 PM, 2–5 PM). A requested, confirmed, or in-progress visit holds one window across the public site, member portal, and admin schedule. Cancelling or moving it releases that window. This is a single-crew schedule, not automatic duration or travel-time planning.

Review **Admin > Appointments > Requested**, contact the customer to agree on price and timing, and confirm or reschedule. The scheduler does not charge a card or send automatic messages. Guest contact details and vehicle descriptions stay on the appointment; they do not create a login or link to an account by email. Signed-in bookings appear in the member portal.

Run `node --test scripts/test-bookings.mjs` with `TEST_DATABASE_URL` pointing at a disposable PostgreSQL test database. It checks repeat migration, conflicting reservations, rescheduling, and cancellation inside a rolled-back schema.

## Stripe Setup

Add these values to `.env.local` or the Render service environment:

```text
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
```

In the Stripe Dashboard:

1. Configure the customer portal for subscription cancellation, payment-method updates, invoices, and any quantity changes you want members to manage.
2. Configure your business identity, invoice branding, support contact, and customer email settings under Stripe Invoicing.
3. Add a webhook endpoint at `https://YOUR_DOMAIN/api/webhooks/stripe`.
4. Subscribe it to `checkout.session.completed`, `customer.subscription.created`, `customer.subscription.updated`, and `customer.subscription.deleted`.
5. Test subscriptions and invoice emails with Stripe sandbox keys before replacing them with live-mode keys.

Checkout uses recurring `price_data`, so the plan amounts in `lib/plans.js` are the source of truth. Each Stripe line-item quantity equals the number of vehicles on the membership.

The app uses Stripe-hosted Checkout, the customer portal, and hosted invoice pages, so a publishable key is not required. Invoice status is read directly from Stripe whenever the CRM loads; invoice webhook events are not required for the current implementation.

## Admin Access

Set `ADMIN_EMAILS` to a comma-separated allowlist:

```text
ADMIN_EMAILS=owner@lucentautodetail.com,manager@lucentautodetail.com
```

Accounts created with an allowlisted email receive admin access. Existing sessions should sign out and back in after the allowlist changes.

The admin console is backed by the same PostgreSQL records, Stripe customers, subscriptions, and invoices as the member portal. Customer billing identity changes are synchronized to Stripe when a customer is already linked. Without database credentials it opens in a read-safe preview with simulated mutations, which is useful for interface review but does not persist changes or send email.

## Render Deployment

`render.yaml` creates:

- a Next.js web service
- a Render PostgreSQL database
- an automatically generated session secret
- secure prompts for Stripe keys and the admin allowlist
- an idempotent database migration on startup

Create or sync the Blueprint here:

```text
https://dashboard.render.com/blueprint/new?repo=https://github.com/SimplyTyler/lucentautodetail
```

The free database plan is useful for evaluation. Move the database and web service to production-grade plans before accepting live customer subscriptions.

## Production Check

```bash
npm run build
npm start
```

The generated automotive imagery lives in `public/lucent-hero-v2.jpg` and `public/lucent-fleet-v2.jpg`.

## Photography

The project gallery in `components/project-gallery.jsx` pairs locally optimized photos and reel covers from [Lucent Auto Detail on Instagram](https://www.instagram.com/lucent.autodetail/) with their original post permalinks and bookable services. Photos under `public/work/` are a curated snapshot, not a live Instagram feed. To add a project, include an optimized image there and add the name, service, post, booking code, and accessible caption to the gallery.

The large Arizona sunset and cockpit banners are generated campaign artwork, separate from the customer project gallery. The Lucent wordmark is from the business card. Both typefaces are served locally with their licenses in `public/`.
