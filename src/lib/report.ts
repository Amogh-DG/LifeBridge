import type { Scenario } from '../data/scenarios';
import type { en } from '../i18n/en';
import { contactsForCategories } from './contacts';

export const contactsFor = (s: Scenario) => contactsForCategories(s.analysis.resourceCategories);

export const contactLines = (s: Scenario, t: typeof en) =>
  contactsFor(s).map((c) => `${c.name === c.phone ? c.phone : `${c.name}: ${c.phone}`}${c.verified ? '' : ` (${t.demo.verifyBeforeUse})`}`);

// One model, rendered on the page, as WhatsApp text and as Markdown, so the three never differ.
export function reportModel(s: Scenario, t: typeof en, lang: 'en' | 'hi', at: Date) {
  const a = s.analysis;
  const l = (x: { en: string; hi: string }) => x[lang];
  const when = at.toLocaleString(lang === 'hi' ? 'hi-IN' : 'en-IN', { dateStyle: 'medium', timeStyle: 'short' });
  const sections: { heading: string; items: string[] }[] = [
    { heading: t.report.summary, items: [l(a.summary)] },
    { heading: t.demo.observed, items: a.noMedia ? [t.demo.noMedia] : a.observed.map((f) => l(f.text)) },
    { heading: t.demo.reported, items: a.reported.map((f) => l(f.text)) },
    { heading: t.demo.unverified, items: a.unverifiedClaims.map(l) },
    { heading: t.demo.missing, items: a.missingInfo.map(l) },
    { heading: t.demo.next5Minutes, items: a.actions.next5Minutes.map(l) },
    { heading: t.demo.nextHour, items: a.actions.nextHour.map(l) },
    { heading: t.demo.doNot, items: a.actions.doNot.map(l) },
    { heading: t.demo.contacts, items: contactLines(s, t).length ? contactLines(s, t) : [t.demo.noContacts] },
  ];
  return {
    title: l(s.title),
    meta: [`${t.report.generated}: ${when}`, `${t.report.urgency}: ${t.urgency[a.urgency]}`],
    sections: sections.filter((x) => x.items.length > 0),
    footer: s.live ? `${t.demo.aiBanner}.` : `${t.demo.aiBanner}. ${t.demo.sampleOutput}.`,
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
