// Vercel function for visitors without their own key. The key is read here and never sent to the browser.
// It accepts only a report, never a prompt, so it cannot be used as a general Gemini proxy.
// Nothing is logged or stored.
import book from '../src/data/contacts.json' with { type: 'json' };
import { AUDIO_TYPES, ENDPOINT, IMAGE_TYPES, geminiRequest, type Media, type Report } from '../src/lib/request.js';

declare const process: { env: Record<string, string | undefined> };

const MAX_BODY = 4_500_000; // Vercel rejects larger function requests anyway.
const MAX_TEXT = 5_000;
const PER_MINUTE = 5;

// shortcut: counted per server instance, so it only slows abuse down. Add a Vercel Firewall rate limit
// rule and a quota cap on the Google key before sharing the site widely.
const recent = new Map<string, number[]>();
function tooMany(ip: string) {
  const now = Date.now();
  if (recent.size > 1000) recent.clear();
  const times = (recent.get(ip) ?? []).filter((t) => now - t < 60_000);
  recent.set(ip, [...times, now]);
  return times.length >= PER_MINUTE;
}

const media = (value: unknown, allowed: string[]): value is Media | undefined => {
  if (value === undefined) return true;
  const m = value as Media | null;
  return !!m && allowed.includes(m.mimeType) && typeof m.data === 'string' && /^[A-Za-z0-9+/]+=*$/.test(m.data);
};

const reply = (status: number, body: object = {}) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

export async function POST(request: Request) {
  // Stops other websites from calling this. A script can fake it, hence the limit below.
  const origin = request.headers.get('origin');
  if (!origin || new URL(origin).host !== request.headers.get('host')) return reply(403);
  const key = process.env.GEMINI_API_KEY;
  if (!key) return reply(503);
  if (tooMany(request.headers.get('x-forwarded-for')?.split(',')[0] ?? 'unknown')) return reply(429);

  const raw = await request.text();
  if (raw.length > MAX_BODY) return reply(413);
  let report: Report;
  try {
    const { text, image, audio } = JSON.parse(raw);
    if (typeof text !== 'string' || text.length > MAX_TEXT || !media(image, IMAGE_TYPES) || !media(audio, AUDIO_TYPES) || !(text.trim() || image || audio)) return reply(400);
    report = { text: text.trim(), image: image && { mimeType: image.mimeType, data: image.data }, audio: audio && { mimeType: audio.mimeType, data: audio.data } };
  } catch {
    return reply(400);
  }

  try {
    const upstream = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      signal: AbortSignal.timeout(55_000),
      body: JSON.stringify(geminiRequest(report, Object.keys(book))),
    });
    // Google's error text is not passed on: it describes the owner's key, not the visitor's report.
    if (!upstream.ok) return reply(upstream.status === 429 ? 429 : 502);
    const { candidates } = (await upstream.json()) as { candidates?: unknown };
    return reply(200, { candidates });
  } catch {
    return reply(502);
  }
}
