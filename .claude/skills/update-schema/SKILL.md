---
name: update-schema
description: Compare the current branch with main and update schema.md to match the data store changes. Use when the user asks to update or sync schema.md, or invokes /update-schema.
---

# Update schema.md

## How to run

Do not do the work yourself. Start one subagent with the Agent tool (`subagent_type: "general-purpose"`). It starts with no context, so give it the repo path and tell it to read this file and follow "Task" below. When it finishes, tell the user what it changed. If you are that subagent, skip this section and do the task; do not start another agent.

## Task

1. Find what changed since the branch left `main`, including uncommitted and untracked files:
   - `git diff $(git merge-base main HEAD)`
   - `git status --short --untracked-files=all`
2. Look for data store changes of any kind:
   - SQL: tables, columns, data types, constraints, indexes (migrations, Kysely types, raw SQL)
   - Redis: key patterns, value types, TTLs
   - Vector DB: collections, dimensions, distance metric, metadata fields, indexes
   - Any other data store
3. Edit `schema.md` so that it matches the code on this branch: add what is new, change what changed, remove what was dropped.

Rules:

- Document only what the code defines. Do not propose or invent schema.
- Leave unrelated parts of `schema.md` as they are.
- Change only `schema.md`. Do not commit.
- If nothing changed, say so and leave the file as it is.
