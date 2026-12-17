# Project memory

## Product intent & audience

- CreatorJiyū: dark-mode social platform for creators centered on creative freedom and transparent moderation. Phase 1 was a front-end simulation with client-side (browser-stored) sample data — no backend.
- Audience: creators and moderation-role users; UI fully in Spanish.
- Scope: navigation, simulated role switcher, welcome modal with Terms, interactive feed, shorts, chats, notifications, profile, downloads, plus Phase 2 moderation queues.

## Brand personality & voice

- Freedom-oriented, creator-first, transparent about moderation (appeals, public logs, time-limited review cycles).
- Spanish-language UI; tone is modern, direct, slightly playful (e.g. "Rango Supremo").

## Visual design & UX direction

- Permanent dark theme; emerald-green accent; clean typography; subtle entrance animations on cards and notifications.
- lucide-react icons only; Tailwind + shadcn/ui; no extra UI/icon packages.
- Fixed sidebar on desktop, dropdown menu on mobile; role switcher pinned at top.
- TikTok-style vertical scroll for shorts; comment threads with attached images; 10-sticker palette in feed/shorts/chats; download menus per card (media file, comments as .txt or styled .png).
- Notification badge for unread count; filters + "mark all as read".
- Moderation page pattern: top status tabs with case counts (En Revisión / Subido / Bloqueado / Indefinido), content-type filter chips (Video, Video Corto, Imagen, Comentario, Mensaje Reportado, Todos), live countdown timers per case card, voting buttons (Apropiado/Inapropiado) with counts, admin-only decision buttons, "Pedir Última Palabra" action.

## Decisions, constraints & rationale

- Simulated role switcher (Creador/Rango Supremo, Admin, Moderador de Cola Suscrito, Usuario Regular) gates visibility: Regular sees queues locked; Admin/Creador see all 4 queues; Moderador only assigned ones. Role persisted in browser.
- Welcome modal shows transparent moderation T&C; "don't show again" flag saved in browser; re-viewable from profile.
- Subscribe/Unsubscribe state persisted per user in browser.
- All state (role, subscriptions, terms acceptance, notifications, moderation cases, votes, protection flags) stored client-side (localStorage); sample moderation cases restored only if section never opened.
- Phase 2 moderation flow (implemented): 24-hour case countdown with live ticking; expiration moves unresolved/unprotected cases to "Indefinido"; downloading a case (.txt/.png) marks it "Protegido" and freezes its timer; Admin role gets decisive buttons moving cases to Subido or Bloqueado with notification to the Creator; tie/"última palabra" flag marks item for maximum-authority decision.
- Moderation has 4 queue channels.
- Next.js App Router: client components using hooks must carry "use client" (per `.bolt/prompt`); JSX + Tailwind + shadcn/ui + lucide-react stack; real stock images for feed/profiles.

## Open questions & assumptions

- Backend/auth, real persistence, and file storage deferred to later phases; state remains simulated (auth requirements TBD, credentials must never be stored in memory).
- Exact moderation queue channel names/behaviors beyond visibility gating not yet specified.
- Sticker set (10 items) fixed for now; may need user input on branding/custom stickers.
- Accessibility (emerald-on-dark contrast, keyboard nav) not yet validated.
- Remaining Phase 2 backlog (user-pending): login/register screen, profile badges + editable bio, "Suscripción de Moderación" toggle with its terms, quick-report button in feed.