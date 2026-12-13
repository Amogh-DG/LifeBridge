// Shape, validation and safety filtering for a live Gemini answer. Pure, so scripts/check-data.mjs can test it.
import type { Scenario, Source } from '../data/scenarios.js';

type Schema = {
  type: 'object' | 'array' | 'string' | 'boolean';
  properties?: Record<string, Schema>;
  required?: string[];
  items?: Schema;
  enum?: string[];
};

const str: Schema = { type: 'string' };
const obj = (properties: Record<string, Schema>): Schema => ({ type: 'object', properties, required: Object.keys(properties) });
const list = (items: Schema): Schema => ({ type: 'array', items });
const pick = (...values: string[]): Schema => ({ type: 'string', enum: values });

export const analysisSchema = (categories: string[]) =>
  obj({
    language: pick('en', 'hi', 'hi-en'),
    title: str,
    transcript: str,
    incidentType: str,
    urgency: pick('critical', 'high', 'medium', 'low'),
    confidence: pick('low', 'medium', 'high'),
    summary: str,
    observed: list(obj({ text: str, source: pick('screenshot', 'voice') })),
    reported: list(obj({ text: str, quote: str, source: pick('text', 'voice', 'screenshot') })),
    unverifiedClaims: list(str),
    risks: list(str),
    peopleAtRisk: list(str),
    locationClues: list(str),
    missingInfo: list(str),
    firstAid: { type: 'boolean' },
    actions: obj({ next5Minutes: list(str), nextHour: list(str), doNot: list(str) }),
    resourceCategories: list(pick(...categories)),
  });

// Returns a copy holding only schema fields. Throws on a missing or wrong value.
export function conform(schema: Schema, value: unknown, at = 'answer'): unknown {
  const fail = (): never => {
    throw new Error(`Bad ${at}`);
  };
  if (schema.type === 'object') {
    if (!value || typeof value !== 'object' || Array.isArray(value)) fail();
    return Object.fromEntries(Object.entries(schema.properties!).map(([k, s]) => [k, conform(s, (value as Record<string, unknown>)[k], `${at}.${k}`)]));
  }
  if (schema.type === 'array') {
    if (!Array.isArray(value)) fail();
    const items = schema.items!;
    // Unknown values in a list of choices are dropped, not fatal.
    const kept = items.enum ? (value as unknown[]).filter((v) => items.enum!.includes(v as string)) : (value as unknown[]);
    return kept.map((v, i) => conform(items, v, `${at}[${i}]`));
  }
  if (typeof value !== schema.type) fail();
  if (schema.enum && !schema.enum.includes(value as string)) fail();
  return value;
}

const D = '[0-9०-९]';
// Words that make a nearby number look like a contact.
const CONTACT = '(?:\\b(?:call|dial|phone|helpline|child ?line|contact|ambulance|police|fire|emergency|whatsapp)\\b|कॉल|डायल|फ़ोन|फोन|हेल्पलाइन|चाइल्ड ?लाइन|संपर्क|एम्बुलेंस|पुलिस|दमकल)';
// Words that make it a count or a measure, so it stays.
const COUNT = '(?:(?:people|persons?|children|kids|adults|residents|families|homes|houses|students|injured|years?|m|metres?|meters?|feet)\\b|लोग|लोगों|बच्चे|बच्चों|परिवार|घर|घायल|साल|मीटर)';
// Three to nine digits, never 112 itself and never a count.
const SHORT = `(?<!${D})(?!112(?!${D}))${D}(?:[\\s-]?${D}){2,8}(?!${D})(?!\\s*${COUNT})`;
const unsafe = [
  /(?:https?:\/\/|www\.)\S+|\S+@\S+\.\S+/gi,
  new RegExp(`${D}+(?:\\.${D}+)?\\s*(?:km|kms|kilomet(?:er|re)s?|miles?\\b|किमी|किलोमीटर)`, 'gi'),
  // A full phone number: a leading + or ten or more digits.
  new RegExp(`\\+${D}(?:[\\s().-]?${D}){6,}|${D}(?:[\\s().-]?${D}){9,}`, 'g'),
  // Shorter numbers count as contacts when a contact word is in the same sentence, just before or after.
  new RegExp(`(?<=${CONTACT}[^.।]{0,20})${SHORT}`, 'gi'),
  new RegExp(`${SHORT}(?=[^.।]{0,12}${CONTACT})`, 'gi'),
];
// shortcut: pattern based, so a number spelled in words, or with no contact word near it, gets through.
export const scrub = (text: string) => unsafe.reduce((t, re) => t.replace(re, '[removed]'), text);

type Raw = {
  language: Scenario['lang'];
  title: string;
  transcript: string;
  incidentType: string;
  urgency: Scenario['analysis']['urgency'];
  confidence: Scenario['analysis']['confidence'];
  summary: string;
  observed: { text: string; source: Source }[];
  reported: { text: string; quote: string; source: Source }[];
  unverifiedClaims: string[];
  risks: string[];
  peopleAtRisk: string[];
  locationClues: string[];
  missingInfo: string[];
  firstAid: boolean;
  actions: { next5Minutes: string[]; nextHour: string[]; doNot: string[] };
  resourceCategories: string[];
};

export type Sent = { text: string; hasImage: boolean; hasAudio: boolean };

// Model text is single-language, so it fills every language slot of the shared Scenario shape.
export function toScenario(raw: unknown, sent: Sent, categories: string[]): Scenario {
  const r = conform(analysisSchema(categories), raw) as Raw;
  const same = (s: string) => ({ en: s, hi: s, mixed: s });
  const clean = (s: string) => same(scrub(s));
  const content = sent.text || r.transcript;
  const noMedia = !sent.hasImage && !sent.hasAudio;
  return {
    id: 'live',
    live: true,
    title: clean(r.title),
    lang: r.language,
    excerpt: same(content),
    input: { type: sent.text ? 'text' : sent.hasAudio ? 'voice' : 'screenshot', content: same(content) },
    analysis: {
      incidentType: clean(r.incidentType),
      urgency: r.urgency,
      confidence: r.confidence,
      summary: clean(r.summary),
      noMedia,
      observed: noMedia ? [] : r.observed.map((f) => ({ text: clean(f.text), source: f.source })),
      // A quote that is not really in the report is dropped, so nothing is highlighted falsely.
      reported: r.reported.map((f) => ({ text: clean(f.text), source: f.source, quote: same(content.includes(f.quote) ? f.quote : '') })),
      unverifiedClaims: r.unverifiedClaims.map(clean),
      risks: r.risks.map(clean),
      peopleAtRisk: r.peopleAtRisk.map(clean),
      locationClues: r.locationClues.map(clean),
      missingInfo: r.missingInfo.map(clean),
      firstAid: r.firstAid,
      actions: {
        next5Minutes: r.actions.next5Minutes.map(clean),
        nextHour: r.actions.nextHour.map(clean),
        doNot: r.actions.doNot.map(clean),
      },
      // 112 is always offered for a live report.
      resourceCategories: ['emergency', ...r.resourceCategories],
    },
  };
}
