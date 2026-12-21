---
name: check-queries
description: Review the database queries this branch changed for missing indexes, possible optimizations, transaction issues and race conditions. Reports findings and changes nothing. Use when the user asks to check the queries, indexes, transactions or race conditions, or invokes /check-queries.
---

# Check the branch's queries

The user wants to know where the database code on this branch is slow or unsafe. Report what you find. Do not change any code.

## How to run

Do not do the work yourself. Start one subagent with the Agent tool (`subagent_type: "general-purpose"`). It starts with no context, so give it the repo path and tell it to read this file and follow everything below this section. When it finishes, tell the user what it found. If you are that subagent, skip this section and do the work; do not start another agent.

## Scope

- `git diff $(git merge-base main HEAD)`
- `git status --short --untracked-files=all`

Check every query the branch added or changed, including uncommitted and untracked files. Also check an older query if the branch changed a table or index it depends on. Read the migrations and `schema.md` to know which indexes exist.

## What to look for

1. **Missing indexes.** For each query, take the columns it filters, joins and sorts on, and say which index serves them. Remember that primary keys and unique constraints are indexes, that a multi-column index only helps from its first column, and that Postgres does not index foreign keys by itself (which also slows cascading deletes).
2. **Needless indexes.** New indexes that no query uses, or that another index already covers.
3. **Query optimizations.** Queries inside loops, several round trips that one query could do, columns or rows fetched and not used, and lists that can grow without a limit.
4. **Transaction issues.** Writes that must succeed or fail together but are not in one transaction, a `db` call inside a transaction that should use `trx`, and slow work such as network calls inside a transaction.
5. **Race conditions.** A read followed by a write that depends on it. For each, describe two requests running at the same time and the wrong result they produce. Remember that Postgres runs transactions at read committed by default, so a transaction alone does not stop this; a unique constraint, a single conditional `update`, `on conflict` or `select ... for update` can.

## Checking a finding

Confirm what you can against the running dev database (`docker compose -f docker-compose.dev.yml exec -T postgres psql -U recept -d recept`), for example with `\d <table>` and `explain`. The tables are nearly empty, so a sequential scan in `explain` does not prove an index is missing. Read only: do not insert, update, delete or change the schema.

## Finish

- List the findings, most serious first. For each: the file and line, what goes wrong and when, and the suggested fix.
- Say whether you confirmed it or only read the code.
- Do not report a risk you cannot describe concretely. If there is nothing to report, say so.
- Do not change files and do not commit.
