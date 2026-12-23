# Recept design spec

Recept is a front desk for WhatsApp, Instagram and phone calls, run by AI agents the client builds. The tone is warm, plain and friendly. Frontend: React. The UI library is not decided.

## Fonts (Google Fonts)

- Headings and wordmark: **Bricolage Grotesque**, 600 and 700
- Everything else: **Figtree**, 400, 500 and 600, fallback `sans-serif`

```
https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,700&family=Figtree:wght@400;500;600&display=swap
```

## Colours

```css
:root {
    --black: #17171a; /* text, dark panels, primary button */
    --tangerine: #ff6a2b; /* mascot, agent bubbles, loading bar */
    --white: #ffffff;
    --text-secondary: #4a4a52;
    --text-muted: #5f5f68;
    --text-on-dark-muted: #c9c9d1;
    --dashed-on-dark: #8a8a93;
    --border: #dddde3;
    --track: #e8e8ec;
    --hover: #f3f3f5; /* hover, sidebar, phone top bar, app icon */
    --sidebar-line: #c9c9d1;
    --focus: #e0520f;
    --error: #b42318; /* errors only */
}
```

Text on tangerine is black, not white.

## Type scale

| Use                       | Font      | Size / weight                                                 | Letter spacing |
| ------------------------- | --------- | ------------------------------------------------------------- | -------------- |
| Login h1                  | Bricolage | 72px / 700, line-height 1                                     | -2.5px         |
| Callback h1               | Bricolage | 48px / 700, line-height 1.05                                  | -1.5px         |
| Home h1                   | Bricolage | 40px / 700                                                    | -1px           |
| Login right panel heading | Bricolage | 34px / 600, line-height 1.15                                  | -0.5px         |
| Section h2                | Bricolage | 24px / 600                                                    | 0              |
| Wordmark                  | Bricolage | 26px (Login), 23px (elsewhere) / 700                          | -0.5px         |
| Lead paragraph            | Figtree   | 19px (Login), 18px (callbacks), 17px (Home), line-height 1.55 | 0              |
| Buttons                   | Figtree   | 17px / 600                                                    | 0              |
| Chat bubbles              | Figtree   | 16px / 400, line-height 1.45                                  | 0              |
| Small text                | Figtree   | 13 to 15px                                                    | 0              |

Use sentence case. No all-caps labels.

## Components

- **Buttons:** 8px radius, no shadow.
    - Google: outlined, 1.5px black border, 56px tall, full width of the 400px column, hover `--hover`.
    - Primary ("Try again"): black fill, white text, 52px tall, 32px side padding.
- **Focus:** `outline: 3px solid #E0520F; outline-offset: 3px`
- **Chat bubbles:** max width 320px, padding 14px 18px.
    - Customer: left, white, radius `4px 18px 18px 18px`.
    - Agent: right, tangerine, radius `18px 4px 18px 18px`.
    - Speaker name above each: 13px / 600, `--text-on-dark-muted`, 6px gap.
- **Handoff note:** centred pill, 1.5px dashed `--dashed-on-dark`, 14px.
- **Logo:** use the supplied SVGs; don't redraw them. 48x36 on Login, about the same elsewhere. Always on a light background, with a black headset and desk; never put it on black. App icon and favicon: `--hover` grey (`#F3F3F5`) rounded square, black headset.

## Screens

### Login `/login`

Also where signed-out users are redirected.

- Two columns that wrap on narrow screens. Left: white, `flex: 1 1 460px`, padding `48px 8%`. Right: black, `flex: 1.35 1 560px`, padding `56px 48px`, content centred vertically.
- Left: logo and wordmark at top; "Log in", paragraph and button in the middle; footer line at the bottom.
    - Paragraph: "Your front desk for WhatsApp, Instagram and phone calls, run by AI agents you build yourself."
    - Button: "Continue with Google"
    - Footer: "Agents answer. Your team steps in when it matters."
- Right: static example conversation, max width 560px, 16px between messages.
    - Heading: "It's 11 at night and a customer wants to move an appointment."
    - Customer: "Hi, can I move Thursday's appointment to Friday?"
    - Recept agent: "Sure. Friday has 11:00 or 4:30 free. Which suits you?"
    - Customer: "4:30. And can I get a refund for last week?"
    - Recept agent: "Done, you're booked for Friday at 4:30. For the refund, our team will get back to you on your number."
    - Handoff note: "Passed to Meera, since refunds need a person"

### Google callback `/auth/google/callback`

White page, padding `32px 40px`, logo top left, content centred in a 440px column. Above the heading, a progress line reads "Google [6px bar] Recept".

| State   | Bar                                                   | Heading          | Text                                     |
| ------- | ----------------------------------------------------- | ---------------- | ---------------------------------------- |
| Loading | 45% tangerine segment sliding, 1.3s ease-in-out, loop | Logging in...    | Checking your Google account.            |
| Success | solid black                                           | You're logged in | Opening your home page...                |
| Failed  | red, ✕, then grey                                     | Login failed     | Google sign-in didn't finish. Try again. |

- Success goes to `/`. Failed shows a "Try again" button that goes to `/login`.
- Loading and success use `role="status"`; failed uses `role="alert"`.
- Turn off the animation under `prefers-reduced-motion`.

### Home `/`

Placeholder page; much more will be built here.

- Light grey (`--hover`) sidebar (240px basis): logo and wordmark at top; the account row at the bottom under a `--sidebar-line` line.
- Main, padding `56px 64px`: "Home", a `--border` divider, "No conversations yet", "Messages and calls will show up here once a channel is connected."

## Phones (under 768px)

The app will rarely be used on a phone, so it only needs to work well enough.

- **Login:** one column. Hide the example conversation. Padding `32px 24px`, h1 56px.
- **Google callback:** padding `32px 24px`, h1 36px, "Try again" full width.
- **Home:** not designed yet. Just make sure it doesn't scroll sideways.

## Workspaces

Screens are in the "Workspaces" section of the design canvas.

### Roles

Admin or Member. The role belongs to the membership (user + workspace), not the user.

- Both: see the member list, leave the workspace, and later: read and reply to conversations, take over, pause an agent.
- Admin only: invite, revoke invites, remove, promote, demote, rename, and later: agents and channels.
- A workspace always has at least one admin. The last admin can't leave or be demoted. Enforce this in a transaction.
- Admins can remove or demote other admins, including the creator.
- Check membership and role on the server for every request.
- Delete workspace and an Owner role are out of scope for now.

### Data

- `workspaces`: id, name, slug (unique)
- `memberships`: user_id, workspace_id, role (unique on user_id + workspace_id)
- `invites`: workspace_id, role, label (optional), token_hash, created_by, expires_at, used_at, revoked_at

### Invites

- Single use, expires after 7 days, revocable. Store only a hash of the token, so the link is shown once.
- Claim the invite atomically so two people can't both use it.
- Signed out: go to Login, then return to the invite. Only allow same-site return paths.
- Accepting needs a click on "Join workspace". Already a member: go straight to the workspace, don't use up the invite.

### Routing and states

- Workspace slug in the URL: `/w/:slug/...`. Invite: `/invite/:token`.
- After login, open the last used workspace. No workspaces: "Name your workspace".
- A workspace that doesn't exist, or that you are not a member of (including after being removed): show "This workspace doesn't exist", "Check the address, or go back to your workspaces." and a "Go to Recept" button that goes to `/`, under the logo and "Log out".

### UI

- Sidebar (`--hover` grey, black text): logo, workspace switcher, Home, Members, Settings (admins only), account row. Active item is black with white text. Switcher border and divider use `--sidebar-line`, secondary text `--text-muted`, open account row `#E4E4E8`. Menus that open over it are white with a 1px `--border`.
- Settings (`/w/:slug/settings`, admins only): workspace name field and "Save name". Renaming does not change the slug, so links keep working. Trim the name and don't allow it empty.
- Members page: max width 760px, rows separated by `--border`. Members see no invite button, row menus or pending invites. You can't act on your own row; use "Leave workspace".
- Member menu: "Promote to admin" or "Demote to member", and "Remove from workspace".
- Dialogs: 440px, 12px radius, 32px padding, backdrop `rgba(23,23,26,0.55)`.
- Destructive buttons and links: `#B42318`.

### Workspaces on phones (under 768px)

Designed: join invite, members, menu, switcher.

- The sidebar becomes a light grey (`--hover`) top bar: menu button, workspace name, mascot (links to `/`).
- The menu button opens a 304px drawer from the left with the full sidebar (switcher, nav, account row) over a dimmed backdrop. No close button: it closes on backdrop tap, Escape or choosing a page. Lock page scroll while open.
- Members: role moves under the email, "Invite people" is full width, touch targets at least 44px.
- Settings, dialogs and other screens: not designed. Stack in one column, dialogs full width with 16px margin, no sideways scroll.
- Account row (bottom of sidebar): 36px tangerine initials avatar (or Google photo), name and email, each cut off with an ellipsis if long. Click opens a menu above it with "Log out"; close on outside click or Escape.
- Log out ends the session on the server and goes to Login, no confirmation. "Name your workspace" has no sidebar, so it shows a plain "Log out" link.

### Opening `/`

- The logo and wordmark in the sidebar link to `/`.
- `/` finds the last used workspace and redirects to `/w/:slug`; with none, to "Name your workspace". If the last one is no longer yours, pick another you belong to. Use a redirect that replaces history, so Back doesn't loop.
- While this runs: centred mascot (128x96), 200px tangerine loading bar (same motion as the Google callback), "Opening your workspace".
- If the lookup fails, don't send the user to "Name your workspace"; show "Could not reach the server".
