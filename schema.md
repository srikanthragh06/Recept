# Schema

## Postgres

### users

| Column     | Type        | Constraints                              |
| ---------- | ----------- | ---------------------------------------- |
| id         | uuid        | primary key, default `gen_random_uuid()` |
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
| provider            | text        | not null                                            |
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
