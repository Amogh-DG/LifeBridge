import book from '../data/contacts.json';
import type { Scenario } from '../data/scenarios';
import { toScenario } from './live';
import { AUDIO_TYPES, ENDPOINT, IMAGE_TYPES, geminiRequest, type Media } from './request';

export { AUDIO_TYPES, IMAGE_TYPES };
const TIMEOUT_MS = 60_000;
// Inline requests are capped at 20 MB and base64 adds a third.
const MAX_FILE_BYTES = 14 * 1024 * 1024;
// Through our own server the whole request must stay under Vercel's 4.5 MB.
const MAX_SHARED_BYTES = 3 * 1024 * 1024;

export type ErrorKind = 'noKey' | 'noInput' | 'tooBig' | 'fileType' | 'badKey' | 'quota' | 'network' | 'server' | 'badAnswer';
export class LiveError extends Error {
  kind: ErrorKind;
  constructor(kind: ErrorKind) {
    super(kind);
    this.kind = kind;
  }
}

// Browsers name some types differently from the API.
const rename: Record<string, string> = { 'audio/x-wav': 'audio/wav', 'audio/x-m4a': 'audio/m4a', 'audio/mp4': 'audio/m4a', 'audio/x-aac': 'audio/aac', 'audio/x-flac': 'audio/flac' };
const byEnding: Record<string, string> = { heic: 'image/heic', heif: 'image/heif', m4a: 'audio/m4a', opus: 'audio/opus', flac: 'audio/flac', aiff: 'audio/aiff' };

function inline(file: File, allowed: string[]) {
  const mimeType = file.type ? (rename[file.type] ?? file.type) : byEnding[file.name.split('.').pop()!.toLowerCase()];
  if (!allowed.includes(mimeType)) throw new LiveError('fileType');
  return new Promise<Media>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve({ mimeType, data: String(reader.result).split(',')[1] });
    reader.onerror = () => reject(new LiveError('fileType'));
    reader.readAsDataURL(file);
  });
}

type Input = { key: string; text: string; image: File | null; audio: File | null };
type Reply = {
  candidates?: { content?: { parts?: { text?: string; thought?: boolean }[] } }[];
  error?: { details?: { reason?: string }[] };
};

// With the visitor's own key the report goes straight to Google, and the key only into a request header.
// Without one it goes to /api/analyse, which holds the site owner's key.
export async function analyse({ key, text, image, audio }: Input, onStage: (stage: number) => void, signal: AbortSignal): Promise<Scenario> {
  const own = key.trim();
  const typed = text.trim();
  if (!typed && !image && !audio) throw new LiveError('noInput');
  if ((image?.size ?? 0) + (audio?.size ?? 0) > (own ? MAX_FILE_BYTES : MAX_SHARED_BYTES)) throw new LiveError('tooBig');

  onStage(0);
  const report = {
    text: typed,
    image: image ? await inline(image, IMAGE_TYPES) : undefined,
    audio: audio ? await inline(audio, AUDIO_TYPES) : undefined,
  };
  const categories = Object.keys(book);

  onStage(1);
  // One controller for both the timeout and Cancel: AbortSignal.any is missing before Safari 17.4.
  const abort = new AbortController();
  const stop = () => abort.abort();
  const timer = setTimeout(stop, TIMEOUT_MS);
  signal.addEventListener('abort', stop);
  if (signal.aborted) stop();
  let status: number;
  let body: Reply;
  try {
    const response = await fetch(own ? ENDPOINT : '/api/analyse', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(own && { 'x-goog-api-key': own }) },
      signal: abort.signal,
      referrerPolicy: own ? 'no-referrer' : 'same-origin',
      body: JSON.stringify(own ? geminiRequest(report, categories) : report),
    });
    status = response.status;
    body = await response.json().catch(() => ({}));
  } catch {
    // Also reached when the key holds characters a header cannot carry.
    throw new LiveError('network');
  } finally {
    clearTimeout(timer);
    signal.removeEventListener('abort', stop);
  }
  if (status !== 200) {
    // No server key, or no server at all (plain Vite): the visitor needs their own.
    if (!own && [404, 405, 503].includes(status)) throw new LiveError('noKey');
    if (!own && status === 413) throw new LiveError('tooBig');
    const reason = body.error?.details?.find((d) => d.reason)?.reason;
    if ((own && (status === 401 || status === 403)) || reason === 'API_KEY_INVALID') throw new LiveError('badKey');
    throw new LiveError(status === 429 ? 'quota' : 'server');
  }

  onStage(2);
  try {
    const answer = body.candidates![0].content!.parts!.filter((p) => !p.thought).map((p) => p.text ?? '').join('');
    return toScenario(JSON.parse(answer), { text: typed, hasImage: !!image, hasAudio: !!audio }, categories);
  } catch {
    throw new LiveError('badAnswer');
  }
}
