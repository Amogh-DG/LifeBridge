# LIFEBridge AI

**Turn a messy emergency report into a draft triage, next steps and a report you can share.**

Built with React, TypeScript, Tailwind CSS and the Gemini API (model: **Gemini 3.8 Flash**, `gemini-3.8-flash`), plus one Vercel function. English and Hindi.

> [!WARNING]
> **This is a prototype, not an emergency service.** In an emergency, call **112**. AI output can be wrong.

![Home page](docs/screenshot-home.png)

## Contents

- [Chosen vertical](#chosen-vertical)
- [Try it in 60 seconds](#try-it-in-60-seconds)
- [Evaluation map](#evaluation-map)
- [Why](#why)
- [Approach and logic](#approach-and-logic)
- [Features](#features)
- [Quick start](#quick-start)
- [How it works](#how-it-works)
- [Trust, safety and privacy](#trust-safety-and-privacy)
- [Contacts](#contacts)
- [Project structure](#project-structure)
- [Deploy](#deploy)
- [Assumptions](#assumptions)
- [Limitations](#limitations)
- [Roadmap](#roadmap)

## Chosen vertical

**Turning Real-World Crises into Action:** a Gemini-powered bridge between people facing an emergency and the resources that can help them.

| Key feature | How it is met |
|---|---|
| Smart input | Typed text, photo or screenshot, voice recording, audio file or browser dictation |
| AI analysis | Gemini identifies the incident, its urgency, risks and people at risk |
| Action planner | Steps for the next 5 minutes and next hour, and what not to do |
| Resource connection | National government helplines with their sources. NGOs and shelters are not listed yet |
| Smart reporting | A structured report to copy, share or print, and a 112 call script |
| Multilingual support | Hindi, English and mixed reports, with an English and Hindi interface |

## Try it in 60 seconds

1. Open the site (or run it, see [Quick start](#quick-start)). The report tool is the first thing on screen.
2. Type `Water is rising near the school, children are on the stairs` and press **Analyse with Gemini**. This needs a site key or your own.
3. Under **Correct what was read**, fix a place or a person and press **Update plan**.
4. Scroll to **Report preview**. Tick **Leave out exact location**, then copy it as WhatsApp text.
5. Read the **What to say on 112** script, in English and Hindi.
6. No key? Pick the flooded street sample and press an underlined phrase to see which fact came from it.
7. Switch to **हिन्दी** in the header.

## Evaluation map

| Criterion | What to look at | Checked by |
|---|---|---|
| Code quality | Strict ESLint (sonarjs, jsx-a11y, no type assertions), Prettier, knip, jscpd: [`eslint.config.js`](eslint.config.js) | `npm run check` |
| Security | Key kept on the server, `zod` validation, `405` for other methods: [`api/analyse.ts`](api/analyse.ts). Headers: [`vercel.json`](vercel.json) | [`api.test.mjs`](tests/api.test.mjs), [`browser.py`](tests/browser.py) under the same Content-Security-Policy |
| Efficiency | One model call per report, no database, static site plus one function | Build output |
| Testing | Unit tests with coverage thresholds: [`vitest.config.ts`](vitest.config.ts). Browser tests: [`tests/browser.py`](tests/browser.py) | [CI workflow](.github/workflows/ci.yml) |
| Accessibility | WCAG 2.2 AA rules by axe-core and no sideways scroll, at 390px and 1440px, light and dark, English and Hindi | [`browser.py`](tests/browser.py) |
| Problem statement alignment | Messy text, photo and voice become urgency, actions, sourced contacts and a shareable report: [`src/lib/live.ts`](src/lib/live.ts), [`src/sections/`](src/sections) | [`live.test.mjs`](tests/live.test.mjs), [`client.test.mjs`](tests/client.test.mjs) |

## Why

- Reports arrive as texts, voice notes, screenshots and forwards, in Hindi, English or both.
- It is hard to tell which one needs help first.
- People are unsure who to contact, or whether a number is real.

## Approach and logic

The model reads the report; fixed rules in code decide what the user is shown. The assistant's answer changes with the context:

| Context | What happens |
|---|---|
| Language of the report | The answer is written in the same language: English, Hindi or a mix |
| No photo or audio attached | "Observed in media" is left empty, so nothing is presented as seen |
| Kind of incident | The model picks resource categories, and contacts for them come from our list |
| Any live report | 112 is always included |
| Urgency is critical | The result appears at once, without animation |
| First aid is suggested | It is limited to widely accepted basics, not a diagnosis |
| A forwarded or viral message | It is treated as unverified, and the advice is not to forward it |
| A quote that is not in the report | The quote is dropped, so nothing is highlighted falsely |
| The answer has the wrong shape | An error and a 112 reminder are shown instead of a result |

## Features

- **Report tool first:** type, dictate, record or attach; the explainer pages sit behind it.
- **Structured result:** urgency, observed and reported facts, gaps, next steps and a "Do NOT do" list.
- **Corrections:** edit the incident, places and people, then update the plan. Your facts replace the model's.
- **Mismatch warning:** flagged when the typed text and the media disagree.
- **Voice:** record in the browser, play it back or delete it, or dictate into the text box.
- **112 call script** in English and Hindi.
- **Share safely:** WhatsApp text, Markdown or PDF, with options to leave out the location and names.
- **Four prepared samples**, labelled "Sample output", that work without a key.
- **Accessible:** keyboard friendly, light and dark themes, reduced motion support.

![Front page](docs/screenshot-home.png)

![A sample brief](docs/screenshot-demo.png)

## Quick start

Needs **Node 24**.

```bash
git clone https://github.com/Amogh-DG/LifeBridge.git
cd LifeBridge
npm install
npm run dev      # http://localhost:5173
```

For live mode, get a free API key at [Google AI Studio](https://aistudio.google.com/apikey) and paste it into the page. `npm run dev` does not run the server function; use `vercel dev` for that.

| Command | What it does |
|---|---|
| `npm run dev` | Start the development server |
| `npm test` | Unit tests with coverage |
| `npm run lint` | ESLint, strict |
| `npm run format` | Format the code with Prettier |
| `npm run build` | Lint, tests, type check, then build to `dist/` |
| `npm run test:browser` | Browser checks on the build. Needs Python: `pip install -r tests/requirements.txt` and `playwright install chromium` |
| `npm run check` | Every gate: format, unused code, copies, build and browser checks |

GitHub Actions runs `npm run check` on every push.

## How it works

Each report is one `generateContent` call. With your own key the browser calls Gemini directly. Without one, [`api/analyse.ts`](api/analyse.ts) calls it with the site's key. The model name is one constant in [`src/lib/request.ts`](src/lib/request.ts) (`gemini-3.8-flash`).

```text
text / photo / audio  →  Gemini (fixed schema)  →  validate and filter  →  brief + contacts from contacts.json
```

- **Schema** ([`src/lib/live.ts`](src/lib/live.ts)): one `zod` definition is both what Gemini is asked for and what is accepted back.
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
- Your own API key stays in memory. It is never stored, logged or put in a URL, and is gone on reload.
- With your key, your report goes **from your browser to Google**. Without it, it passes **through the site's server** first, which stores and logs nothing. Browser dictation may send audio to your **browser vendor**.
- Recordings stay in the tab until you press Analyse.
- Leaving out the location or names hides the words that were found. Read the report before sending it.
- No database, analytics or cookies. Fonts load from Google Fonts.
- The server function takes only a report, checks the calling site and size, and limits each address to 5 requests a minute. This limit is per server instance.
- Any script on the page could read your key while the tab is open. Use a key you can revoke.

## Contacts

National numbers, each with its government source, checked on 2026-12-13.

| Number | Service | Source |
|---|---|---|
| 112 | Emergency Response Support System (police, fire, medical, disaster) | [112.gov.in](https://112.gov.in/about) |
| 1098 | Child Helpline | [PIB](https://www.pib.gov.in/PressReleasePage.aspx?PRID=1933794&reg=3&lang=2) |
| 181 | Women Helpline | [wcd.gov.in](https://wcd.gov.in/women/help) |
| 1930 | Cyber Fraud Helpline | [PIB](https://www.pib.gov.in/PressReleasePage.aspx?PRID=1814120&reg=48&lang=2) |
| 14416 | Tele-MANAS mental health | [PIB](https://www.pib.gov.in/PressReleasePage.aspx?PRID=1866498&reg=48&lang=2) |

## Project structure

```text
api/            server function that holds the site's key
src/
  sections/     page sections, including the demo, live mode and report
  components/   shared interface parts
  lib/          Gemini call, validation, filtering, report text
  data/         samples and contacts
  i18n/         every interface string, English and Hindi
tests/          unit tests (run by the build) and browser checks
docs/           design system and screenshots
public/         icon and social preview image
```

Design tokens and layout rules: [`docs/design-system.md`](docs/design-system.md).

## Deploy

On [Vercel](https://vercel.com): **Add New → Project**, import the repository and keep the detected settings (framework **Vite**, output `dist`). To let visitors use live mode without a key, add `GEMINI_API_KEY` under **Settings → Environment Variables** and redeploy. Never prefix it with `VITE_`. Cap the key's quota in Google and add a Vercel Firewall rate limit before sharing the site widely. The social preview image uses the production domain automatically.

## Assumptions

- The person can reach 112. This tool supports that call and never replaces it.
- Users are in India: 112 is the emergency number, and reports are in English, Hindi or both.
- A responder or bystander checks the output before acting on it.
- The user has a network connection. Live mode does not work offline.
- The site owner supplies and verifies every contact.

## Limitations

- It contacts nobody and sends no help.
- It gives no medical advice or diagnosis.
- No food relief number is listed.
- Hindi text and safety advice have not had human review.
- Uploads are limited to 3 MB through the server, 14 MB with your own key. Browser dictation depends on the browser.

## Roadmap

- [ ] Human review of Hindi text and safety advice
- [ ] Responder dashboard
- [ ] Map view of reported locations
