---
name: test-user
description: How to create one or many fake users in the dev database, already logged in, to test pages without Google. Use when testing needs a logged-in user or several people, or the user asks for a fake or test user.
---

# Create a fake user

Only for the dev database (`docker-compose.dev.yml`), which must be running.

A fake user is a row in `users` plus a row in `sessions`. The command below makes both and prints each user's email and session token. For more users, change the `1` in `generate_series(1, 1)`.

```sh
docker compose -f docker-compose.dev.yml exec -T postgres psql -U recept -d recept <<'SQL'
with new_users as (
    insert into users (email, name)
    select 'fake-' || substr(gen_random_uuid()::text, 1, 8) || '@api-test.invalid', 'Fake User ' || number
    from generate_series(1, 1) as number
    returning id, email
),
-- the token is the cookie value; the database keeps only its hash
new_tokens as (
    select id, email, gen_random_uuid()::text as token from new_users
),
new_sessions as (
    insert into sessions (token_hash, user_id, expires_at)
    select encode(sha256(convert_to(token, 'UTF8')), 'hex'), id, now() + interval '1 day' from new_tokens
)
select email, token from new_tokens;
SQL
```

To log in as one, set a cookie named `session` to its token for `localhost` (in the browser's developer tools, or with `addCookies` in Playwright), then open `http://localhost:5173`.

Keep the `@api-test.invalid` ending: it is how fake users are told apart from real ones.
