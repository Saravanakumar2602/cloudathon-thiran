# Cloudathon Thiran — Next.js Test App

A clean **Next.js (App Router) + TypeScript + Tailwind CSS** starter test application structured for future expansion.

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
- `npm run build` — Build for production
- `npm run start` — Start the production server
- `npm run lint` — Run ESLint
- `npm run typecheck` — Run TypeScript type checking (`tsc --noEmit`)

## Project Structure

- `src/app/layout.tsx` — Root layout and navigation header
- `src/app/page.tsx` — Home page with interactive test workbench
- `src/app/status/page.tsx` — Dynamic server-rendered status route (`/status`)
- `src/app/api/health/route.ts` — Health check endpoint (`GET /api/health`)
- `src/components/TestWorkbench.tsx` — Client component for API & state testing
