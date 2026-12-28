---
name: review-branch
description: Run make-readable, update-schema, update-privacy, check-queries and security-review on the current branch, each in its own subagent, and report the results together. Use when the user asks to review or prepare the whole branch, or invokes /review-branch.
---

# Review the branch

Run five skills on the current branch, each in its own subagent (`subagent_type: "general-purpose"`). A subagent starts with no context, so give each one the repo path, the branch name, and the instructions below. You only start them and report; do not do their work yourself.

## Order

`make-readable` edits the code, so it runs first and alone. That way the reviews read the final code and their line numbers are right.

1. **make-readable.** Tell the subagent to read `.claude/skills/make-readable/SKILL.md` and follow everything below "How to run". It is the subagent mentioned there and must not start another.
2. Wait for it to finish. Then start the other four at the same time:
   - **update-schema.** Same instruction with `.claude/skills/update-schema/SKILL.md`: follow "Task".
   - **update-privacy.** Same instruction with `.claude/skills/update-privacy/SKILL.md`: follow "Task".
   - **check-queries.** Same instruction with `.claude/skills/check-queries/SKILL.md`: follow everything below "How to run".
   - **security-review.** Tell the subagent to invoke the `security-review` skill with the Skill tool, covering everything changed since the branch left `main`, including uncommitted and untracked files. It reports findings and changes no files.

## Finish

Give one report:

- **Findings** from check-queries and security-review, most serious first. Merge the ones both found, and do not fix any.
- **Changes** made by make-readable, update-schema and update-privacy, by file.
- **Privacy promises** that update-privacy says the code seems to break.
- Anything a subagent skipped or could not run. If one failed, say so; do not do its work in its place.

Do not commit.
