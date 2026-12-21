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
    --divider-on-dark: #45454d;
    --dashed-on-dark: #8a8a93;
    --border: #dddde3;
    --track: #e8e8ec;
    --hover: #f3f3f5;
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
- **Logo:** use the supplied SVGs; don't redraw them. 48x36 on Login, about the same elsewhere. Use the `for-dark` version on black.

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

| State   | Bar                                                   | Heading          | Text                                                                           |
| ------- | ----------------------------------------------------- | ---------------- | ------------------------------------------------------------------------------ |
| Loading | 45% tangerine segment sliding, 1.3s ease-in-out, loop | Logging in...    | Checking your Google account.                                                  |
| Success | solid black                                           | You're logged in | Opening your home page...                                                      |
| Failed  | red, ✕, then grey                                     | Login failed     | Google sign-in didn't finish. Try again, or choose a different Google account. |

- Success goes to `/`. Failed shows a "Try again" button that goes to `/login`.
- Loading and success use `role="status"`; failed uses `role="alert"`.
- Turn off the animation under `prefers-reduced-motion`.

### Home `/`

Placeholder page; much more will be built here.

- Black sidebar (240px basis): logo and wordmark at top; "Logged in as [email]" at the bottom above a `--divider-on-dark` line.
- Main, padding `56px 64px`: "Home", a `--border` divider, "No conversations yet", "Messages and calls will show up here once a channel is connected."

## Phones (under 768px)

The app will rarely be used on a phone, so it only needs to work well enough.

- **Login:** one column. Hide the example conversation. Padding `32px 24px`, h1 56px.
- **Google callback:** padding `32px 24px`, h1 36px, "Try again" full width.
- **Home:** not designed yet. Just make sure it doesn't scroll sideways.
