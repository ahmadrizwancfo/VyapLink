# VyapLink ("One link. One shop.")

A mobile-first single-storefront web app for Indian Instagram and WhatsApp small businesses (home bakers, cloud kitchens, salons, makeup artists, boutiques, jewellers).

## Core Architecture & Documentation
1. **System Design Document & Technical Specification:**
   👉 **[docs/DESIGN_DOC.md](file:///s:/Vyaplink%20v2/docs/DESIGN_DOC.md)**
2. **Mobile-First Design System (Master Specification):**
   👉 **[design-system/vyaplink/MASTER.md](file:///s:/Vyaplink%20v2/design-system/vyaplink/MASTER.md)**
3. **Engineering Implementation Plan:**
   👉 **[docs/IMPLEMENTATION_PLAN.md](file:///s:/Vyaplink%20v2/docs/IMPLEMENTATION_PLAN.md)**
4. **Idempotent Supabase SQL Migration (Mumbai `ap-south-1`):**
   👉 **[supabase/migrations/001_initial_schema.sql](file:///s:/Vyaplink%20v2/supabase/migrations/001_initial_schema.sql)**

---

## Build Milestones — ✅ PRODUCTION LOCKED

### Milestone 1: Foundation & Public Storefront
- Next.js 15+ App Router, TypeScript, Tailwind CSS, Plus Jakarta Sans typography, safe-area utilities.
- Supabase clients (`client.ts`, `server.ts`, `edge.ts`) & `unstable_cache` tagged `store-${slug}` (`lib/cached-store.ts`).
- WhatsApp Dispatch Engine (`lib/whatsapp.ts`) with `91` phone normalization & 1,800-char URL guard.
- Landing Page (`app/page.tsx`) & Polymorphic Storefronts (`app/(storefront)/[slug]/page.tsx`) for Food (`/lavanilla`), Service (`/glowstudio`), and Retail (`/khushijain`).

### Milestone 2: WebView-Safe Auth & Owner Dashboard
- 6-digit Email OTP (`components/auth/OtpInput.tsx`) + Google OAuth + `InstagramEscapeBanner.tsx` + `middleware.ts`.
- 90-second Onboarding Wizard (`app/(dashboard)/onboarding/page.tsx`) & client-side Canvas compressor (`lib/image-compressor.ts`, `< 200 KB` WebP with iOS Safari JPEG fallback).
- Owner Dashboard (`app/(dashboard)/dashboard/*`): Overview KPIs, polymorphic Products CRUD, Print QR Card PNG export (`qrcode.react`), Settings, and UPI Pro Upgrade modal.

### Milestone 3: Super-Admin Concierge & Magic Claim (Production Hardened)
- **Strict Auth & RLS (`middleware.ts`):** All `/admin`, `/dashboard`, and `/onboarding` routes enforce authenticated sessions; `/admin` verifies `is_admin()` RPC against `admin_users`.
- **Concierge Admin (`app/(admin)/admin/page.tsx`, `actions.ts`, `AdminClient.tsx`):** Dense SaaS table (Views, Orders, Plan, Claim Status), 1-click plan override (`trial` / `free` / `pro`), Concierge pre-builder creating unclaimed stores + `nanoid` SHA-256 tokens, and 1-click WhatsApp/Instagram outreach DM generator.
- **Magic Claim (`app/(auth)/claim/[token]/page.tsx`, `actions.ts`, `ClaimClient.tsx`):** Safe preview via `get_claim_preview(raw_token)` RPC, `InstagramEscapeBanner` + 6-digit Email OTP verification (`OtpInput`), and atomic `claim_store(raw_token)` Postgres RPC transferring ownership to `auth.uid()` and starting the 14-day Pro trial.

---

## Running Locally

```bash
npm install
npm run dev
# Production check
npx tsc --noEmit
npm run build
npm run start
```
