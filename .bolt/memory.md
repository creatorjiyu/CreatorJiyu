# Project memory

## Product intent & audience

- CreatorJiyū: dark-mode social platform for creators centered on creative freedom and transparent moderation. Front-end simulation with client-side (browser-stored) sample data — no backend.
- Audience: creators and moderation-role users; UI fully in Spanish.
- Scope: navigation, simulated role switcher, welcome modal with Terms, interactive feed, shorts, chats, notifications, profile, downloads, moderation queues, plus functional content upload and reporting.

## Brand personality & voice

- Freedom-oriented, creator-first, transparent about moderation (appeals, public logs, time-limited review cycles).
- Spanish-language UI; tone modern, direct, slightly playful (e.g. "Rango Supremo").

## Visual design & UX direction

- Permanent dark theme; emerald-green accent; clean typography; subtle entrance animations on cards and notifications.
- lucide-react icons only; Tailwind + shadcn/ui; no extra UI/icon packages.
- Fixed sidebar on desktop, dropdown menu on mobile; role switcher pinned at top.
- TikTok-style vertical scroll for shorts; comment threads with attached images; 10-sticker palette in feed/shorts/chats; download menus per card (media file, comments as .txt or styled .png).
- Notification badge for unread count; filters + "mark all as read".
- Moderation page pattern: top status tabs with case counts (En Revisión / Subido / Bloqueado / Indefinido), content-type filter chips, live countdown timers per case card, voting buttons (Apropiado/Inapropiado) with counts, admin-only decision buttons, "Pedir Última Palabra" action.
- User explicitly forbids creating new screens/pages; functional changes must reuse existing pages, modals, and components.

## Decisions, constraints & rationale

- Simulated role switcher (Creador/Rango Supremo, Admin, Moderador de Cola Suscrito, Usuario Regular) gates visibility: Regular sees queues locked; Admin/Creador see all 4 queues; Moderador only assigned ones. Role persisted in browser.
- Welcome modal shows transparent moderation T&C; "don't show again" flag saved in browser; re-viewable from profile. Subscribe/Unsubscribe state persisted per user in browser.
- All state stored client-side (localStorage): role, subscriptions, terms acceptance, notifications, moderation cases, votes, protection flags, reports. Sample moderation cases restored only if section never opened.
- Phase 2 moderation flow: 24-hour case countdown with live ticking; expiration moves unresolved/unprotected cases to "Indefinido"; downloading a case marks it "Protegido" and freezes its timer; Admin gets decisive buttons moving cases to Subido or Bloqueado with notification to the Creator. 4 queue channels.
- Functional repair phase (planned/in progress, no new screens):
  - Shared content store: posts and moderation cases share identifiers so feed and "En Revisión"/"Subido" tabs stay coherent; posts carry state, report counter, and protected flag.
  - Upload: "Subir contenido" opens device file picker (image/video); preview via `URL.createObjectURL`; optional description. Auto-classification: vertical or square video ≤ 60 s → "Video Corto" (shorts feed), otherwise "Video". Published item appears at top of feed tagged "En Revisión" with a fresh 24 h case in the queue.
  - Reports: visible "Reportar" button on each post in "Subido" (feed and shorts); modal with predefined reason or free text; each report +1; at 3 reports the post auto-moves from "Subido" back to "En Revisión" with timer reset and Creator notification.
  - Hierarchy: Creador buttons "Subir", "Bloquear", "Sacar de Bloqueados" move cards immediately between tabs (Subido/Bloqueado/En Revisión); Admin "Empate / Última Palabra" moves item to Indefinido pending decision and sends a visible notification to the Creator's tray.
- Next.js App Router: client components using hooks must carry "use client" (per `.bolt/prompt`); JSX + Tailwind + shadcn/ui + lucide-react stack; real stock images for feed/profiles.

## Open questions & assumptions

- Backend/auth, real persistence, and file storage deferred; state remains simulated (auth requirements TBD, credentials must never be stored in memory).
- Uploaded files kept as object URLs only — lost on refresh unless later persisted; persistence approach unconfirmed.
- Exact moderation queue channel names/behaviors beyond visibility gating not yet specified.
- Sticker set (10 items) fixed for now; may need user input on branding/custom stickers.
- Accessibility (emerald-on-dark contrast, keyboard nav) not yet validated.
- Remaining backlog (user-pending): login/register screen, profile badges + editable bio, "Suscripción de Moderación" toggle with its terms.