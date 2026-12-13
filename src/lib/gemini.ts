import * as z from 'zod/mini';
import book from '../data/contacts.json';
import type { Scenario } from '../data/scenarios';
import { applyRules } from './fallback';
import { applyFacts, toScenario } from './live';
import { AUDIO_TYPES, IMAGE_TYPES, MAX_TEXT, type Facts, type Media, type Report } from './request';

export { AUDIO_TYPES, IMAGE_TYPES, MAX_TEXT };
const TIMEOUT_MS = 60_000;
// The whole request must stay under Vercel's 4.5 MB.
const MAX_BYTES = 3 * 1024 * 1024;

export type ErrorKind =
  'unavailable' | 'noInput' | 'tooLong' | 'tooBig' | 'fileType' | 'quota' | 'network' | 'server' | 'badAnswer';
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

export type Input = { text: string; image: File | null; audio: File | null; confirmed?: Facts };
// Only the parts of a reply that are read. Anything missing or mistyped is left out.
const part = z.object({ text: z.optional(z.string()), thought: z.optional(z.boolean()) });
const answerBody = z.object({
  candidates: z.tuple([z.object({ content: z.object({ parts: z.array(part) }) })], z.unknown()),
});

const spoken = z.object({ transcript: z.string() });

// Checks the input, then reads the files.
async function buildReport(
  { text, image, audio, confirmed }: Input,
  onStage: (stage: number) => void,
): Promise<Report> {
  const typed = text.trim();
  if (!typed && !image && !audio) throw new LiveError('noInput');
  // Dictation can pass the text box limit. Say so instead of dropping the end.
  if (typed.length > MAX_TEXT) throw new LiveError('tooLong');
  if ((image?.size ?? 0) + (audio?.size ?? 0) > MAX_BYTES) throw new LiveError('tooBig');
  onStage(0);
  return {
    text: typed,
    image: image ? await inline(image, IMAGE_TYPES) : undefined,
    audio: audio ? await inline(audio, AUDIO_TYPES) : undefined,
    confirmed,
  };
}

// Every report goes to our own function, which holds the only key.
async function send(report: Report, signal: AbortSignal) {
  // One controller for both the timeout and Cancel: AbortSignal.any is missing before Safari 17.4.
  const abort = new AbortController();
  const stop = () => abort.abort();
  const timer = setTimeout(stop, TIMEOUT_MS);
  signal.addEventListener('abort', stop);
  if (signal.aborted) stop();
  try {
    const response = await fetch('/api/analyse', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: abort.signal,
      body: JSON.stringify(report),
    });
    const body: unknown = await response.json().catch(() => ({}));
    return { status: response.status, body };
  } catch {
    // Offline, timed out or cancelled.
    throw new LiveError('network');
  } finally {
    clearTimeout(timer);
    signal.removeEventListener('abort', stop);
  }
}

function failureKind(status: number): ErrorKind {
  // No server key, or no server at all (plain Vite).
  if ([404, 405, 503].includes(status)) return 'unavailable';
  if (status === 413) return 'tooBig';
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
    const raw: unknown = JSON.parse(answer);
    const read = toScenario(raw, sent, categories);
    // The typed words and the recording's: either can hold the warning.
    const scenario = applyRules(read, `${report.text}\n${spoken.parse(raw).transcript}`);
    return report.confirmed ? applyFacts(scenario, report.confirmed) : scenario;
  } catch {
    throw new LiveError('badAnswer');
  }
}

export async function analyse(input: Input, onStage: (stage: number) => void, signal: AbortSignal): Promise<Scenario> {
  const report = await buildReport(input, onStage);
  onStage(1);
  const { status, body } = await send(report, signal);
  if (status !== 200) throw new LiveError(failureKind(status));
  onStage(2);
  return readAnswer(body, report);
}
