import * as z from 'zod/mini';
import book from '../data/contacts.json';
import type { Scenario } from '../data/scenarios';
import { applyFacts, toScenario } from './live';
import {
  AUDIO_TYPES,
  ENDPOINT,
  IMAGE_TYPES,
  MAX_TEXT,
  geminiRequest,
  type Facts,
  type Media,
  type Report,
} from './request';

export { AUDIO_TYPES, IMAGE_TYPES, MAX_TEXT };
const TIMEOUT_MS = 60_000;
// Inline requests are capped at 20 MB and base64 adds a third.
const MAX_FILE_BYTES = 14 * 1024 * 1024;
// Through our own server the whole request must stay under Vercel's 4.5 MB.
const MAX_SHARED_BYTES = 3 * 1024 * 1024;

export type ErrorKind =
  'noKey' | 'noInput' | 'tooLong' | 'tooBig' | 'fileType' | 'badKey' | 'quota' | 'network' | 'server' | 'badAnswer';
export class LiveError extends Error {
  kind: ErrorKind;
  constructor(kind: ErrorKind) {
    super(kind);
    this.kind = kind;
  }
}

// Browsers name some types differently from the API.
const rename: Record<string, string> = {
  'audio/x-wav': 'audio/wav',
  'audio/x-m4a': 'audio/m4a',
  'audio/mp4': 'audio/m4a',
  'audio/x-aac': 'audio/aac',
  'audio/x-flac': 'audio/flac',
};
const byEnding: Record<string, string> = {
  heic: 'image/heic',
  heif: 'image/heif',
  m4a: 'audio/m4a',
  opus: 'audio/opus',
  flac: 'audio/flac',
  aiff: 'audio/aiff',
};

function inline(file: File, allowed: string[]) {
  const mimeType = file.type
    ? (rename[file.type] ?? file.type)
    : byEnding[file.name.slice(file.name.lastIndexOf('.') + 1).toLowerCase()];
  if (!allowed.includes(mimeType)) throw new LiveError('fileType');
  return new Promise<Media>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve({ mimeType, data: String(reader.result).split(',')[1] });
    reader.onerror = () => reject(new LiveError('fileType'));
    reader.readAsDataURL(file);
  });
}

export type Input = { key: string; text: string; image: File | null; audio: File | null; confirmed?: Facts };
// Only the parts of a reply that are read. Anything missing or mistyped is left out.
const part = z.object({ text: z.optional(z.string()), thought: z.optional(z.boolean()) });
const answerBody = z.object({
  candidates: z.tuple([z.object({ content: z.object({ parts: z.array(part) }) })], z.unknown()),
});
const errorBody = z.object({ error: z.object({ details: z.array(z.object({ reason: z.optional(z.string()) })) }) });

// Checks the input, then reads the files.
async function buildReport(
  { key, text, image, audio, confirmed }: Input,
  onStage: (stage: number) => void,
): Promise<Report> {
  const own = key.trim();
  const typed = text.trim();
  if (!typed && !image && !audio) throw new LiveError('noInput');
  // Dictation can pass the text box limit. Say so instead of dropping the end.
  if (!own && typed.length > MAX_TEXT) throw new LiveError('tooLong');
  if ((image?.size ?? 0) + (audio?.size ?? 0) > (own ? MAX_FILE_BYTES : MAX_SHARED_BYTES))
    throw new LiveError('tooBig');
  onStage(0);
  return {
    text: typed,
    image: image ? await inline(image, IMAGE_TYPES) : undefined,
    audio: audio ? await inline(audio, AUDIO_TYPES) : undefined,
    confirmed,
  };
}

// With the visitor's own key the report goes straight to Google, and the key only into a request header.
// Without one it goes to /api/analyse, which holds the site owner's key.
async function send(own: string, report: Report, signal: AbortSignal) {
  // One controller for both the timeout and Cancel: AbortSignal.any is missing before Safari 17.4.
  const abort = new AbortController();
  const stop = () => abort.abort();
  const timer = setTimeout(stop, TIMEOUT_MS);
  signal.addEventListener('abort', stop);
  if (signal.aborted) stop();
  try {
    const response = await fetch(own ? ENDPOINT : '/api/analyse', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(own && { 'x-goog-api-key': own }) },
      signal: abort.signal,
      referrerPolicy: own ? 'no-referrer' : 'same-origin',
      body: JSON.stringify(own ? geminiRequest(report, Object.keys(book)) : report),
    });
    const body: unknown = await response.json().catch(() => ({}));
    return { status: response.status, body };
  } catch {
    // Also reached when the key holds characters a header cannot carry.
    throw new LiveError('network');
  } finally {
    clearTimeout(timer);
    signal.removeEventListener('abort', stop);
  }
}

function failureKind(own: string, status: number, body: unknown): ErrorKind {
  // No server key, or no server at all (plain Vite): the visitor needs their own.
  if (!own && [404, 405, 503].includes(status)) return 'noKey';
  if (!own && status === 413) return 'tooBig';
  const reason = errorBody.safeParse(body).data?.error.details.find((d) => d.reason)?.reason;
  if ((own && (status === 401 || status === 403)) || reason === 'API_KEY_INVALID') return 'badKey';
  return status === 429 ? 'quota' : 'server';
}

function readAnswer(body: unknown, report: Report): Scenario {
  const categories = Object.keys(book);
  try {
    const answer = answerBody
      .parse(body)
      .candidates[0].content.parts.filter((p) => !p.thought)
      .map((p) => p.text ?? '')
      .join('');
    const sent = { text: report.text, hasImage: !!report.image, hasAudio: !!report.audio };
    const scenario = toScenario(JSON.parse(answer), sent, categories);
    return report.confirmed ? applyFacts(scenario, report.confirmed) : scenario;
  } catch {
    throw new LiveError('badAnswer');
  }
}

export async function analyse(input: Input, onStage: (stage: number) => void, signal: AbortSignal): Promise<Scenario> {
  const own = input.key.trim();
  const report = await buildReport(input, onStage);
  onStage(1);
  const { status, body } = await send(own, report, signal);
  if (status !== 200) throw new LiveError(failureKind(own, status, body));
  onStage(2);
  return readAnswer(body, report);
}
