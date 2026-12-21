# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

Development runs in Docker Compose. `backend/.env` (not in git) must hold `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`, or the backend will not start.

```sh
# frontend :5173, backend :3000, Postgres :5432, Adminer :8080
docker compose -f docker-compose.dev.yml up --build

# apply database migrations (not run automatically)
docker compose -f docker-compose.dev.yml exec backend pnpm --filter @recept/backend migrate

# build and type-check all packages, or one of them
pnpm build
pnpm --filter "@recept/backend..." build
```

There are no tests and no linter. `pnpm build` is the check to run after a change.

Only the `src` folders are mounted into the containers. After a change to dependencies or to config files (`package.json`, `tsconfig.json`, `vite.config.ts`, `nodemon.json`), run `up --build` again.

## Architecture

A pnpm workspace with three packages: `backend` (Hono, Kysely, Postgres), `frontend` (React, Vite, React Router, TanStack Query) and `shared`.

**`shared`** holds the Zod schemas and types of the API contract. The backend validates request bodies with them (`validateJson` in `backend/src/lib/validate.ts`), and the frontend uses them for request types and to parse responses. Both import the built `shared/dist`, so build `shared` before type-checking the others (`pnpm build` does this in order).

**Requests:** the frontend calls `/api/...`, and the Vite proxy removes `/api` and forwards to the backend. Backend routes therefore have no `/api` prefix. The proxy exists only in development. In production, Compose will not run the backend and frontend together.

**Frontend layout:** `src/router/` holds the route table and route guards. Everything else is grouped by feature in `src/features/<feature>/`, with `pages/`, `components/` and `hooks/` inside. Components used by more than one feature go in `src/components/`. Colours and fonts are named tokens in `src/index.css`, taken from `DESIGN.md`.

**Backend TypeScript** is run by Node directly in development (type stripping). So imports use `.ts` extensions, type imports use `import type`, and syntax that needs compiling (enums, parameter properties) is not allowed. `shared` is different: its imports use `.js` extensions.

**Environment:** every backend variable is declared in `backend/src/env.ts` and read from the exported `env`, not from `process.env`.

**Database:** a schema change has three parts: a new migration in `backend/src/db/migrations/`, the table types in `backend/src/db/schema.ts`, and `schema.md` (the `/update-schema` skill does the last one).

**Auth** spans both sides. It is Google OAuth with PKCE, then our own session cookie:

1. `frontend/src/features/auth/google.ts` saves `state` and `verifier` in `sessionStorage` and sends the browser to Google.
2. Google returns to the frontend route `/auth/google/callback`, which checks `state` and posts `code` and `verifier` to the backend.
3. `backend/src/auth/routes.ts` trades the code for a profile, finds or creates the user (linked by verified email), and sets the `session` cookie. The database stores only the hash of the token.

Protected backend routes use the `requireAuth` middleware, which puts `user` on the context. Protected pages go inside the `RequireAuth` route in `frontend/src/router/AppRoutes.tsx`, and components read the user with `useAuthMe`.

## Code style

- Short one-line comments before each step, so they read in order as the flow of the code.
- Names say what a value is or what a function does (`linkedUserId`, not `id`).
- Braces on every `if`, `else` and loop body. Plain `if`s over clever chains.
- 4-space indentation.

The `/make-readable` skill applies these rules to the code a branch changed.
