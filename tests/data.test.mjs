// Sample reports and contacts are well formed.
// Linked phrases must be exact, non-overlapping parts of the sample input in every language shown.
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { test } from 'vitest';
import { scenarios } from '../src/data/scenarios';
import { contactsIn } from '../src/lib/validate';

const read = (name) => JSON.parse(readFileSync(new URL(`../src/data/${name}`, import.meta.url), 'utf8'));
const book = read('contacts.json');

test('every contact is verified from a government page, with a check date', () => {
  for (const [category, list] of Object.entries(book)) {
    for (const c of list) {
      assert(c.verified && /^\d{4}-\d\d-\d\d$/.test(c.lastVerified), `${category}: not verified`);
      assert(new URL(c.sourceUrl).hostname.endsWith('.gov.in'), `${category}: source is not .gov.in`);
    }
  }
});

test('unknown categories give no contacts', () => {
  assert.deepEqual(contactsIn(book, ['made-up', 'toString', 'emergency']), [book.emergency[0]]);
});

test('a number in two categories appears once', () => {
  const c = { name: '112', phone: '112', sourceUrl: 'u', lastVerified: null, verified: false };
  assert.equal(contactsIn({ emergency: [c], police: [{ ...c }] }, ['emergency', 'police']).length, 1);
});

const devanagari = /[ऀ-ॿ]/;
const latin = /[A-Za-z]/;

function checkQuotes(s, lang) {
  const text = s.input.content[lang];
  const quotes = s.analysis.reported.map((f) => f.quote[lang]);
  assert(quotes.every(Boolean), `${s.id} ${lang}: a reported fact has no quote`);
  let end = 0;
  for (const quote of [...quotes].sort((a, b) => text.indexOf(a) - text.indexOf(b))) {
    const at = text.indexOf(quote);
    assert(at >= end, `${s.id} ${lang}: bad quote "${quote}"`);
    end = at + quote.length;
  }
}

test('samples are consistent in every language', () => {
  for (const s of scenarios) {
    assert(['en', 'hi', 'hi-en'].includes(s.lang), `${s.id}: unknown lang ${s.lang}`);
    for (const cat of s.analysis.resourceCategories)
      assert(Object.hasOwn(book, cat), `${s.id}: unknown category ${cat}`);
    assert(!/\d{5,}/.test(JSON.stringify(s)), `${s.id}: looks like a phone number or ID`);
    assert(!s.analysis.noMedia || s.analysis.observed.length === 0, `${s.id}: observations without media`);
    if (s.lang === 'hi-en') assert(s.input.content.mixed && s.excerpt.mixed, `${s.id}: hi-en needs "mixed" text`);
    for (const text of [s.excerpt, s.input.content]) {
      assert(devanagari.test(text.hi) && !latin.test(text.hi), `${s.id}: Hindi text is not all Hindi: ${text.hi}`);
      assert(!devanagari.test(text.en), `${s.id}: English text contains Devanagari: ${text.en}`);
    }
    for (const lang of s.input.content.mixed ? ['en', 'hi', 'mixed'] : ['en', 'hi']) checkQuotes(s, lang);
  }
});
