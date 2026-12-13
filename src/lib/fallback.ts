// What is shown when the AI cannot be used, and the rule layer laid over every AI answer.
// Built only from fixed rules, fixed strings and the user's own words.
import type { Localized, ReportLang, Scenario, Source } from '../data/scenarios.js';
import { en } from '../i18n/en.js';
import { hi } from '../i18n/hi.js';
import { scrub } from './live.js';
import { looksInjected, raise, redFlags } from './rules.js';

const both = (pick: (t: typeof en) => string): Localized => ({ en: pick(en), hi: pick(hi) });
const list = (pick: (t: typeof en) => string[]): Localized[] =>
  pick(en).map((text, i) => ({ en: text, hi: pick(hi)[i] }));
const same = (text: string) => ({ en: text, hi: text, mixed: text });

function language(text: string): ReportLang {
  if (!/\p{Script=Devanagari}/u.test(text)) return 'en';
  return /[a-z]{3}/i.test(text) ? 'hi-en' : 'hi';
}

// Raises urgency where the words call for it, and marks text that tries to instruct the AI.
export function applyRules(s: Scenario, text: string): Scenario {
  const { level, words } = raise(s.analysis.urgency, redFlags(text));
  const flagged = looksInjected(text) ? [both((t) => t.offline.injected)] : [];
  return {
    ...s,
    analysis: {
      ...s.analysis,
      urgency: level,
      ruleWords: words.length ? words : undefined,
      unverifiedClaims: [...flagged, ...s.analysis.unverifiedClaims],
    },
  };
}

export function fallbackScenario(typed: string, type: Source = 'text'): Scenario {
  const text = typed.trim();
  const hits = redFlags(text);
  const kind = hits[0]?.kind;
  const name = both((t) => (kind ? t.offline.kinds[kind] : t.offline.unknownKind));
  const shown = same(scrub(text));
  return applyRules(
    {
      id: 'live',
      live: true,
      offline: true,
      title: name,
      lang: language(text),
      excerpt: same(text),
      input: { type, content: same(text) },
      analysis: {
        incidentType: name,
        // An unread report is treated as serious. Rules can raise this to critical.
        urgency: 'high',
        confidence: 'low',
        summary: both((t) => t.offline.summary),
        places: { en: [], hi: [] },
        names: { en: [], hi: [] },
        noMedia: true,
        observed: [],
        reported: text ? [{ text: shown, source: type, quote: same('') }] : [],
        unverifiedClaims: [],
        risks: [],
        peopleAtRisk: [],
        locationClues: [],
        missingInfo: list((t) => t.offline.missing),
        firstAid: false,
        actions: {
          next5Minutes: list((t) => t.offline.next5Minutes),
          nextHour: list((t) => t.offline.nextHour),
          doNot: list((t) => t.offline.doNot),
        },
        resourceCategories: [...new Set(['emergency', ...hits.flatMap((h) => h.categories)])],
      },
    },
    text,
  );
}
