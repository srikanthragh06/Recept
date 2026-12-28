---
name: update-privacy
description: Compare the current branch with main and update the privacy page (privacy/index.html) to match what the code does with people's data. Use when the user asks to update or sync the privacy policy, or invokes /update-privacy.
---

# Update the privacy page

## How to run

Do not do the work yourself. Start one subagent with the Agent tool (`subagent_type: "general-purpose"`). It starts with no context, so give it the repo path and tell it to read this file and follow "Task" below. When it finishes, tell the user what it changed. If you are that subagent, skip this section and do the task; do not start another agent.

## Task

1. Find what changed since the branch left `main`, including uncommitted and untracked files:
   - `git diff $(git merge-base main HEAD)`
   - `git status --short --untracked-files=all`
2. Look for changes to how people's data is handled:
   - What is collected: new columns, request fields, webhook fields, files, cookies, browser storage
   - Why it is used: new features that use data already collected
   - Who receives it: new outside services and APIs (messaging, AI models, email, analytics, hosting)
   - How long it is kept, and how it is deleted
   - What is logged
3. Edit `privacy/index.html` so that it matches the code on this branch: add what is new, change what changed, remove what was dropped. If you changed anything, set "Last updated" to today's date.

Rules:

- Describe what the code does, in plain words that a customer understands. No table or file names.
- The page may also describe planned features in general terms. Do not remove such a line only because the code for it is not written yet.
- Do not add or change promises (deletion time, not selling data, advertising) or the contact email. Report any that the code seems to break.
- Leave unrelated parts of the page, and its design, as they are.
- Change only `privacy/index.html`. Do not commit or upload it.
- If nothing changed, say so and leave the file as it is.

When you finish, report each change and why, any promise the code seems to break, and remind the user to upload the `privacy` folder again if the page changed.
