# Progress Tracker — Agent Instructions

## Plan Tracking

`plan.md` is the source of truth for build progress. After completing any step from the **Build Order** list:

1. Mark it done with ✅ in `plan.md`
2. Add a brief note in parentheses if the key file/detail is non-obvious

Do this immediately when the step is done — not at end of session.

# Testing and verification

Do not test the code implementation - ask the user to test and verify.

## Stack

- Astro + Vue islands
- Tailwind CSS v4
- Dexie.js (IndexedDB)
- JSZip
- Vite PWA plugin
- Hosting: Cloudflare Pages

## Dev Server

Launch config: `.claude/launch.json` → `"dev"` (port 4321, `npm run dev`)
