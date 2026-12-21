---
name: make-readable
description: Rewrite the code this branch changed so it is easy to review (short flow comments, clear variable names, braces) without changing behaviour. Use when the user asks to make the branch's code readable, or invokes /make-readable.
---

# Make the branch's code readable

The user reviews this code. If it is hard to read, they cannot review it. Readability comes first, and behaviour stays exactly the same.

## How to run

Do not do the work yourself. Start one subagent with the Agent tool (`subagent_type: "general-purpose"`). It starts with no context, so give it the repo path and tell it to read this file and follow everything below this section. When it finishes, tell the user what it changed, skipped and noticed. If you are that subagent, skip this section and do the work; do not start another agent.

Change files with the Edit and Write tools, not with shell commands.

## Scope

- `git diff $(git merge-base main HEAD)`
- `git status --short --untracked-files=all`

Rewrite only code that the branch added or changed, including uncommitted and untracked files. Skip generated files and lockfiles.

## Rules

1. **Do not change behaviour.** Same results, errors, status codes, logs, order of side effects, transactions and public names (routes, database columns, request and response fields, environment variables). If a rewrite might change behaviour, leave that code and mention it.
2. **Comments explain the flow.** Put a short comment before each step, so the comments read in order as the story of the code. One line each. No paragraphs. Do not restate what a line plainly says.
3. **Variable and function names make the flow obvious.** A reader should know what a value is, or what a function does, without tracing it. Not `id`, `data`, `existing`, `result`; instead `linkedUserId`, `userWithSameEmail`. Functions and hooks are named after what they actually fetch or do: `useAuthMe` (calls `/auth/me`), not `useUser`. Rename every use, and the file if it is named after the function.
   Entry files such as `index.ts` must be clean and easy to navigate: group the imports, split the file into labelled sections, and say where things are written (for example `// /auth/* is written in auth/routes.ts`), so a reader can find the routes.
4. **Prefer `{}`.** Every `if`, `else` and loop body gets braces. No one-line bodies.
5. **Follow the existing code.** Match its naming, comment style, formatting and structure. Read the neighbouring files first.
6. **Plain code.** Prefer a plain `if` over a clever chain. Do not move code to new files or new functions unless the user asks.
7. **Fix nothing else.** Report bugs you notice; do not fix them.
8. **Show the SQL of every Kysely query.** Above each query, write the SQL it runs as a comment, under the flow comment. This comment may span several lines. Use `?` for values that come from variables, and keep fixed values as written. It must match the query exactly; update it when the query changes. Skip migrations. For example:

   ```ts
   // find the user who owns this session
   // select users.id, users.email
   // from sessions
   // inner join users on users.id = sessions.user_id
   // where sessions.token_hash = ? and sessions.expires_at > ?
   ```

## Finish

- Run `pnpm build`.
- Read your diff and check each change against rule 1.
- List what you changed per file, and anything you skipped or noticed.
- Do not commit.
