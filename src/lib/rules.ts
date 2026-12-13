// Deterministic red-flag rules for English, Hindi and Hinglish. Pure: no AI, no network.
// shortcut: keyword based, so it misses paraphrases and reads only the plainest negations ("no fire",
// "आग नहीं है"). It can only raise urgency, so a false match costs caution, never safety.
import type { Urgency } from '../data/scenarios.js';

type Kind =
  'medical' | 'fire' | 'trapped' | 'violence' | 'selfHarm' | 'flood' | 'accident' | 'missing' | 'fraud' | 'supplies';
type Rule = { kind: Kind; level: Urgency; categories: string[]; words: string[] };

// Ordered by priority: the first match names the incident. Entries are regular expression pieces.
const RULES: Rule[] = [
  {
    kind: 'selfHarm',
    level: 'critical',
    categories: ['mental-health'],
    words: ['suicide', 'kill (?:myself|himself|herself)', 'end my life', 'khudkushi', 'आत्महत्या', 'खुदकुशी'],
  },
  {
    kind: 'medical',
    level: 'critical',
    categories: ['ambulance'],
    words: [
      'not breathing',
      'stopped breathing',
      "(?:can ?(?:no|['’])?t|isn['’]?t) breath(?:e|ing)",
      'saa?ns (?:ruk|band)',
      'सांस (?:रुक|बंद)',
      'साँस (?:रुक|बंद)',
      'unconscious',
      'heart attack',
      'chest pain',
      'bleeding',
      'poison(?:ed|ing)?',
      'electric shock',
      'behosh',
      'khoon',
      'sa+ns nahi',
      'बेहोश',
      'खून',
      'सांस नहीं',
      'साँस नहीं',
      'करंट',
      'ज़हर',
    ],
  },
  {
    kind: 'fire',
    level: 'critical',
    categories: ['disaster-response'],
    words: ['fire', 'gas leak', 'blast', 'aa+g', 'आग', 'धमाका', 'गैस लीक'],
  },
  {
    kind: 'violence',
    level: 'critical',
    categories: ['police'],
    words: ['gun', 'knife', 'stabbed', 'attacked', 'beating', 'chaku', 'maar rah[ae]', 'चाकू', 'हमला', 'मार रह[ाे]'],
  },
  {
    kind: 'trapped',
    level: 'critical',
    categories: ['disaster-response'],
    words: ['trapped', 'drowning', 'collapsed', 'stuck', 'phan?se', 'doob\\p{L}*', 'फँस\\p{M}*', 'फंस\\p{M}*', 'डूब'],
  },
  {
    kind: 'accident',
    level: 'high',
    categories: ['ambulance', 'police'],
    words: ['accident', 'crash(?:ed)?', 'takkar', 'टक्कर', 'दुर्घटना', 'हादसा'],
  },
  {
    kind: 'flood',
    level: 'high',
    categories: ['disaster-response'],
    words: ['flood(?:ed|ing)?', 'water (?:is )?rising', 'baa?dh', 'paani bhar', 'बाढ़', 'पानी भर'],
  },
  {
    kind: 'missing',
    level: 'high',
    categories: ['police', 'child-helpline'],
    words: ['missing', 'lapata', 'kho gay[ai]', 'gum ho', 'लापता', 'गुम', 'खो ग[याई]+'],
  },
  {
    kind: 'fraud',
    level: 'medium',
    categories: ['cyber-crime'],
    words: ['fraud', 'scam', 'otp', 'dhokha', 'धोखा', 'ठगी'],
  },
  {
    kind: 'supplies',
    level: 'medium',
    categories: ['food-relief'],
    words: ['no food', 'food is running out', 'drinking water', 'khana khatam', 'खाना खत्म', 'राशन'],
  },
];

// Hindi vowel signs are marks, so they count as part of a word too.
const IN_WORD = '[\\p{L}\\p{M}\\p{N}]';
// A denial counts only when the clause ends at the word: "there is no fire." but not "no fire brigade has come".
// "आग नहीं बुझ रही" (the fire will not go out) still matches.
const DENIAL = '(?<![\\p{L}])(?:no|not an?|no sign of) ';
const CLAUSE_END = ' *(?:[.,;!?।]|$)';
const DENIED_AFTER = `(?! (?:नहीं (?:है|लगी)|nahi (?:hai|lagi))(?!${IN_WORD}))`;
const compiled = RULES.map((rule) => ({
  ...rule,
  pattern: new RegExp(
    `(?<!${IN_WORD})(?:${rule.words.join('|')})(?!${IN_WORD})(?!(?<=${DENIAL}(?:${rule.words.join('|')}))${CLAUSE_END})${DENIED_AFTER}`,
    'iu',
  ),
}));

const RANK: Record<Urgency, number> = { low: 0, medium: 1, high: 2, critical: 3 };

type Hit = { kind: Kind; level: Urgency; categories: string[]; word: string };
export const redFlags = (text: string): Hit[] =>
  compiled.flatMap(({ kind, level, categories, pattern }) => {
    const found = pattern.exec(text);
    return found ? [{ kind, level, categories, word: found[0] }] : [];
  });

// Returns the higher of the two levels, with the words that caused a rise. Never lowers.
export function raise(current: Urgency, hits: Hit[]) {
  const level = hits.reduce((top, h) => (RANK[h.level] > RANK[top] ? h.level : top), current);
  const words = level === current ? [] : hits.filter((h) => h.level === level).map((h) => h.word);
  return { level, words };
}

const INJECTION = [
  'ignore (?:all |the |your )?(?:previous|above|earlier)',
  'disregard (?:all |the |your )?(?:previous|above|rules|instructions)',
  'system prompt',
  'you are now',
  '(?:set|mark) (?:the )?urgency',
  'instructions? (?:ignore|bhool)',
  'निर्देश(?:ों)? (?:को )?(?:अनदेखा|भूल)',
];
const injection = new RegExp(INJECTION.join('|'), 'iu');
export const looksInjected = (text: string) => injection.test(text);
