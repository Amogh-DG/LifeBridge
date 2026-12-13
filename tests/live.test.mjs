// Safety filtering and validation of live Gemini answers.
import assert from 'node:assert';
import { test } from 'vitest';

import { scrub, toScenario } from '../src/lib/live';
const categories = ['emergency', 'police'];

test('unsafe numbers and links are removed, 112 and plain counts stay', () => {
  for (const bad of [
    'Call 108 now',
    '1098 helpline',
    'Ring 98765 43210',
    'see www.example.com',
    'write to help@example.org',
    'it is 4 km away',
    '108 पर कॉल करें',
    'Ambulance: 108',
    '108 ambulance',
    'Contact 100 for police',
    'Child line 1098',
    'Call 112 or 108',
    'पुलिस 100',
    'पुलिस: १०८',
    '+91 98765 43210',
    'Call the control room 1077',
    'Police control-room 100',
  ]) {
    assert(scrub(bad).includes('[removed]'), `not scrubbed: ${bad}`);
  }
  for (const good of [
    'Call 112 now',
    '112 पर कॉल करें',
    '११२ पर कॉल करें',
    'पुलिस: ११२',
    'About 200 people, 10 to 12 children',
    'Around 10000 people stranded',
    'Call the school, 120 children inside',
    'Since 13-12-2026',
    'Ages 4 5 6 7 8 are inside',
    'Telephone pole 250 m away',
    'Call 112: 300 people are stuck',
    'पुलिस को बताएँ कि 150 लोग फँसे हैं',
    'Fire at flat 402',
    'Fire at building 402',
    'Fire in rooms 204',
    'Fire near NH 448',
    'Police station, Sector 125',
    'Emergency at plot no. 1204',
    'आग कमरा 204 में लगी, पुलिस को बताएँ',
  ]) {
    assert.equal(scrub(good), good);
  }
});

test('a street number or PIN code stays, a number to ring still goes', () => {
  for (const good of [
    'Fire at 221 MG Road',
    'Police needed near 4500 Park Street',
    'emergency at pin code 560001',
    'पुलिस 221 एमजी रोड',
  ])
    assert.equal(scrub(good), good);
  for (const bad of ['call 1098 for street children', 'police at 100', 'ambulance 108 is on the road'])
    assert(scrub(bad).includes('[removed]'), `not scrubbed: ${bad}`);
});

test('an answer is validated against the schema', () => {
  const answer = {
    language: 'en',
    title: 't',
    transcript: '',
    incidentType: 'i',
    urgency: 'high',
    confidence: 'low',
    summary: 'Dial 108',
    observed: [{ text: 'x', source: 'voice' }],
    reported: [{ text: 'r', quote: 'not there', source: 'text', extra: 1 }],
    unverifiedClaims: [],
    risks: [],
    peopleAtRisk: [],
    locationClues: [],
    conflicts: [],
    placeNames: [],
    personNames: [],
    missingInfo: [],
    firstAid: false,
    actions: { next5Minutes: [], nextHour: [], doNot: [] },
    resourceCategories: ['police', 'made-up'],
    phone: '000',
  };
  const sent = { text: 'water rising', hasImage: false, hasAudio: false };
  const live = toScenario(answer, sent, categories);
  assert.deepEqual(live.analysis.resourceCategories, ['emergency', 'police']);
  assert.deepEqual(live.analysis.observed, [], 'nothing observed without media');
  assert.equal(live.analysis.reported[0].quote.en, '');
  assert.equal(live.analysis.summary.en, 'Dial [removed]');
  assert(!JSON.stringify(live).includes('"phone"') && !JSON.stringify(live).includes('extra'));
  assert.throws(() => toScenario({ ...answer, urgency: 'huge' }, sent, []));
  assert.throws(() => toScenario({ ...answer, summary: undefined }, sent, []));
});

test('a number in the model transcript is removed, typed text is kept', () => {
  const answer = {
    language: 'en',
    title: 't',
    transcript: 'helpline 98765 43210',
    incidentType: 'i',
    urgency: 'low',
    confidence: 'low',
    summary: 's',
    observed: [],
    reported: [],
    unverifiedClaims: [],
    risks: [],
    peopleAtRisk: [],
    locationClues: [],
    conflicts: [],
    placeNames: [],
    personNames: [],
    missingInfo: [],
    firstAid: false,
    actions: { next5Minutes: [], nextHour: [], doNot: [] },
    resourceCategories: [],
  };
  const heard = toScenario(answer, { text: '', hasImage: false, hasAudio: true }, categories);
  assert.equal(heard.input.content.en, 'helpline [removed]');
  const typed = toScenario(answer, { text: 'call 98765 43210', hasImage: false, hasAudio: false }, categories);
  assert.equal(typed.input.content.en, 'call 98765 43210');
});
