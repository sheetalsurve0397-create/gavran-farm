# GavRan Farm — Live Deployment Setup Guide

This guide covers the final manual setup steps needed to turn on live Razorpay payment verification, automatic webhooks, and cloud PRO subscription storage in production.

> Do **not** commit real secret keys to git. Add them only in your hosting / Lovable Secrets dashboard.

---

## 1. Environment Variables (Production)

Add these variables in your hosting environment (and keep client-only keys prefixed with `VITE_`):

### Server-side secrets (never expose to browser)
| Variable | Purpose |
| --- | --- |
| `SUPABASE_URL` | Your Supabase project URL |
| `SUPABASE_PUBLISHABLE_KEY` | Supabase anon/publishable key (used to verify user JWTs) |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key (used by server to read/write `pro_subscriptions`) |
| `RAZORPAY_KEY_ID` | Live Razorpay Key ID (`rzp_live_...`) |
| `RAZORPAY_KEY_SECRET` | Live Razorpay Key Secret |
| `RAZORPAY_WEBHOOK_SECRET` | Secret string you create in Razorpay Webhook settings |

### Client-side variables
| Variable | Purpose |
| --- | --- |
| `VITE_SUPABASE_URL` | Same Supabase project URL |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Same Supabase publishable/anon key |
| `VITE_SUPABASE_PROJECT_ID` | Your Supabase project ref ID |

---

## 2. Supabase SQL Setup (`public.pro_subscriptions`)

Open **Supabase Dashboard → SQL Editor → New Query** and run this SQL once:

```sql
-- 1) PRO subscriptions table (with mobile_number, single-device lock & daily switch limit)
create table if not exists public.pro_subscriptions (
  payment_id text primary key,
  user_id uuid references auth.users(id) on delete set null,
  email text,
  mobile_number text,
  device_id text,
  device_switch_date text,
  device_switch_count integer not null default 0,
  plan_type text not null check (plan_type in ('monthly', 'annual', 'ebook')),
  amount_paise integer not null check (amount_paise > 0),
  unlocked_at timestamptz not null,
  expires_at timestamptz not null,
  source text not null default 'razorpay_api' check (source in ('razorpay_webhook', 'razorpay_api')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Safe upgrade if public.pro_subscriptions already exists:
alter table public.pro_subscriptions
  add column if not exists mobile_number text,
  add column if not exists device_id text,
  add column if not exists device_switch_date text,
  add column if not exists device_switch_count integer not null default 0;

alter table public.pro_subscriptions
  drop constraint if exists pro_subscriptions_plan_type_check;

alter table public.pro_subscriptions
  add constraint pro_subscriptions_plan_type_check
  check (plan_type in ('monthly', 'annual', 'ebook'));

create index if not exists idx_pro_subscriptions_user_id
  on public.pro_subscriptions (user_id, expires_at desc);

create index if not exists idx_pro_subscriptions_email
  on public.pro_subscriptions (email, expires_at desc);

create index if not exists idx_pro_subscriptions_mobile
  on public.pro_subscriptions (mobile_number, expires_at desc);

-- Lock down direct client access: only the server (service_role) reads/writes this table.
alter table public.pro_subscriptions enable row level security;
revoke all on table public.pro_subscriptions from anon, authenticated;

-- 2) Automatic mobile-number cloud backup table
create table if not exists public.customer_backups (
  mobile_number text primary key,
  device_id text not null,
  payload jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.customer_backups enable row level security;
revoke all on table public.customer_backups from anon, authenticated;
```

> Why locked down? The app's server verifies every payment with Razorpay (`RAZORPAY_KEY_SECRET`) or HMAC-SHA256 webhook signature (`RAZORPAY_WEBHOOK_SECRET`), enforces the single-device lock and 2/day switch limit, and authorizes every backup read/write via `service_role`. Users can never forge a PRO row or read another farmer's backup from the browser.

---

## 3. Razorpay Webhook Setup

1. Go to **Razorpay Dashboard → Account & Settings → Webhooks → Add New Webhook**.
2. Set **Webhook URL**:
   ```text
   https://<your-live-domain>/api/webhooks/razorpay
   ```
3. Set a strong **Secret** and save the exact same value as `RAZORPAY_WEBHOOK_SECRET` in your hosting env vars.
4. Enable these events:
   - `payment.captured`
   - `payment_link.paid`
5. Save the webhook.

### Live Payment Links (already wired in `src/lib/plans.ts`)
- **ई-बुक (₹99):** `https://rzp.io/rzp/MX0J38J`
- **मासिक PRO (₹99 / 30 days):** `https://rzp.io/rzp/zVJKFZk`
- **वार्षिक PRO (₹799 / 365 days + free e-book):** `https://rzp.io/rzp/BAm70719`
- **Free E-book unlock link (shown only to active ₹799 annual PRO):** `https://ebook.gavranfarm.in/?unlock=pro799`

> Tip: In Razorpay Payment Link settings, redirect customers back to your app after payment (e.g. `https://<your-live-domain>/plans`) so they can verify their `pay_...` Payment ID immediately if the webhook is delayed.

---

## 4. Vercel Build Settings & Health Check

This project uses `vercel.json` + `vite.config.ts` (`nitro.preset: process.env.VERCEL ? "vercel" : "node-server"`), so Vercel builds Nitro Build Output API v3 into `.vercel/output` (frontend + SSR + `/api/health` + `/api/webhooks/razorpay`).

In **Vercel → Project → Settings → Build & Deployment**, keep these settings:
- **Framework Preset:** `Other` (handled automatically by `vercel.json` `"framework": null`)
- **Build Command:** `npm run build`
- **Install Command:** `npm install`
- **Output Directory:** **Leave empty / default** (turn OFF any override like `dist` or `dist/client` so Vercel serves `.vercel/output` automatically)
- **Root Directory:** `./` (blank)
- **Node.js Version:** `22.x`

For non-Vercel Node hosting:
- **Build command:** `npm run build`
- **Start command:** `node .output/server/index.mjs`

**Verify deployment readiness:** Open `GET https://<your-live-domain>/api/health`

Expected response when all live services are configured (no secret values are ever exposed):

```json
{
  "ok": true,
  "razorpayVerify": true,
  "razorpayWebhook": true,
  "supabaseAdmin": true
}
```

If any field is `false`, double-check the matching environment variable and redeploy.

---

## 5. End-to-End Test Checklist Before Announcing Live

1. Open `https://<your-live-domain>/api/health` → confirm all three flags are `true`.
2. Sign in on `/auth` with a test farmer account.
3. Make a test payment (or check an existing captured `pay_...` ID) matching ₹99 or ₹799.
4. Verify the Payment ID on `/plans` → confirm PRO activates and shows **पडताळलेले** badge.
5. Refresh the page and sign in on a second device/browser → confirm PRO status restores automatically from `public.pro_subscriptions`.
6. Try verifying that same `pay_...` ID from a **different** account → confirm it is rejected (`already_claimed`).
7. Confirm active ₹799 annual PRO users see the free e-book button; ₹99 monthly PRO users do not.
