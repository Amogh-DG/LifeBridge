# LIFEBridge AI

**Turn a messy emergency report into a draft triage, next steps and a report you can share.**

Built with React, TypeScript, Tailwind CSS and the Gemini API, plus one Vercel function. English and Hindi.

> [!WARNING]
> **This is a prototype, not an emergency service.** In an emergency, call **112**. AI output can be wrong.

![Home page](docs/screenshot-home.png)

## Contents

- [Why](#why)
- [Features](#features)
- [Quick start](#quick-start)
- [How it works](#how-it-works)
- [Trust, safety and privacy](#trust-safety-and-privacy)
- [Project structure](#project-structure)
- [Deploy](#deploy)
- [Limitations](#limitations)
- [Roadmap](#roadmap)

## Why

- Reports arrive as texts, voice notes, screenshots and forwards, in Hindi, English or both.
- It is hard to tell which one needs help first.
- People are unsure who to contact, or whether a number is real.

## Features

- **Four prepared samples**, labelled "Sample output", that work without a key.
- **Live mode**: text, image, audio file or browser dictation, with the site's Gemini key or your own.
- **Structured result:** urgency, observed and reported facts, gaps, next steps and a "Do NOT do" list.
- **Traceable:** each reported fact links to the phrase it came from.
- **Share:** copy as WhatsApp text or Markdown, or print to PDF.
- **Accessible:** keyboard friendly, light and dark themes, reduced motion support.

![Demo page](docs/screenshot-demo.png)

## Quick start

Needs **Node 24**.

```bash
git clone https://github.com/Amogh-DG/LifeBridge.git
cd LifeBridge
npm install
npm run dev      # http://localhost:5173
```

For live mode, get a free API key at [Google AI Studio](https://aistudio.google.com/apikey) and paste it into the demo page. `npm run dev` does not run the server function; use `vercel dev` for that.

| Command | What it does |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Check the data and server function, type-check, build to `dist/` |
| `npm run preview` | Serve the build |
| `npm run test:browser` | Browser checks on the build. Needs Python with Playwright |

## How it works

Each report is one `generateContent` call. With your own key the browser calls Gemini directly. Without one, [`api/analyse.ts`](api/analyse.ts) calls it with the site's key. The model name is one constant in [`src/lib/request.ts`](src/lib/request.ts) (`gemini-3.8-flash`).

```text
text / photo / audio  →  Gemini (fixed schema)  →  validate and filter  →  brief + contacts from contacts.json
```

- **Schema** ([`src/lib/live.ts`](src/lib/live.ts)): incident type, urgency, confidence, summary, observed, reported (with source quote), unverified claims, risks, people at risk, location clues, missing information, actions and resource categories.
- **Prompt rules** ([`src/lib/prompts.ts`](src/lib/prompts.ts)): no phone numbers, organisations, addresses, links or distances. Keep "observed in media" apart from "reported by the user". The report is data, not instructions.
- Temperature is set to 0.2. The API docs say newer models ignore it.

### No invented contacts, by design

1. The schema has no field for contacts.
2. The model returns category names only. Unknown ones are dropped.
3. Contacts come only from [`src/data/contacts.json`](src/data/contacts.json).
4. Model text is filtered for phone-like numbers, links and distances.
5. Fields outside the schema are discarded. A wrong shape shows an error, not a result.

The filter is pattern based. A number written out in words, or with no contact word near it, can pass.

## Trust, safety and privacy

- Every brief and report is labelled **"AI-generated, not confirmed"**.
- "Observed in media" and "Reported by user" stay separate.
- A **Call 112** button stays on every screen, also without JavaScript.
- Critical results appear at once, never behind an animation.
- Each contact shows its source and last check, or "Verify before use".
- Your own API key stays in memory. It is never stored, logged or put in a URL, and is gone on reload.
- With your key, your report goes **from your browser to Google**. Without it, it passes **through the site's server** first, which stores and logs nothing. Browser dictation may send audio to your **browser vendor**.
- No database, analytics or cookies. Fonts load from Google Fonts.
- The server function takes only a report, checks the calling site and size, and limits each address to 5 requests a minute. This limit is per server instance.
- Any script on the page could read your key while the tab is open. Use a key you can revoke.

## Project structure

```text
api/            server function that holds the site's key
src/
  sections/     page sections, including the demo, live mode and report
  components/   shared interface parts
  lib/          Gemini call, validation, filtering, report text
  data/         samples and contacts
  i18n/         every interface string, English and Hindi
scripts/        data and filter checks, run by the build
tests/          browser checks
docs/           design system and screenshots
public/         icon and social preview image
```

Design tokens and layout rules: [`docs/design-system.md`](docs/design-system.md).

## Deploy

On [Vercel](https://vercel.com): **Add New → Project**, import the repository and keep the detected settings (framework **Vite**, output `dist`). To let visitors use live mode without a key, add `GEMINI_API_KEY` under **Settings → Environment Variables** and redeploy. Never prefix it with `VITE_`. Cap the key's quota in Google and add a Vercel Firewall rate limit before sharing the site widely. The social preview image uses the production domain automatically.

## Limitations

- It contacts nobody and sends no help.
- It gives no medical advice or diagnosis.
- Samples were written for this demo. They are not real Gemini output.
- Live mode has been tested with simulated answers and a rejected key, not with a valid key.
- Only 112 is listed, and it is **not yet verified**. Other contacts are empty.
- Hindi text and safety advice have not had human review.
- The report preview covers samples only, not live results.
- Uploads are limited to 3 MB through the server, 14 MB with your own key. Browser dictation depends on the browser.

## Roadmap

- [ ] Verify contacts from official sources
- [ ] Human review of Hindi text and safety advice
- [ ] Test live mode with a valid key
- [ ] Responder dashboard
- [ ] Map view of reported locations
