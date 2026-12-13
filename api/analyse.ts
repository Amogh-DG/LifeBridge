// Vercel function for visitors without their own key. The key is read here and never sent to the browser.
// It accepts only a report, never a prompt, so it cannot be used as a general Gemini proxy.
// No report or key is logged or stored; only Google's error status is logged.
import * as z from 'zod';
import book from '../src/data/contacts.json' with { type: 'json' };
import { AUDIO_TYPES, ENDPOINT, IMAGE_TYPES, MAX_TEXT, geminiRequest, type Report } from '../src/lib/request.js';

declare const process: { env: Record<string, string | undefined> };

const MAX_BODY = 4_500_000; // Vercel rejects larger function requests anyway.
const PER_MINUTE = 5;

// shortcut: counted per server instance, so it only slows abuse down. Add a Vercel Firewall rate limit
// rule and a quota cap on the Google key before sharing the site widely.
const recent = new Map<string, number[]>();
function tooMany(ip: string) {
  const now = Date.now();
  if (recent.size > 1000) recent.clear();
  const times = (recent.get(ip) ?? []).filter((t) => now - t < 60_000);
  if (times.length >= PER_MINUTE) return true;
  recent.set(ip, [...times, now]);
  return false;
}

const media = (types: string[]) => z.object({ mimeType: z.enum(types), data: z.string().regex(/^[A-Za-z0-9+/]+=*$/) });
const fact = z.string().max(200);
const facts = z.object({
  incidentType: fact,
  locationClues: z.array(fact).max(20),
  peopleAtRisk: z.array(fact).max(20),
});
// Only these fields are read; anything else a caller adds is dropped.
const reportBody = z
  .object({
    text: z
      .string()
      .max(MAX_TEXT)
      .transform((t) => t.trim()),
    image: media(IMAGE_TYPES).optional(),
    audio: media(AUDIO_TYPES).optional(),
    confirmed: facts.optional(),
  })
  .refine((r) => r.text || r.image || r.audio);
const googleReply = z.object({ candidates: z.unknown() });

const reply = (status: number, body: object = {}) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

const notAllowed = () => Response.json({}, { status: 405, headers: { Allow: 'POST', 'Cache-Control': 'no-store' } });
export const GET = notAllowed;
export const HEAD = notAllowed;
export const PUT = notAllowed;
export const PATCH = notAllowed;
export const DELETE = notAllowed;
export const OPTIONS = notAllowed;

export async function POST(request: Request) {
  // Stops other websites from calling this. A script can fake it, hence the limit below.
  const origin = request.headers.get('origin');
  // Compared as text: `new URL` throws on the value "null" that sandboxed pages send.
  if (origin?.replace(/^https?:\/\//, '') !== request.headers.get('host')) return reply(403);
  const key = process.env.GEMINI_API_KEY;
  if (!key) return reply(503);
  if (tooMany(request.headers.get('x-forwarded-for')?.split(',')[0] ?? 'unknown')) return reply(429);

  const raw = await request.text();
  if (raw.length > MAX_BODY) return reply(413);
  let report: Report;
  try {
    report = reportBody.parse(JSON.parse(raw));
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
    if (!upstream.ok) {
      console.error('gemini status', upstream.status);
      return reply(upstream.status === 429 ? 429 : 502);
    }
    const { candidates } = googleReply.parse(await upstream.json());
    return reply(200, { candidates });
  } catch {
    return reply(502);
  }
}
