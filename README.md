# Recept

A front desk for WhatsApp, Instagram and phone calls, run by AI agents you build yourself.

So far it has login and workspaces; the conversations and agents are not built yet.

## What works

- Log in with Google.
- Create workspaces, switch between them and rename them.
- Invite people with a link. A link works once, expires after 7 days and can be revoked.
- Two roles: admins manage people and settings, members don't.
- Change roles, remove people or leave. A workspace always keeps at least one admin.
- Works on phones.

## Running it

You need Docker and a Google OAuth client.

1. In the Google client, add `http://localhost:5173/auth/google/callback` as an authorised redirect URI.
2. Create `backend/.env` (it is not in git):

    ```sh
    GOOGLE_CLIENT_ID=your-client-id
    GOOGLE_CLIENT_SECRET=your-client-secret
    ```

3. Put the same client ID in `frontend/.env.dev` as `VITE_GOOGLE_CLIENT_ID`.
4. Start everything:

    ```sh
    docker compose -f docker-compose.dev.yml up --build
    ```

5. The first time, and after new migrations, run this in a second terminal:

    ```sh
    docker compose -f docker-compose.dev.yml exec backend pnpm --filter @recept/backend migrate
    ```

The app is at http://localhost:5173. The backend is on port 3000, Postgres on 5432 and Adminer (a database viewer) on 8080.

This setup is for development only.

## Code

A pnpm workspace with three packages:

| Package | What it is |
|---|---|
| `frontend` | React, Vite, React Router, TanStack Query, Tailwind |
| `backend` | Hono, Kysely, Postgres |
| `shared` | Zod schemas and types used by both |

To build and type-check, run `pnpm install` once, then `pnpm build`. There are no tests or linter yet.

## More

- [CLAUDE.md](CLAUDE.md): how the code is organised
- [DESIGN.md](DESIGN.md): the design spec
- [schema.md](schema.md): the database tables
