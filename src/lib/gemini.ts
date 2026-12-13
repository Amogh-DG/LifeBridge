import book from '../data/contacts.json';
import type { Scenario } from '../data/scenarios';
import { analysisSchema, toScenario } from './live';
import { SYSTEM_PROMPT } from './prompts';

// Change the model here only. Stable Flash model, checked against the API docs on 2026-12-13.
export const GEMINI_MODEL = 'gemini-3.8-flash';
const ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;
const TIMEOUT_MS = 60_000;
// Inline requests are capped at 20 MB and base64 adds a third.
const MAX_FILE_BYTES = 14 * 1024 * 1024;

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
export const IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/heic', 'image/heif'];
export const AUDIO_TYPES = ['audio/wav', 'audio/mp3', 'audio/mpeg', 'audio/aiff', 'audio/aac', 'audio/ogg', 'audio/flac', 'audio/m4a', 'audio/webm', 'audio/opus'];

const byEnding: Record<string, string> = { heic: 'image/heic', heif: 'image/heif', m4a: 'audio/m4a', opus: 'audio/opus', flac: 'audio/flac', aiff: 'audio/aiff' };

function inline(file: File, allowed: string[]) {
  const mimeType = file.type ? (rename[file.type] ?? file.type) : byEnding[file.name.split('.').pop()!.toLowerCase()];
  if (!allowed.includes(mimeType)) throw new LiveError('fileType');
  return new Promise<{ inlineData: { mimeType: string; data: string } }>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve({ inlineData: { mimeType, data: String(reader.result).split(',')[1] } });
    reader.onerror = () => reject(new LiveError('fileType'));
    reader.readAsDataURL(file);
  });
}

type Input = { key: string; text: string; image: File | null; audio: File | null };
type Reply = {
  candidates?: { content?: { parts?: { text?: string; thought?: boolean }[] } }[];
  error?: { details?: { reason?: string }[] };
};

// The key goes only into the request header: never the URL, storage or a log.
export async function analyse({ key, text, image, audio }: Input, onStage: (stage: number) => void, signal: AbortSignal): Promise<Scenario> {
  if (!key.trim()) throw new LiveError('noKey');
  if (!text.trim() && !image && !audio) throw new LiveError('noInput');
  if ((image?.size ?? 0) + (audio?.size ?? 0) > MAX_FILE_BYTES) throw new LiveError('tooBig');

  onStage(0);
  const parts: object[] = [{ text: text.trim() ? `Typed report:\n${text.trim()}` : 'No typed text. Use the attached media.' }];
  if (image) parts.push(await inline(image, IMAGE_TYPES));
  if (audio) parts.push(await inline(audio, AUDIO_TYPES));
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
    const response = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key.trim() },
      signal: abort.signal,
      referrerPolicy: 'no-referrer',
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents: [{ role: 'user', parts }],
        // Newer models ignore temperature; it is kept low for any model that reads it.
        generationConfig: { temperature: 0.2, responseMimeType: 'application/json', responseJsonSchema: analysisSchema(categories) },
      }),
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
    const reason = body.error?.details?.find((d) => d.reason)?.reason;
    if (status === 401 || status === 403 || reason === 'API_KEY_INVALID') throw new LiveError('badKey');
    throw new LiveError(status === 429 ? 'quota' : 'server');
  }

  onStage(2);
  try {
    const answer = body.candidates![0].content!.parts!.filter((p) => !p.thought).map((p) => p.text ?? '').join('');
    return toScenario(JSON.parse(answer), { text: text.trim(), hasImage: !!image, hasAudio: !!audio }, categories);
  } catch {
    throw new LiveError('badAnswer');
  }
}
