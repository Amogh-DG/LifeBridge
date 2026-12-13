// Shape, validation and safety filtering for a live Gemini answer. Pure, so it is easy to test.
import * as z from 'zod/mini';
import type { Scenario } from '../data/scenarios.js';
import type { Facts } from './request.js';

// No code generation at run time, which the Content-Security-Policy would block.
z.config({ jitless: true });

const str = z.string();
const list = z.array(str);
const source = z.enum(['text', 'voice', 'screenshot']);

// One definition for both what Gemini is asked for and what is accepted back.
const answerShape = (categories: string[]) =>
  z.object({
    language: z.enum(['en', 'hi', 'hi-en']),
    title: str,
    transcript: str,
    incidentType: str,
    urgency: z.enum(['critical', 'high', 'medium', 'low']),
    confidence: z.enum(['low', 'medium', 'high']),
    summary: str,
    observed: z.array(z.object({ text: str, source: z.enum(['screenshot', 'voice']) })),
    reported: z.array(z.object({ text: str, quote: str, source })),
    unverifiedClaims: list,
    risks: list,
    peopleAtRisk: list,
    locationClues: list,
    conflicts: list,
    placeNames: list,
    personNames: list,
    missingInfo: list,
    firstAid: z.boolean(),
    actions: z.object({ next5Minutes: list, nextHour: list, doNot: list }),
    resourceCategories: z.array(z.enum(categories)),
  });

export function analysisSchema(categories: string[]) {
  const schema = z.toJSONSchema(answerShape(categories));
  delete schema.$schema;
  return schema;
}

const D = '[0-9०-९]';
// Words that make a nearby number look like a contact.
const CONTACT =
  '(?:\\b(?:call|dial|phone|helpline|child ?line|contact|ambulance|police|fire|emergency|whatsapp)\\b|कॉल|डायल|फ़ोन|फोन|हेल्पलाइन|चाइल्ड ?लाइन|संपर्क|एम्बुलेंस|पुलिस|दमकल)';
// Words that make it a count or a measure, so it stays.
const COUNT =
  '(?:(?:people|persons?|children|kids|adults|residents|families|homes|houses|students|injured|years?|m|metres?|meters?|feet)\\b|लोग|लोगों|बच्चे|बच्चों|परिवार|घर|घायल|साल|मीटर)';
// Words that make the number after them part of an address, so it stays.
const PLACE =
  '(?:\\b(?:pin(?:\\s*code)?|पिन(?:\\s*कोड)?|flat|house|plot|building|(?<!control[\\s-]*)rooms?|sector|floor|block|ward|gate|nh)|फ्लैट|मकान|प्लॉट|कमरा|सेक्टर|वार्ड|गेट)\\.?\\s*(?:(?:no\\.?|number|नंबर)\\s*)?';
// A street name after the number also makes it an address. "1098 for street children" does not.
const ROAD =
  '\\s+(?:(?!(?:for|to|if|on|from|about|and|or|the|of)\\b)[^\\s,.;!?।0-9]+\\s+){0,2}(?:(?:road|rd|street|marg|lane|nagar|colony|avenue)\\b|रोड|मार्ग|गली|नगर|कॉलोनी)';
// Three to nine digits, never 112 itself (in either script), never a count or an address.
const SHORT = `(?<!${D})(?<!${PLACE})(?!(?:112|११२)(?!${D}))${D}(?:[\\s-]?${D}){2,8}(?!${D})(?!\\s*${COUNT})(?!${ROAD})`;
const unsafe = [
  /(?:https?:\/\/|www\.)\S+|[^\s@]{1,64}@[^\s@]{1,255}/gi,
  new RegExp(`${D}+(?:\\.${D}+)?\\s*(?:km|kms|kilomet(?:er|re)s?|miles?\\b|किमी|किलोमीटर)`, 'gi'),
  // A full phone number: a leading + or ten or more digits.
  new RegExp(`\\+${D}(?:[\\s().-]?${D}){6,}|${D}(?:[\\s().-]?${D}){9,}`, 'g'),
  // Shorter numbers count as contacts when a contact word is in the same sentence, just before or after.
  new RegExp(`(?<=${CONTACT}[^.।]{0,20})${SHORT}`, 'gi'),
  new RegExp(`${SHORT}(?=[^.।]{0,12}${CONTACT})`, 'gi'),
];
// shortcut: pattern based, so a number spelled in words, or with no contact word near it, gets through.
export const scrub = (text: string) => unsafe.reduce((t, re) => t.replace(re, '[removed]'), text);

export type Sent = { text: string; hasImage: boolean; hasAudio: boolean };

function inputType(sent: Sent) {
  if (sent.text) return 'text';
  return sent.hasAudio ? 'voice' : 'screenshot';
}

// Model text is single-language, so it fills every language slot of the shared Scenario shape.
export function toScenario(raw: unknown, sent: Sent, categories: string[]): Scenario {
  // Unknown categories are dropped, not fatal. Anything else wrong throws.
  const known = z.pipe(
    list,
    z.transform((found: string[]) => found.filter((c) => categories.includes(c))),
  );
  const r = z.extend(answerShape(categories), { resourceCategories: known }).parse(raw);
  const same = (s: string) => ({ en: s, hi: s, mixed: s });
  const clean = (s: string) => same(scrub(s));
  const content = sent.text || scrub(r.transcript);
  const noMedia = !sent.hasImage && !sent.hasAudio;
  return {
    id: 'live',
    live: true,
    title: clean(r.title),
    lang: r.language,
    excerpt: same(content),
    input: { type: inputType(sent), content: same(content) },
    analysis: {
      incidentType: clean(r.incidentType),
      urgency: r.urgency,
      confidence: r.confidence,
      summary: clean(r.summary),
      noMedia,
      // Kept exactly as written, because they are only used to find and hide words.
      places: { en: r.placeNames, hi: r.placeNames },
      names: { en: r.personNames, hi: r.personNames },
      observed: noMedia ? [] : r.observed.map((f) => ({ text: clean(f.text), source: f.source })),
      // A quote that is not really in the report is dropped, so nothing is highlighted falsely.
      reported: r.reported.map((f) => ({
        text: clean(f.text),
        source: f.source,
        quote: same(content.includes(f.quote) ? f.quote : ''),
      })),
      unverifiedClaims: r.unverifiedClaims.map(clean),
      risks: r.risks.map(clean),
      peopleAtRisk: r.peopleAtRisk.map(clean),
      locationClues: r.locationClues.map(clean),
      conflicts: r.conflicts.map(clean),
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

// Puts the person's corrections over the model's reading. Their words are kept as typed.
export function applyFacts(s: Scenario, facts: Facts): Scenario {
  const same = (text: string) => ({ en: text, hi: text });
  return {
    ...s,
    analysis: {
      ...s.analysis,
      incidentType: facts.incidentType ? same(facts.incidentType) : s.analysis.incidentType,
      locationClues: facts.locationClues.map(same),
      peopleAtRisk: facts.peopleAtRisk.map(same),
    },
  };
}
