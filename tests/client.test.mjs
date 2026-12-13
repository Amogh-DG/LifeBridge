// The browser side of live mode, and the shared report text.
import assert from 'node:assert';
import { expect, test } from 'vitest';
import { scenarios } from '../src/data/scenarios';
import { en } from '../src/i18n/en';
import { analyse } from '../src/lib/gemini';
import { reportModel, toMarkdown, toWhatsApp } from '../src/lib/report';

const run = (input) =>
  analyse({ key: '', text: 'water', image: null, audio: null, ...input }, () => {}, new AbortController().signal);
const fails = (kind, input) => expect(run(input)).rejects.toMatchObject({ kind });
const respond = (status, body = {}) => {
  globalThis.fetch = async () => Response.json(body, { status });
};

test('input is checked before anything is sent', async () => {
  globalThis.fetch = async () => assert.fail('nothing should be sent');
  await expect(run({ text: '  ' })).rejects.toMatchObject({ kind: 'noInput' });
  await fails('tooBig', { image: { size: 4 * 1024 * 1024 } });
  await fails('tooLong', { text: 'x'.repeat(5001) });
});

test('each failure has its own message', async () => {
  for (const [status, kind, key] of [
    [503, 'noKey', ''],
    [404, 'noKey', ''],
    [413, 'tooBig', ''],
    [429, 'quota', ''],
    [502, 'server', ''],
    [403, 'badKey', 'mine'],
  ]) {
    respond(status);
    await fails(kind, { key });
  }
  respond(200, { candidates: [] });
  await fails('badAnswer');
  globalThis.fetch = async () => {
    throw new TypeError('offline');
  };
  await expect(run({})).rejects.toMatchObject({ kind: 'network' });
});

test('a shared report says where, who is at risk, and that first aid is basic', () => {
  const a = {
    ...scenarios[0].analysis,
    locationClues: [{ en: 'Near the school' }],
    peopleAtRisk: [{ en: 'Two children' }],
    risks: [{ en: 'Rising water' }],
    firstAid: true,
    noMedia: false,
    observed: [],
  };
  const text = toWhatsApp(reportModel({ ...scenarios[0], analysis: a }, en, 'en', new Date(0)));
  for (const part of ['Near the school', 'Two children', 'Rising water', en.demo.firstAidNote, en.demo.nothingObserved])
    assert(text.includes(part), part);
});

test('privacy options hide the place and names everywhere in the report', () => {
  const say = (text) => ({ en: text, hi: text });
  const a = {
    ...scenarios[0].analysis,
    summary: say('Asha is stuck at Gandhi Road (west)'),
    locationClues: [say('Gandhi Road (west)')],
    places: { en: ['gandhi road (west)'], hi: [] },
    names: { en: ['Asha'], hi: [] },
  };
  const text = toMarkdown(
    reportModel({ ...scenarios[0], analysis: a }, en, 'en', new Date(0), { location: true, names: true }),
  );
  assert(!/asha|gandhi/i.test(text), text);
  assert(text.includes(en.report.hidden) && !text.includes(en.demo.locationClues));
});

test('hiding a short name leaves other words whole, in English and Hindi', () => {
  const a = { ...scenarios[0].analysis, resourceCategories: ['women-helpline'] };
  const summary = { en: 'Om is coming from home', hi: 'ओम ओमान से आया' };
  const names = { en: ['Om'], hi: ['ओम'] };
  const report = (lang) =>
    toWhatsApp(
      reportModel({ ...scenarios[0], analysis: { ...a, summary, names } }, en, lang, new Date(0), {
        location: false,
        names: true,
      }),
    );
  expect(report('en')).toContain('[hidden] is coming from home');
  expect(report('en')).toContain('Women Helpline');
  expect(report('hi')).toContain('[hidden] ओमान से आया');
});

test('a shared report is labelled and lists 112, in both formats', () => {
  const report = reportModel(scenarios[0], en, 'en', new Date(0));
  for (const text of [toWhatsApp(report), toMarkdown(report)]) {
    assert(text.includes(en.demo.aiBanner) && text.includes(en.demo.sampleOutput) && text.includes('112'));
    assert(text.includes(en.demo.observed) && text.includes(en.demo.reported));
  }
});

// A small stand-in for the browser's file reader.
class Reader {
  readAsDataURL(file) {
    if (file.broken) return this.onerror();
    this.result = `data:${file.type};base64,aaaa`;
    this.onload();
  }
}

const answered = () => {
  const empty = ['observed', 'reported', 'unverifiedClaims', 'risks', 'peopleAtRisk', 'locationClues', 'conflicts'];
  const body = Object.fromEntries(
    [...empty, 'placeNames', 'personNames', 'missingInfo', 'resourceCategories'].map((k) => [k, []]),
  );
  Object.assign(body, { language: 'en', title: 't', transcript: 'said', incidentType: 'Fire', urgency: 'low' });
  Object.assign(body, {
    confidence: 'low',
    summary: 's',
    firstAid: false,
    actions: { next5Minutes: [], nextHour: [], doNot: [] },
  });
  return {
    candidates: [{ content: { parts: [{ text: 'thinking', thought: true }, { text: JSON.stringify(body) }] } }],
  };
};

const spy = () => {
  const sent = [];
  globalThis.FileReader = Reader;
  globalThis.fetch = async (url, init) => {
    sent.push({ url, init, body: JSON.parse(init.body) });
    return Response.json(answered());
  };
  return sent;
};

test('files are read, renamed to the type Gemini knows, and sent with corrections', async () => {
  const sent = spy();
  const confirmed = { incidentType: 'Flood', locationClues: ['Plot 7'], peopleAtRisk: [] };
  const image = { size: 4, type: '', name: 'photo.HEIC' };
  const audio = { size: 4, type: 'audio/mp4', name: 'note' };
  const live = await run({ text: '', image, audio, confirmed });
  expect(sent[0].body.image.mimeType).toBe('image/heic');
  expect(sent[0].body.audio.mimeType).toBe('audio/m4a');
  expect(sent[0].body.confirmed).toEqual(confirmed);
  expect(live.analysis.incidentType.en).toBe('Flood');
  expect(live.analysis.locationClues).toEqual([{ en: 'Plot 7', hi: 'Plot 7' }]);
  expect(live.input.type).toBe('voice');
});

test('with an own key the request goes to Google, carrying the confirmed facts', async () => {
  const sent = spy();
  await run({ key: 'mine', confirmed: { incidentType: '', locationClues: [], peopleAtRisk: [] } });
  expect(sent[0].url).toContain('generativelanguage.googleapis.com');
  expect(sent[0].init.headers['x-goog-api-key']).toBe('mine');
  expect(JSON.stringify(sent[0].body.contents)).toContain('confirmed by the user');
});

test('an unsupported or unreadable file is refused, and Cancel stops the request', async () => {
  spy();
  await fails('fileType', { image: { size: 4, type: 'text/html', name: 'a.html' } });
  await fails('fileType', { image: { size: 4, type: 'image/png', name: 'a.png', broken: true } });
  globalThis.fetch = async (_url, { signal }) => {
    expect(signal.aborted).toBe(true);
    throw new Error('aborted');
  };
  const cancelled = new AbortController();
  cancelled.abort();
  const input = { key: '', text: 'water', image: null, audio: null };
  await expect(analyse(input, () => {}, cancelled.signal)).rejects.toMatchObject({ kind: 'network' });
});
