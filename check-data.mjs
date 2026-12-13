// Every linked phrase must be an exact, non-overlapping part of the sample input, in every
// language it is shown in (English, Hindi, and the mixed original where there is one).
// Language tags must also match the script of the text they label.
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { contactsIn, keepKnown } from './src/lib/validate.ts';
import { scrub, toScenario } from './src/lib/live.ts';

const book = JSON.parse(readFileSync(new URL('./src/data/contacts.json', import.meta.url), 'utf8'));
for (const [category, list] of Object.entries(book)) {
  for (const c of list) {
    assert(!c.verified || (c.lastVerified && c.sourceUrl !== 'TODO'), `${category}: verified needs sourceUrl and lastVerified`);
  }
}
// Validator: unknown numbers and categories are dropped, and known ones come back from the file.
assert.deepEqual(keepKnown(book, [{ phone: '000', name: 'made up' }, { phone: '112', name: 'changed' }, null]), [book.emergency[0]]);
assert.deepEqual(keepKnown(book, 'not a list'), []);
assert.deepEqual(contactsIn(book, ['made-up', 'toString', 'emergency']), [book.emergency[0]]);

const file = process.argv[2] ?? new URL('./src/data/scenarios.json', import.meta.url);
const devanagari = /[ऀ-ॿ]/;
const latin = /[A-Za-z]/;

for (const s of JSON.parse(readFileSync(file, 'utf8'))) {
  assert(['en', 'hi', 'hi-en'].includes(s.lang), `${s.id}: unknown lang ${s.lang}`);
  for (const cat of s.analysis.resourceCategories) assert(Object.hasOwn(book, cat), `${s.id}: unknown category ${cat}`);
  assert(!/\d{5,}/.test(JSON.stringify(s)), `${s.id}: looks like a phone number or ID`);
  assert(!s.analysis.noMedia || s.analysis.observed.length === 0, `${s.id}: observations without media`);
  if (s.lang === 'hi-en') assert(s.input.content.mixed && s.excerpt.mixed, `${s.id}: hi-en needs "mixed" text`);
  for (const text of [s.excerpt, s.input.content]) {
    assert(devanagari.test(text.hi) && !latin.test(text.hi), `${s.id}: Hindi text is not all Hindi: ${text.hi}`);
    assert(!devanagari.test(text.en), `${s.id}: English text contains Devanagari: ${text.en}`);
  }
  for (const lang of s.input.content.mixed ? ['en', 'hi', 'mixed'] : ['en', 'hi']) {
    const text = s.input.content[lang];
    const quotes = s.analysis.reported.map((f) => f.quote[lang]);
    assert(quotes.every(Boolean), `${s.id} ${lang}: a reported fact has no quote`);
    let end = 0;
    for (const quote of quotes.sort((a, b) => text.indexOf(a) - text.indexOf(b))) {
      const at = text.indexOf(quote);
      assert(at >= end, `${s.id} ${lang}: bad quote "${quote}"`);
      end = at + quote.length;
    }
  }
}
// Live answers: unsafe numbers and links are removed, 112 and plain counts stay.
for (const bad of ['Call 108 now', '1098 helpline', 'Ring 98765 43210', 'see www.example.com', 'it is 4 km away', '108 पर कॉल करें',
  'Ambulance: 108', '108 ambulance', 'Contact 100 for police', 'Child line 1098', 'Call 112 or 108', 'पुलिस 100', '+91 98765 43210']) {
  assert(scrub(bad).includes('[removed]'), `not scrubbed: ${bad}`);
}
for (const good of ['Call 112 now', '112 पर कॉल करें', 'About 200 people, 10 to 12 children', 'Around 10000 people stranded',
  'Call the school, 120 children inside', 'Since 13-12-2026', 'Ages 4 5 6 7 8 are inside', 'Telephone pole 250 m away',
  'Call 112: 300 people are stuck', 'पुलिस को बताएँ कि 150 लोग फँसे हैं']) {
  assert.equal(scrub(good), good);
}

const answer = {
  language: 'en', title: 't', transcript: '', incidentType: 'i', urgency: 'high', confidence: 'low', summary: 'Dial 108',
  observed: [{ text: 'x', source: 'voice' }], reported: [{ text: 'r', quote: 'not there', source: 'text', extra: 1 }],
  unverifiedClaims: [], risks: [], peopleAtRisk: [], locationClues: [], missingInfo: [], firstAid: false,
  actions: { next5Minutes: [], nextHour: [], doNot: [] }, resourceCategories: ['police', 'made-up'], phone: '000',
};
const sent = { text: 'water rising', hasImage: false, hasAudio: false };
const live = toScenario(answer, sent, Object.keys(book));
assert.deepEqual(live.analysis.resourceCategories, ['emergency', 'police']);
assert.deepEqual(live.analysis.observed, [], 'nothing observed without media');
assert.equal(live.analysis.reported[0].quote.en, '');
assert.equal(live.analysis.summary.en, 'Dial [removed]');
assert(!JSON.stringify(live).includes('"phone"') && !JSON.stringify(live).includes('extra'));
assert.throws(() => toScenario({ ...answer, urgency: 'huge' }, sent, []));
assert.throws(() => toScenario({ ...answer, summary: undefined }, sent, []));
console.log('sample data ok');
