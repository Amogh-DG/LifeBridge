// The one Gemini request. api/analyse.ts sends it; the browser shares only the limits and types.
// Relative imports end in .js because the server function runs as plain Node modules.
import { analysisSchema } from './live.js';
import { SYSTEM_PROMPT } from './prompts.js';

// Change the model here only. Stable Flash model, checked against the API docs on 2026-12-13.
const GEMINI_MODEL = 'gemini-3.8-flash';
export const ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;
// Longest report the shared server function accepts.
export const MAX_TEXT = 5_000;
export const IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/heic', 'image/heif'];
export const AUDIO_TYPES = [
  'audio/wav',
  'audio/mp3',
  'audio/mpeg',
  'audio/aiff',
  'audio/aac',
  'audio/ogg',
  'audio/flac',
  'audio/m4a',
  'audio/webm',
  'audio/opus',
];

export type Media = { mimeType: string; data: string };
// What the person has checked and corrected. It wins over the model.
export type Facts = { incidentType: string; locationClues: string[]; peopleAtRisk: string[] };
export type Report = { text: string; image?: Media; audio?: Media; confirmed?: Facts };

export function geminiRequest({ text, image, audio, confirmed }: Report, categories: string[]) {
  const parts: object[] = [{ text: text ? `Typed report:\n${text}` : 'No typed text. Use the attached media.' }];
  if (image) parts.push({ inlineData: image });
  if (audio) parts.push({ inlineData: audio });
  if (confirmed)
    parts.push({
      text: `Facts confirmed by the user. They override the report where the two differ; plan around them:\n${JSON.stringify(confirmed)}`,
    });
  return {
    systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
    contents: [{ role: 'user', parts }],
    // Newer models ignore temperature; it is kept low for any model that reads it.
    generationConfig: {
      temperature: 0.2,
      responseMimeType: 'application/json',
      responseJsonSchema: analysisSchema(categories),
    },
  };
}
