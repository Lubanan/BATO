# Project Guidelines

## Skill Loading

- For any prompt that asks to create, redesign, or significantly style a user interface, load and apply the skill named `premium-frontend-ui` before generating code.
- Treat UI-related prompts as including pages, components, layouts, interaction patterns, animations, and visual styling.

## Code Style

- Use TypeScript React function components with hooks, and keep implementation aligned with surrounding file style.
- Use the `@` alias for `src` imports when it improves clarity; preserve existing relative-import patterns where already established.
- Keep styling consistent with current patterns: Tailwind utility classes plus targeted inline styles for brand colors and interaction states.
- Reuse shared components in `src/app/components` and `src/app/components/ui` before introducing new primitives.

## Architecture

- App entry flow: `src/main.tsx` -> `src/app/App.tsx` -> router in `src/app/routes.tsx`.
- Global state boundaries: authentication in `src/app/contexts/AuthContext.tsx`; assessment history/state in `src/app/contexts/AssessmentContext.tsx`.
- Route structure: public landing at `/`, protected routes under `/dashboard`, `/chatbot`, and `/results/:timestamp` via `ProtectedRoute`.
- Domain logic boundary: CKD scoring logic belongs in `src/app/utils/scoring.ts`.

## Build and Test

- Install dependencies: `npm install`
- Start development server: `npm run dev`
- Build production bundle: `npm run build`
- There are currently no lint or test scripts in `package.json`; do not assume `npm test` or `npm run lint` exist.

## Conventions

- Preserve localStorage key contracts used across contexts: `bato_users`, `bato_user`, and `bato_assessments_${user.id}`.
- Keep result navigation contract based on assessment timestamp (`/results/:timestamp`).
- Preserve medical-safety framing in UI copy (screening tool, not diagnostic) and keep `src/app/components/MedicalDisclaimer.tsx` present unless explicitly asked to change medical policy text.
- Keep both Vite plugins enabled in `vite.config.ts`: `@vitejs/plugin-react` and `@tailwindcss/vite`.
- Treat `dist/` as generated build output; make source edits under `src`.

## Key References

- Routing and guards: `src/app/routes.tsx`
- Auth/session persistence: `src/app/contexts/AuthContext.tsx`
- Assessment persistence: `src/app/contexts/AssessmentContext.tsx`
- Scoring model and thresholds: `src/app/utils/scoring.ts`
- Medical disclaimer component: `src/app/components/MedicalDisclaimer.tsx`