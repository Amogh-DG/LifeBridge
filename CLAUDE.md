# LIFEBridge AI

A frontend-only website (no backend) that shows how Gemini turns messy emergency reports (text, photo, Hindi/English voice) into structured triage, action plans, verified resource routing and shareable reports.

## Stack

Vite + React + TypeScript + Tailwind + Framer Motion + Lucide icons. Deploys on Vercel.

## Missing data

Do not invent substitutes for missing data, copy, media or contacts. Ask or wait. The owner verifies and adds contacts from official sources. Never fill numbers from memory.

## Demo rules

- Gemini runs as prepared samples plus an optional live mode with the user's own API key. The key stays in memory only: never logged, never persisted. A "Get a free key" link to Google AI Studio sits beside the field.
- Label every prepared sample "Sample output" until it is replaced with real Gemini output.
- Samples are text and voice transcripts only. Add photos only if the owner supplies ones they have rights to.
- Voice: feature-detect speech recognition. If unsupported, say so clearly and fall back to typing. Live mode also accepts an audio file upload.
- Hindi strings need human review before release.

## Hard rules

1. Never invent phone numbers, addresses or organisations. Contacts come only from `src/data/contacts.json`, each with a `sourceUrl` and `lastVerified` field. If a contact is unverified, mark it "verify before use".
2. AI output is always labelled "AI-generated, not confirmed". Keep "Observed in media" separate from "Reported by user".
3. A sticky "Emergency? Call 112" button is visible on every screen.
4. Use only colours, fonts and spacing from `design-system/MASTER.md`. No new hex values.
5. Mobile-first (test at 375px). Respect `prefers-reduced-motion`. Keyboard accessible. WCAG AA contrast.
6. Every UI string lives in `src/i18n` (English and Hindi). No hardcoded text in components.
