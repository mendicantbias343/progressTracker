# Progress Tracker PWA — Plan

## Stack

- **Framework:** Astro (static output) + Vue islands
- **Styling:** Tailwind CSS v4
- **Storage:** Dexie.js (IndexedDB wrapper)
- **Export:** JSZip
- **PWA:** Vite PWA plugin
- **Hosting:** Cloudflare Pages (free)

## Design Reference

Source of truth for all UI: `design-reference.html`

### Design tokens
| Token | Value |
|---|---|
| Brand color | Green (`brand-500` = `#22c55e`) — defined in `global.css` `@theme` |
| Surface color | Slate (`surface-900` = `#0f172a`) — defined in `global.css` `@theme` |
| Font | Inter (loaded via Google Fonts) |
| Default theme | Dark (`dark` class on `<html>`) with light mode support |

### Key UI patterns
| Pattern | Implementation |
|---|---|
| Bottom nav | 3 tabs: Home / Check-in / Settings — in `Layout.astro`, active tab via `activeNav` prop |
| Step indicator | Numbered circles (1-2-3) with line connectors, green when active/completed |
| Weight input | Large borderless number input with bottom-border accent, unit toggle pills |
| Measurements | Row layout: label left, input right, unit suffix |
| Photos | 3-col grid, 3:4 aspect ratio slots, camera icon placeholder |
| Cards | `bg-white dark:bg-surface-800 rounded-2xl border border-surface-200 dark:border-surface-700` |
| Primary button | `bg-brand-600 hover:bg-brand-700 text-white font-semibold py-3.5 rounded-xl` |
| Back button | `bg-surface-100 dark:bg-surface-700 text-surface-700 dark:text-surface-300` |

## Data Model

### Weekly Check-in

| Category | Fields |
|---|---|
| **Body weight** | Weight (kg), date |
| **Measurements (cm)** | Neck, Chest, Left Bicep, Right Bicep, Waist, Hips, Left Thigh, Right Thigh, Left Calf, Right Calf |
| **Progress photos** | Front, Side, Back (captured via device camera) |

## Storage

- IndexedDB via Dexie.js — stores JSON check-in data + photo blobs
- Photos stored as blobs inside IndexedDB — invisible to gallery/sync apps
- No server, no cloud — fully offline, fully private

## Pages

| Route | Astro page | Vue component |
|---|---|---|
| `/` | `src/pages/index.astro` | `HomeView.vue` |
| `/check-in` | `src/pages/check-in.astro` | `CheckInForm.vue` |
| `/check-in?id=N` | same `check-in.astro` | `CheckInDetail.vue` (reads `?id` from `window.location.search`) |
| `/settings` | `src/pages/settings.astro` | `SettingsView.vue` |

### Routing rules

- **No dynamic Astro routes** (`[id].astro` requires SSR or `getStaticPaths` — avoid both).
- Pass IDs/params via **query string** (`?id=N`). Vue components read them from `window.location.search` inside `onMounted`.
- All Astro pages are thin wrappers: `<Layout>` + one `<Component client:load />`. No logic in `.astro` files.
- Links from Vue components use plain `href` strings, e.g. `` `/check-in?id=${ci.id}` ``.

## Calendar Reminder

- Day + time selectors in settings
- "Add to Calendar" button uses `webcal://` or Google Calendar deep link
- No OAuth, no API — just a pre-filled calendar URL the user clicks once

## Camera

- HTML `<input type="file" accept="image/*" capture="environment">` opens device camera
- Photo read as blob and stored in IndexedDB
- No filesystem access, no permissions beyond the camera prompt

## PWA

- Standalone display mode
- Theme color + app icon
- Offline-capable via service worker caching all assets
- Install prompt support

## Build Order

1. ✅ Project scaffold (Astro + Vue + Tailwind + PWA config)
2. ✅ IndexedDB schema + Dexie setup (`src/lib/db.ts`)
3. ✅ Check-in form (weight → measurements → photos) (`src/components/CheckInForm.vue`)
4. ✅ Home page (check-in list) — big CTA, summary card, list with date chips (`src/components/HomeView.vue`)
5. ✅ View past check-in — weight card, measurements grid, photo grid, delete button (`src/components/CheckInDetail.vue`, route `/check-in?id=N`)
6. ✅ Settings page — dark mode toggle, export ZIP, calendar reminder, storage stats, danger zone (`src/components/SettingsView.vue`)
7. ✅ Export (JSON + photos as ZIP via JSZip) — in `SettingsView.vue`
8. ✅ Calendar reminder link — Google Calendar deep link with day + time selectors in `SettingsView.vue`
9. ✅ PWA polish (icons, splash, offline) — `public/icon-192.png` + `public/icon-512.png` generated; workbox caches all assets; dark-mode flash prevention in `Layout.astro`
