# Schema

## Postgres

### users

| Column     | Type        | Constraints                              |
| ---------- | ----------- | ---------------------------------------- |
| id         | uuid        | primary key, default `uuidv7()`          |
| email      | text        | not null                                 |
| name       | text        | nullable                                 |
| avatar_url | text        | nullable                                 |
| created_at | timestamptz | not null, default `now()`                |

Indexes:

- primary key on `id`
- `users_email_lower_idx`: unique on `lower(email)`

### auth_accounts

| Column              | Type        | Constraints                                         |
| ------------------- | ----------- | --------------------------------------------------- |
| provider            | text        | not null, check: `google`                           |
| provider_account_id | text        | not null                                            |
| user_id             | uuid        | not null, references `users(id)`, on delete cascade |
| created_at          | timestamptz | not null, default `now()`                           |

Indexes:

- `auth_accounts_pkey`: primary key on `(provider, provider_account_id)`
- `auth_accounts_user_id_idx`: on `user_id`

### sessions

| Column     | Type        | Constraints                                         |
| ---------- | ----------- | --------------------------------------------------- |
| token_hash | text        | primary key                                         |
| user_id    | uuid        | not null, references `users(id)`, on delete cascade |
| expires_at | timestamptz | not null                                            |
| created_at | timestamptz | not null, default `now()`                           |

Indexes:

- primary key on `token_hash`
- `sessions_user_id_idx`: on `user_id`

### workspaces

| Column     | Type        | Constraints                     |
| ---------- | ----------- | ------------------------------- |
| id         | uuid        | primary key, default `uuidv7()` |
| name       | text        | not null                        |
| slug       | text        | not null, unique                |
| created_at | timestamptz | not null, default `now()`       |

Indexes:

- primary key on `id`
- unique on `slug`

### memberships

| Column       | Type        | Constraints                                              |
| ------------ | ----------- | -------------------------------------------------------- |
| workspace_id | uuid        | not null, references `workspaces(id)`, on delete cascade |
| user_id      | uuid        | not null, references `users(id)`, on delete cascade      |
| role         | text        | not null, check: `admin` or `member`                     |
| created_at   | timestamptz | not null, default `now()`                                |
| removed_at   | timestamptz | nullable; empty while still a member                     |

Indexes:

- `memberships_pkey`: primary key on `(workspace_id, user_id)`
- `memberships_user_id_idx`: on `user_id`

### invites

| Column       | Type        | Constraints                                              |
| ------------ | ----------- | -------------------------------------------------------- |
| id           | uuid        | primary key, default `uuidv7()`                          |
| workspace_id | uuid        | not null, references `workspaces(id)`, on delete cascade |
| role         | text        | not null, check: `admin` or `member`                     |
| label        | text        | nullable                                                 |
| token_hash   | text        | not null, unique                                         |
| created_by   | uuid        | not null, references `users(id)`, on delete cascade      |
| expires_at   | timestamptz | not null                                                 |
| used_at      | timestamptz | nullable                                                 |
| revoked_at   | timestamptz | nullable                                                 |
| created_at   | timestamptz | not null, default `now()`                                |

Indexes:

- primary key on `id`
- unique on `token_hash`
- `invites_workspace_id_idx`: on `workspace_id`
