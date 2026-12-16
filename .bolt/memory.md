# Project memory

## Product intent & audience

- CreatorJiyū: dark-mode social platform for creators centered on creative freedom and transparent moderation. Phase 1 is a front-end simulation with client-side (browser-stored) sample data — no backend.
- Audience: creators and moderation-role users; UI fully in Spanish.
- Phase 1 scope: navigation, simulated role switcher, welcome modal with Terms, interactive feed, shorts, chats, notifications, profile, downloads.

## Brand personality & voice

- Freedom-oriented, creator-first, transparent about moderation (appeals, public logs).
- Spanish-language UI; tone is modern, direct, slightly playful (e.g. "Rango Supremo").

## Visual design & UX direction

- Permanent dark theme; emerald-green accent color; clean typography; subtle entrance animations on cards and notifications.
- lucide-react icons only; Tailwind + shadcn/ui components; no extra UI/icon packages.
- Fixed sidebar on desktop, dropdown menu on mobile; role switcher pinned at top.
- Interactions: TikTok-style vertical scroll for shorts, comment threads with attached images, 10-sticker palette in feed/shorts/chats, download menus per card (media file, comments as .txt or styled .png).
- Notification badge for unread count; filters + "mark all as read".

## Decisions, constraints & rationale

- Simulated role switcher (Creador/Rango Supremo, Admin, Moderador de Cola Suscrito, Usuario Regular) gates visibility: Regular sees moderation queues locked; Admin/Creador see all 4 queues; Moderador only assigned ones. Role persisted in browser.
- Welcome modal shows transparent moderation T&C; "don't show again" flag saved in browser; re-viewable from profile.
- Subscribe/Unsubscribe state persisted per user in browser.
- All state (role, subscriptions, terms acceptance, notifications) stored client-side (localStorage) — appropriate for Phase 1 simulation.
- Next.js App Router: client components using hooks must carry "use client" (per `.bolt/prompt`); JSX + Tailwind + shadcn/ui + lucide-react stack; real stock images used for feed/profiles.
- Moderation has 4 queue channels.

## Open questions & assumptions

- Backend/auth, real persistence, and actual file storage are deferred to later phases; current auth/state is simulated.
- Exact moderation queue channel names/behaviors beyond visibility gating not yet specified.
- Sticker set (10 items) fixed for now; may need user input on branding/custom stickers.
- Accessibility requirements (contrast of emerald on dark, keyboard nav) not yet validated.