# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a TanStack Start application - a full-stack React framework built on TanStack Router. The project integrates Clerk for authentication, Convex for backend/database, and uses Tailwind CSS for styling.

## Development Commands

```bash
# Install dependencies
pnpm install

# Development server (runs on port 3000)
pnpm dev

# Production build
pnpm build

# Preview production build
pnpm serve

# Testing
pnpm test

# Linting & Formatting (uses Biome)
pnpm lint
pnpm format
pnpm check  # runs both lint and format checks

# Add Shadcn components
pnpx shadcn@latest add <component-name>
```

## Architecture

### Tech Stack
- **Framework**: TanStack Start (React-based SSR framework)
- **Routing**: TanStack Router (file-based routing)
- **Authentication**: Clerk (`@clerk/clerk-react`)
- **Backend/Database**: Convex with React Query integration
- **Styling**: Tailwind CSS v4 with Shadcn UI components
- **Build Tool**: Vite with Nitro for SSR
- **Linting/Formatting**: Biome (configured with tabs, double quotes)
- **Testing**: Vitest with Testing Library
- **Type Safety**: TypeScript in strict mode
- **Environment Variables**: T3 Env for type-safe env vars

### File Structure

- `src/routes/` - File-based routing structure (TanStack Router auto-generates route tree)
- `src/routes/__root.tsx` - Root layout with providers (Clerk, Convex, Header, Devtools)
- `src/router.tsx` - Router configuration
- `src/integrations/` - Third-party service integrations (Clerk, Convex)
- `src/components/` - Reusable React components
- `src/lib/` - Utility functions
- `src/env.ts` - T3 Env configuration for type-safe environment variables
- `convex/` - Convex backend functions and schema definitions
- `convex/schema.ts` - Database schema (uses Convex validators)

### Routing

TanStack Router uses file-based routing. Routes are defined as files in `src/routes/`:
- Route tree is auto-generated in `src/routeTree.gen.ts` (do not edit manually)
- Root layout in `src/routes/__root.tsx` wraps all routes with providers
- Use `<Link>` from `@tanstack/react-router` for navigation
- Routes support loaders for SSR data fetching

### State Management & Data Fetching

The app uses multiple data fetching approaches:
- **TanStack Router Loaders**: For SSR data fetching at route level
- **Convex with React Query**: For real-time backend data (`@convex-dev/react-query`)
- Query client configured in ConvexProvider using `ConvexQueryClient`

### Provider Hierarchy

Providers are nested in `__root.tsx` in this order:
1. ClerkProvider (authentication)
2. ConvexProvider (backend/database)
3. Application content + TanStack Devtools

### Path Aliases

TypeScript path aliases are configured:
- `@/*` maps to `./src/*`
- Enabled via `vite-tsconfig-paths` plugin in Vite config

## Environment Variables

Required environment variables (add to `.env.local`):

```bash
# Clerk Authentication
VITE_CLERK_PUBLISHABLE_KEY=pk_...

# Convex Backend
VITE_CONVEX_URL=https://...
CONVEX_DEPLOYMENT=...
```

To add new environment variables:
1. Define them in `src/env.ts` using T3 Env
2. Client-side vars must be prefixed with `VITE_`
3. Import from `@/env` to use: `import { env } from "@/env"`

## Convex Backend

### Schema Design

Convex schemas use validators from `convex/values`. Key points:
- System fields `_id` and `_creationTime` are auto-generated
- Use `v.id("tableName")` for foreign keys
- Use `v.optional()` for optional fields
- Define indexes with `.index(name, [fields])`
- Refer to `.cursorrules` for detailed schema patterns and examples

### Running Convex

```bash
# Initialize Convex (sets env vars automatically)
npx convex init

# Start Convex dev server (run alongside `pnpm dev`)
npx convex dev
```

## Styling

- **Tailwind CSS v4**: Configured via `@tailwindcss/vite` plugin
- **Shadcn UI**: Use `pnpx shadcn@latest add <component>` to add components
- **Utility function**: `cn()` helper in `src/lib/utils.ts` for conditional classes

## Code Style

Biome enforces:
- Tab indentation
- Double quotes for strings
- Import organization on save
- Ignores: `src/routeTree.gen.ts`, `src/styles.css`

## UI/UX Guidelines

This project follows strict accessibility and UX standards from AGENTS.md. Key rules:

### Interactions

**Keyboard & Accessibility:**
- MUST: Full keyboard support per [WAI-ARIA APG](https://www.w3.org/WAI/ARIA/apg/patterns/)
- MUST: Visible focus rings (`:focus-visible`) and proper focus management
- MUST: Hit targets ≥24px (mobile ≥44px); expand invisible hit areas if needed
- MUST: Use native semantics (`button`, `a`, `label`) before ARIA
- MUST: Icon-only buttons have descriptive `aria-label`

**Forms & Inputs:**
- MUST: Mobile `<input>` font-size ≥16px to prevent zoom on focus
- MUST: Hydration-safe inputs (no lost focus/value)
- NEVER: Block paste in inputs
- MUST: Loading buttons show spinner and keep original label
- MUST: Enter submits text input; in `<textarea>`, ⌘/Ctrl+Enter submits
- MUST: Inline errors next to fields; on submit, focus first error
- MUST: `autocomplete` + meaningful `name`; correct `type` and `inputmode`
- MUST: Warn on unsaved changes before navigation
- MUST: Trim values to handle trailing spaces

**State & Navigation:**
- MUST: URL reflects state (filters/tabs/pagination); consider [nuqs](https://nuqs.dev)
- MUST: Back/Forward restores scroll
- MUST: Links are `<Link>` components (support Cmd/Ctrl/middle-click)
- SHOULD: Optimistic UI; reconcile on response; rollback on error
- MUST: Confirm destructive actions or provide Undo

**Feedback:**
- MUST: Use polite `aria-live` for toasts/validation
- SHOULD: Ellipsis (`…`) for options opening follow-ups and loading states

### Animation

- MUST: Honor `prefers-reduced-motion`
- SHOULD: Prefer CSS > Web Animations API > JS libraries
- MUST: Animate compositor-friendly props (`transform`, `opacity`) only
- MUST: Animations are interruptible and input-driven

### Layout & Content

- MUST: Deliberate alignment to grid/baseline/edges
- MUST: Verify mobile, laptop, ultra-wide (simulate at 50% zoom)
- MUST: Respect safe areas (`env(safe-area-inset-*)`)
- MUST: Skeletons mirror final content to avoid layout shift
- MUST: `<title>` matches current context
- MUST: Design empty/error/loading states
- MUST: Tabular numbers for comparisons (`font-variant-numeric: tabular-nums`)
- MUST: Redundant status cues (not color-only)
- MUST: Use ellipsis character `…` (not `...`)
- MUST: Resilient to user-generated content (short/long text)
- MUST: Locale-aware dates/times/numbers/currency
- MUST: Non-breaking spaces for terms: `10&nbsp;MB`, `⌘&nbsp;+&nbsp;K`

### Performance

- MUST: Track and minimize re-renders (React DevTools)
- MUST: Profile with CPU/network throttling
- MUST: Mutations (`POST/PATCH/DELETE`) target <500ms
- SHOULD: Prefer uncontrolled inputs when possible
- MUST: Virtualize large lists (eg, `virtua`)
- MUST: Preload above-the-fold images; lazy-load the rest
- MUST: Prevent CLS from images (explicit dimensions)

### Design

- MUST: Meet contrast—prefer [APCA](https://apcacontrast.com/) over WCAG 2
- MUST: Increase contrast on `:hover/:active/:focus`
- SHOULD: Nested radii: child ≤ parent
- MUST: Accessible charts (color-blind-friendly palettes)

**See AGENTS.md for complete guidelines.**

## Demo Files

Files/routes prefixed with `demo` are example code and can be safely deleted.
