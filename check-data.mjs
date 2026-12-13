// Every linked phrase must be an exact, non-overlapping part of the sample input, in every
// language it is shown in (English, Hindi, and the mixed original where there is one).
// Language tags must also match the script of the text they label.
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { contactsIn, keepKnown } from './src/lib/validate.ts';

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
console.log('sample data ok');
