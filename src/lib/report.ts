import type { Scenario } from '../data/scenarios';
import type { en } from '../i18n/en';
import { contactsForCategories } from './contacts';

export const contactsFor = (s: Scenario) => contactsForCategories(s.analysis.resourceCategories);

export const contactLines = (s: Scenario, t: typeof en) =>
  contactsFor(s).map((c) => {
    const unchecked = c.verified ? '' : ' (' + t.demo.verifyBeforeUse + ')';
    return `${c.name}: ${c.phone}${unchecked}`;
  });

export type Hide = { location: boolean; names: boolean };

// Replaces each listed phrase, as whole words and whatever its capitals. Longest first, so a short one cannot leave half behind.
function redactor(phrases: string[], label: string) {
  const escaped = phrases
    .filter((p) => p.trim())
    .sort((a, b) => b.length - a.length)
    .map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  if (escaped.length === 0) return (text: string) => text;
  // Hindi vowel signs are marks, so they count as part of a word too.
  const inWord = '[\\p{L}\\p{M}\\p{N}]';
  const pattern = new RegExp(`(?<!${inWord})(?:${escaped.join('|')})(?!${inWord})`, 'giu');
  return (text: string) => text.replace(pattern, label);
}

function observedItems(a: Scenario['analysis'], t: typeof en, lang: 'en' | 'hi') {
  if (a.noMedia) return [t.demo.noMedia];
  return a.observed.length ? a.observed.map((f) => f.text[lang]) : [t.demo.nothingObserved];
}

// One model, rendered on the page, as WhatsApp text and as Markdown, so the three never differ.
export function reportModel(
  s: Scenario,
  t: typeof en,
  lang: 'en' | 'hi',
  at: Date,
  hide: Hide = { location: false, names: false },
) {
  const a = s.analysis;
  const l = (x: { en: string; hi: string }) => x[lang];
  const when = at.toLocaleString(lang === 'hi' ? 'hi-IN' : 'en-IN', { dateStyle: 'medium', timeStyle: 'short' });
  const sections: { heading: string; items: string[] }[] = [
    { heading: t.report.summary, items: [l(a.summary)] },
    { heading: t.demo.conflicts, items: (a.conflicts ?? []).map(l) },
    { heading: t.demo.locationClues, items: hide.location ? [] : a.locationClues.map(l) },
    { heading: t.demo.peopleAtRisk, items: a.peopleAtRisk.map(l) },
    { heading: t.demo.risks, items: a.risks.map(l) },
    { heading: t.demo.observed, items: observedItems(a, t, lang) },
    // Rules cannot find names or places, so hiding either drops the person's own words.
    {
      heading: t.demo.reported,
      items: s.offline && (hide.location || hide.names) ? [] : a.reported.map((f) => l(f.text)),
    },
    { heading: t.demo.unverified, items: a.unverifiedClaims.map(l) },
    { heading: t.demo.missing, items: a.missingInfo.map(l) },
    { heading: t.demo.nextSteps, items: a.firstAid ? [t.demo.firstAidNote] : [] },
    { heading: t.demo.next5Minutes, items: a.actions.next5Minutes.map(l) },
    { heading: t.demo.nextHour, items: a.actions.nextHour.map(l) },
    { heading: t.demo.doNot, items: a.actions.doNot.map(l) },
    { heading: t.demo.contacts, items: contactLines(s, t).length ? contactLines(s, t) : [t.demo.noContacts] },
  ];
  const hidden = [
    ...(hide.location ? [...a.places[lang], ...a.locationClues.map(l)] : []),
    ...(hide.names ? a.names[lang] : []),
  ];
  const clean = redactor(hidden, t.report.hidden);
  return {
    title: clean(l(s.title)),
    meta: [
      `${t.report.generated}: ${when}`,
      `${t.report.urgency}: ${t.urgency[a.urgency]}`,
      ...(a.ruleWords ? [`${t.offline.raised} ${t.urgency[a.urgency]}`] : []),
    ],
    sections: sections
      .filter((x) => x.items.length > 0)
      .map((x) => ({ heading: x.heading, items: x.items.map(clean) })),
    footer: `${s.offline ? t.offline.label : t.demo.aiBanner}.`,
  };
}
export type ReportModel = ReturnType<typeof reportModel>;

export const toWhatsApp = (r: ReportModel) =>
  [
    `*${r.title}*`,
    ...r.meta,
    ...r.sections.map((s) => [``, `*${s.heading}*`, ...s.items.map((i) => `- ${i}`)].join('\n')),
    '',
    `_${r.footer}_`,
  ].join('\n');

export const toMarkdown = (r: ReportModel) =>
  [
    `# ${r.title}`,
    '',
    ...r.meta.map((m) => `- ${m}`),
    ...r.sections.map((s) => [``, `## ${s.heading}`, '', ...s.items.map((i) => `- ${i}`)].join('\n')),
    '',
    '---',
    '',
    `*${r.footer}*`,
  ].join('\n');
