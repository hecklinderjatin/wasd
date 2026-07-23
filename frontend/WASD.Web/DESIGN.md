# WASD Store — Faulty Terminal Design System

> A dark, terminal-inspired gaming marketplace with animated WebGL interference, sharp typography, and high-contrast operational UI.

This document defines the current visual direction for the WASD frontend and is the reference for future UI work.

## 1. Design direction

WASD should feel like a premium digital game terminal: technical, atmospheric, focused, and slightly unstable.

Core characteristics:

- Dark command-center surfaces with subtle grid structure.
- Monospace system labels paired with clean sans-serif content typography.
- Thin borders, compact spacing, rectangular controls, and strong alignment.
- Electric blue signals for primary actions and active states.
- Cyan-blue for prices and highlights; red remains reserved for destructive or rejected states.
- Animated shader backgrounds used selectively behind hero areas, auth screens, loading states, and empty states.
- No emojis in buttons, navigation, badges, status labels, or documentation.

The interface must remain readable and usable when animation is disabled.

## 2. Visual effects

### Faulty Terminal

`<app-faulty-terminal>` is the preferred WebGL background effect. It is an Angular adaptation of the React Bits FaultyTerminal component using OGL.

Recommended use:

- Store hero section.
- Login and signup backgrounds.
- Full-page loading and transition states.
- Empty library or empty search states.
- Selected dashboard headers.

Do not place the shader behind dense tables, long forms, or every individual card. Use a dark overlay when content sits above it.

Suggested default settings for content areas:

```text
tint: #4DA3FF
brightness: 0.25–0.45
glitchAmount: 0.5–0.8
scanlineIntensity: 0.2–0.4
mouseReact: true
pageLoadAnimation: true
```

The effect must respect `prefers-reduced-motion` by pausing or disabling animation.

## 3. Color system

### Dark blue-black palette

| Token | Variable | Value | Usage |
|:--|:--|:--|:--|
| Background | `--color-bg` | `#050A14` | Main application canvas |
| Surface | `--color-surface` | `#0A1220` | Panels and sections |
| Card | `--color-card` | `#0F1B2D` | Cards and elevated content |
| Border | `--color-border` | `#1D3554` | Dividers and control outlines |
| Foreground | `--color-fg` | `#E6F1FF` | Primary text |
| Muted text | `--color-fg-muted` | `#8AA4C2` | Supporting text |
| Subtle text | `--color-fg-subtle` | `#516B8A` | Metadata and inactive text |
| Electric blue | `--color-accent` | `#4DA3FF` | Primary action and active state |
| Bright blue | `--color-accent-bright` | `#9CCBFF` | Hover and important highlights |
| Price cyan | `--color-accent-gold` | `#65D9FF` | INR prices and commercial emphasis |
| Success | `--color-success` | `#5EE6A8` | Approved and completed states |
| Warning | `--color-warning` | `#65D9FF` | Pending and review states |
| Danger | `--color-danger` | `#FF6868` | Errors, rejected states, destructive actions |
| Info | `--color-info` | `#79B8FF` | Informational states |

Light mode is optional. If retained, it should be a muted terminal-paper mode, not a generic bright theme, and must preserve the same semantic colors.

## 4. Typography

- Use a clean sans-serif font for headings, paragraphs, and game titles.
- Use a monospace font for navigation labels, metadata, IDs, prices, status badges, and terminal commands.
- Keep headings short, bold, and left-aligned.
- Use uppercase labels sparingly with increased letter spacing.
- Use tabular numerals for wallet balances, prices, revenue, and statistics.

Suggested hierarchy:

| Element | Style |
|:--|:--|
| Page title | 32–48px, heavy weight |
| Section title | 20–28px, bold |
| Body | 14–16px, regular |
| Metadata | 11–13px, monospace, muted |
| Status label | 10–12px, uppercase, bold |

## 5. Currency and data display

- All monetary values use Indian Rupees (`₹`).
- Use the `en-IN` locale and INR currency formatting.
- Display two decimal places for prices, wallet balances, refunds, and revenue.
- Use Indian number grouping for large values, for example `₹1,24,500.00`.
- Never display `$`, `USD`, or an unlabelled monetary value in the frontend.

## 6. Components

### Navigation

- Use a compact terminal-style global navbar.
- Include role, wallet balance, search, and session actions without visual clutter.
- Active navigation uses electric blue and a thin underline or signal marker.
- Navigation labels should be concise and uppercase.

### Buttons

- Primary: electric-blue fill or blue outline with strong contrast.
- Secondary: transparent surface with a structural border.
- Destructive: red outline or red fill only when necessary.
- Use rectangular or lightly rounded controls; avoid excessive pill styling.
- Buttons should include clear hover, focus, disabled, and loading states.

### Cards

- Use dark surfaces with a 1px border.
- Avoid heavy shadows; use border contrast and a small elevation shift.
- Cards may use a blue or cyan top rule for category or status.
- Keep interactive card content scannable: title, genre, price, status, and action.

### Tables and dashboards

- Prefer structured tables for admin, publisher, and support workflows.
- Use monospace values and right-aligned numeric columns.
- Keep dense operational screens mostly static; do not place animated shaders behind data.

### Terminal states

Loading, empty, error, and success states should use short system-style messages such as:

```text
SYSTEM // LIBRARY EMPTY
NO OWNED TITLES FOUND
[BROWSE STORE]
```

## 7. Page-specific direction

- Store: strongest use of Faulty Terminal in the hero; prioritize discovery, search, filters, price visibility, cart, and checkout.
- Library: calmer terminal surface with progress, play status, recent activity, and clear game actions.
- Profile: wallet and account controls presented as system panels.
- Publisher: analytical dashboard with revenue, units sold, platform fee, and submission workflow.
- Moderator: review queue with clear proposed price, status, audit notes, and decision actions.
- Support: ticket timeline and refund actions with high visibility for status and ownership.
- Admin: dense, readable control tables with restrained animation.
- Auth: atmospheric terminal background with minimal, focused forms.

## 8. Accessibility and performance

- Maintain WCAG-compliant text and control contrast.
- Never communicate state through color alone; pair color with text.
- All animated backgrounds must be decorative and `aria-hidden`.
- Respect `prefers-reduced-motion`.
- Pause WebGL when the page is hidden or the effect is outside the viewport.
- Clean up animation frames, observers, event listeners, and WebGL contexts on component destruction.
- Keep important content available if WebGL fails or is unsupported.

## 9. Redesign sequence

1. Establish global tokens and typography.
2. Build the reusable Faulty Terminal component.
3. Rebuild navigation and shared controls.
4. Rebuild the store and auth experiences.
5. Apply the system to library, profile, and support.
6. Refine publisher, moderator, and admin workflows.
7. Add responsive, reduced-motion, and WebGL fallback behavior.
