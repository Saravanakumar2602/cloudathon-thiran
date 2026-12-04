# THIRAN 2027 – CLOUDATHON

Official Phase 1 frontend portal for **THIRAN 2027 – CLOUDATHON**, organized by the **Department of IT & CSBS** at **Sri Eshwar College of Engineering**, Coimbatore, Tamil Nadu, India.

## Tech Stack

- **Framework:** Next.js (App Router, `src/app`)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **Icons:** Lucide React
- **Typography:** Google Fonts (`Space Grotesk`, `Plus Jakarta Sans`, `JetBrains Mono` via `next/font/google`)

## Getting Started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Run the development server:

   ```bash
   npm run dev
   ```

3. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available Scripts

- `npm run dev` — Start the Next.js development server
- `npm run build` — Create an optimized production build
- `npm run start` — Serve the production build locally
- `npm run lint` — Run ESLint (`next/core-web-vitals`, `next/typescript`)
- `npm run typecheck` — Run TypeScript type checking (`tsc --noEmit`)

## Project Structure

- `public/images/` — Replaceable logo assets (`sece-logo.svg`, `thiran-logo.svg`)
- `public/ppt/` & `public/resources/` — Official `.pptx` presentation template location
- `src/lib/resources.ts` — Server-side check for official PPT template availability ("Coming Soon" fallback when missing)
- `src/data/event.ts` — Event branding, PPT template configuration (`PPT_TEMPLATE_CONFIG`), navigation links, 12 official domains, highlights, evaluation stages, and 6 award categories
- `src/data/guidelines.ts` — Official Cloudathon 2027 guidelines content, rules, 100-mark evaluation rubric, and table of contents
- `src/lib/auth/admin-session.ts` — Edge-compatible HMAC-SHA256 signed `HttpOnly` admin session utilities with `jti` revocation support
- `src/lib/auth/admin-credentials.ts` — Node.js `scrypt` password hash verification with zero-lockout legacy migration fallback
- `src/lib/auth/csrf.ts` — Same-origin `Origin`/`Referer` validation for mutating admin endpoints
- `src/lib/auth/session-revocation.ts` — Session token `jti` revocation store (in-memory + optional Upstash Redis REST)
- `src/middleware.ts` — Server-side route protection for `/admin` and `/api/admin/*`
- `src/lib/request-ip.ts` — Proxy-aware trusted client IP extraction
- `src/lib/google/config.ts` — Server-only Google Sheets configuration and sheet column definitions
- `src/lib/google/sheets.ts` — Google Sheets v4 JWT client, header verification, duplicate checks, concurrency lock + post-append conflict rollback, Registration ID generation, and status updates
- `src/lib/rate-limit.ts` — Fixed-window rate limiter (in-memory + optional Upstash Redis REST)
- `src/app/api/registrations/route.ts` — `POST /api/registrations` endpoint
- `src/app/api/admin/` — Admin auth (`login`, `logout`) and protected registration management (`registrations`, `status`, `export`) API routes
- `src/components/admin/` — Admin login, KPI cards, registration table, and team detail modal
- `src/app/admin/` — Protected admin dashboard (`/admin`) and login (`/admin/login`) pages
- `src/types/registration.ts` — TypeScript interfaces for multi-step team registration and API responses
- `src/lib/schemas/registration.ts` — Zod validation schemas and team uniqueness checks
- `src/components/OfficialPptTemplateCard.tsx` — Reusable card with PowerPoint icon and direct `.pptx` download (or "Coming Soon" state)
- `src/components/Navbar.tsx` — Responsive navigation header with active route state and mobile drawer
- `src/components/Footer.tsx` — Institutional footer with branding and quick links
- `src/components/ScrollToTop.tsx` — Floating scroll-to-top button
- `src/components/register/` — Multi-step team registration form (`TeamRegistrationWizard`, `FormProgress`, `TeamInformationForm`, `TeamLeaderForm`, `TeamMembersForm`, `RegistrationReview`, `FormField`)
- `src/components/home/` — Modular Home page sections (`HeroSection`, `AboutSection`, `DomainsSection`, `HighlightsSection`, `EvaluationOverviewSection`, `AwardsSection`, `PptTemplateSection`, `CallToActionSection`)
- `src/components/guidelines/` — Guidelines sticky TOC, mobile accordions, and structured list components
- `src/app/page.tsx` — Home page (`/`)
- `src/app/guidelines/page.tsx` — Official Guidelines page (`/guidelines`)
- `src/app/register/page.tsx` — Multi-step Team Registration page (`/register`) connected to `POST /api/registrations`
- `src/app/submit/page.tsx` — Team-verified PPT Submission portal (`/submit`) with direct browser Google Drive OAuth2 resumable upload and `.pptx` binary validation
- `src/lib/storage/` — Storage provider abstraction (`provider.ts`) and Google Drive OAuth2 implementation (`google-drive.ts`)
- `src/lib/google/submissions.ts` — Google Sheets `Submissions` and `SubmissionHistory` tracking with rollback protection
- `src/lib/auth/submission-session.ts` — Signed `HttpOnly` cookie session for verified teams
- `src/lib/submissions/` — Configurable deadline/size rules (`config.ts`) and `.pptx` OOXML binary signature validator (`pptx-validator.ts`)

## Replacing Official Logos & PPT Template

- **Logos:** Replace `public/images/sece-logo.svg` and `public/images/thiran-logo.svg` with the official assets (or update `EVENT_BRANDING.logos` in `src/data/event.ts`).
- **Official PPT Template:** `PPT_TEMPLATE_CONFIG.publicPath` in `src/data/event.ts` (or `CLOUDATHON_PPT_TEMPLATE_PATH` env var) currently points to `/ppt/Cloudathon_2027_Presentation_Template.pptx` and downloads as `cloudathon-2027-ppt-template.pptx`. To switch to `public/resources/cloudathon-2027-ppt-template.pptx` or replace the file later, update `PPT_TEMPLATE_CONFIG.publicPath` without modifying UI components. If the configured file is missing from `public/`, the UI automatically renders a **Coming Soon** state.
