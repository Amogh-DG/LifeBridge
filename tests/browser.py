"""Browser checks on the production build. Run with: npm run build, then npm run test:browser.

Needs Python with Playwright and its Chromium browser. No real Gemini call is made.
"""
import json
import subprocess
import time
import urllib.request
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parent.parent
URL = 'http://localhost:4188/'
API = '**/api/analyse'
OFFLINE = 'Offline rule fallback'


def answer():
    empty = ('observed', 'reported', 'unverifiedClaims', 'risks', 'peopleAtRisk', 'locationClues', 'conflicts', 'placeNames', 'personNames', 'missingInfo', 'resourceCategories')
    body = {k: [] for k in empty}
    body.update(language='en', title='Test report', transcript='', incidentType='Flooding', urgency='low', confidence='low',
                summary='Ambulance: 108', firstAid=False, actions={'next5Minutes': [], 'nextHour': [], 'doNot': []})
    return json.dumps({'candidates': [{'content': {'parts': [{'text': json.dumps(body)}]}}]})


def check(browser):
    page = browser.new_page()
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda m: 'Content Security Policy' in m.text and errors.append(m.text))
    # Fonts and every other file must come from this site.
    page.on('request', lambda r: r.url.startswith(('http://localhost', 'data:', 'blob:')) or errors.append(r.url))
    call112 = page.locator('a.fixed[href="tel:112"]')

    # "How it works" is there on arrival; the tool is the second page, "Demo".
    page.set_viewport_size({'width': 390, 'height': 844})
    page.goto(URL)
    expect(call112).to_be_visible()
    expect(page.locator('#hero')).to_be_visible()
    expect(page.locator('#live-text')).to_be_hidden()
    tabs = page.locator('header nav a')
    expect(tabs).to_have_text(['How it works', 'Demo'])
    # "How it works" goes to the very top, header and all.
    page.mouse.wheel(0, 600)
    tabs.nth(0).click()
    page.wait_for_function('scrollY === 0')
    tabs.nth(1).click()
    expect(page.locator('#live-text')).to_be_visible()
    expect(page.locator('#report')).to_be_visible()
    expect(page.locator('#hero')).to_be_hidden()
    expect(tabs.nth(1)).to_have_attribute('aria-current', 'page')
    expect(call112).to_be_visible()
    page.set_viewport_size({'width': 1280, 'height': 720})

    submit = page.locator('form button[type=submit]', has_text='Analyse')
    alert = page.locator('form[aria-labelledby=live-title] > p[role=alert]')
    submit.click()
    expect(alert).to_contain_text('Type a report')
    # The preview server has no /api, like a site with no shared key.
    page.fill('#live-text', 'Water is rising')
    submit.click()
    expect(alert).to_contain_text('not available')
    live = page.locator('article[aria-labelledby=live-brief-title]')
    expect(live).to_contain_text(OFFLINE)
    expect(page.locator('#live-key')).to_have_count(0)

    # The report goes to our own function, with no key in the request.
    shared = []
    page.route('**/api/analyse', lambda r: (shared.append(r.request), r.fulfill(status=200, content_type='application/json', body=answer())))
    submit.click()
    expect(page.locator('article[aria-labelledby=live-brief-title]')).to_contain_text('AI-generated, not confirmed')
    assert shared[0].post_data_json == {'text': 'Water is rising'}
    assert 'x-goog-api-key' not in shared[0].headers
    report = page.locator('#report article')
    expect(report.locator('h3')).to_have_text('Test report')
    expect(report).to_contain_text('AI-generated, not confirmed')
    # The samples start closed; a card opens its brief, and Escape closes it again.
    cards = page.locator('#demo li button[aria-expanded]')
    sample = page.locator('article[aria-labelledby=brief-title]')
    expect(cards).to_have_count(4)
    expect(sample).to_have_count(0)
    cards.first.click()
    expect(page.locator('#brief-title')).to_be_focused()
    page.keyboard.press('Escape')
    expect(sample).to_have_count(0)
    expect(cards.first).to_be_focused()
    cards.first.click()
    sample.get_by_role('button', name='Close report').click()
    expect(sample).to_have_count(0)
    cards.first.click()

    # Each Share button shows the report of the result it sits on.
    page.locator('article[aria-labelledby=brief-title] a[href="#report"]').click()
    expect(report.locator('h3')).not_to_have_text('Test report')
    page.locator('article[aria-labelledby=live-brief-title] a[href="#report"]').click()
    expect(report.locator('h3')).to_have_text('Test report')
    cards.nth(1).click()
    expect(report.locator('h3')).not_to_have_text('Test report')

    page.fill('#live-text', 'He is unconscious')
    for handle, message in (
        (lambda r: r.abort(), 'Could not reach'),
        (lambda r: r.fulfill(status=429, body='{}'), 'usage limit'),
        (lambda r: r.fulfill(status=200, body='{"candidates":[{"content":{"parts":[{"text":"{broken"}]}}]}'), 'not in the expected form'),
    ):
        page.unroute(API)
        page.route(API, handle)
        submit.click()
        expect(alert).to_contain_text(message)
        expect(live).to_contain_text(OFFLINE)
    expect(live).to_contain_text('Rules raised urgency to')
    expect(report).to_contain_text(OFFLINE)
    expect(page.locator('section[aria-labelledby=script-title]')).to_contain_text('He is unconscious')

    # A photo the browser gives no type for is still accepted, and an unchecked number is removed.
    sent = []
    page.unroute(API)
    page.route(API, lambda r: (sent.append(r.request.post_data_json), r.fulfill(status=200, content_type='application/json', body=answer())))
    page.fill('#live-text', 'Water is rising')
    page.set_input_files('#live-image', files=[{'name': 'photo.HEIC', 'mimeType': '', 'buffer': b'test'}])
    submit.click()
    brief = page.locator('article[aria-labelledby=live-brief-title]')
    expect(brief).to_contain_text('AI-generated, not confirmed')
    expect(brief).to_contain_text('[removed]')
    expect(brief).not_to_contain_text('108')
    assert sent[0]['image']['mimeType'] == 'image/heic', sent[0]['image']['mimeType']
    assert page.evaluate('localStorage.length + sessionStorage.length') == 0
    assert not errors, errors

    check_offline_pages(browser)
    check_microphone(browser)
    check_corrections_and_recording(browser)

    # 112 stays on screen without JavaScript.
    plain = browser.new_context(java_script_enabled=False).new_page()
    plain.goto(URL)
    expect(plain.locator('a[href="tel:112"]')).to_be_visible()


def check_offline_pages(browser):
    context = browser.new_context()
    page = context.new_page()
    page.goto(URL)
    context.set_offline(True)
    page.evaluate("location.hash = '#trust'")
    expect(page.locator('#trust')).to_be_visible()
    expect(page.locator('#live-text')).to_have_count(1)


# Delivers its last phrase only after stop(), like real browsers.
FAKE_SPEECH = """window.SpeechRecognition = class {
  start() { window.mic = 'on' }
  stop() {
    window.mic = 'off'
    setTimeout(() => {
      this.onresult({ resultIndex: 0, results: [Object.assign([{ transcript: 'LASTWORDS' }], { isFinal: true })] })
      this.onend()
    }, 50)
  }
}"""


def check_microphone(browser):
    context = browser.new_context()
    context.add_init_script(FAKE_SPEECH)
    page = context.new_page()
    sent = []
    page.route('**/api/analyse', lambda r: (sent.append(r.request.post_data_json), r.fulfill(status=200, content_type='application/json', body=answer())))
    page.goto(URL + '#demo')
    speak = page.get_by_role('button', name='Speak the report')

    page.fill('#live-text', 'first words')
    speak.click()
    page.locator('form button[type=submit]', has_text='Analyse').click()
    expect(page.locator('article[aria-labelledby=live-brief-title]')).to_be_visible()
    assert sent[0]['text'] == 'first words LASTWORDS', sent

    speak.click()
    page.evaluate("location.hash = '#trust'")
    page.wait_for_function("window.mic === 'off'")


def check_corrections_and_recording(browser):
    context = browser.new_context(permissions=['microphone'])
    page = context.new_page()
    errors = []
    page.on('console', lambda m: 'Content Security Policy' in m.text and errors.append(m.text))
    sent = []
    page.route('**/api/analyse', lambda r: (sent.append(r.request.post_data_json), r.fulfill(status=200, content_type='application/json', body=answer())))
    page.goto(URL + '#demo')

    # Record, play back, delete, record again and send while still recording.
    record = page.get_by_role('button', name='Record a voice note')
    page.set_input_files('#live-audio', files=[{'name': 'old.mp3', 'mimeType': 'audio/mpeg', 'buffer': b'x'}])
    record.click()
    page.wait_for_timeout(500)
    page.get_by_role('button', name='Stop recording').click()
    expect(page.locator('audio')).to_be_visible()
    assert page.input_value('#live-audio') == '', 'the old file name stayed'
    page.get_by_role('button', name='Delete audio').click()
    expect(page.locator('audio')).to_have_count(0)
    record.click()
    page.wait_for_timeout(500)
    page.locator('form button[type=submit]', has_text='Analyse').click()
    expect(page.locator('article[aria-labelledby=live-brief-title]')).to_be_visible()
    assert sent[0]['audio']['mimeType'] == 'audio/webm', sent[0]['audio']['mimeType']

    page.get_by_label('Location clues').fill('Plot 7, River Lane')
    # The corrections show before the request goes out, so wait for the request itself.
    with page.expect_response('**/api/analyse'):
        page.get_by_role('button', name='Update plan').click()
    expect(page.locator('#report article')).to_contain_text('Plot 7, River Lane')
    assert sent[1]['confirmed']['locationClues'] == ['Plot 7, River Lane']
    assert not errors, errors

    # Allowing the microphone after leaving the page must not start it.
    page.evaluate("""() => {
        const real = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices)
        navigator.mediaDevices.getUserMedia = (c) => new Promise((done) => {
            window.allow = () => real(c).then((s) => { window.stream = s; done(s) })
        })
    }""")
    record.click()
    page.evaluate("location.hash = '#about'")
    expect(page.locator('#hero')).to_be_visible()
    page.evaluate('window.allow()')
    page.wait_for_function("window.stream && window.stream.getTracks().every((t) => t.readyState === 'ended')")


AXE = (ROOT / 'node_modules' / 'axe-core' / 'axe.min.js').read_text(encoding='utf-8')
AXE_RUN = """async () => (await axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] }))
  .violations.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`)"""


def check_accessibility(browser):
    problems = []
    for width in (390, 1440):
        for scheme in ('light', 'dark'):
            # Reduced motion, so nothing is measured half faded in.
            page = browser.new_page(viewport={'width': width, 'height': 900}, color_scheme=scheme, reduced_motion='reduce')
            page.route('**/api/analyse', lambda r: r.fulfill(status=200, content_type='application/json', body=answer()))
            page.goto(URL + '#demo')
            page.evaluate(AXE)
            for name in ('demo', 'live result', 'sample', 'hindi', 'about'):
                if name == 'live result':
                    # One unbroken word must wrap, not widen the page.
                    page.fill('#live-text', 'Water is rising ' + 'x' * 200)
                    page.locator('form button[type=submit]', has_text='Analyse').click()
                    expect(page.locator('#live-brief-title')).to_be_visible()
                elif name == 'sample':
                    page.locator('#demo li button[aria-expanded]').first.click()
                    expect(page.locator('#brief-title')).to_be_visible()
                elif name == 'hindi':
                    page.locator('button[lang=hi]').click()
                elif name == 'about':
                    page.evaluate("location.hash = '#about'")
                    # Cards appear as they scroll into view.
                    for y in range(0, 8000, 500):
                        page.mouse.wheel(0, 500)
                        page.wait_for_timeout(40)
                page.wait_for_timeout(600)
                where = f'{name} {width}px {scheme}'
                problems += [f'{where}: {v}' for v in page.evaluate(AXE_RUN)]
                wide = page.evaluate('document.documentElement.scrollWidth - document.documentElement.clientWidth')
                if wide > 0:
                    problems.append(f'{where}: scrolls sideways by {wide}px')
            page.close()
    assert not problems, '\n'.join(problems)


def main():
    assert (ROOT / 'dist' / 'index.html').exists(), 'Run npm run build first.'
    server = subprocess.Popen(['node', 'node_modules/vite/bin/vite.js', 'preview', '--port', '4188', '--strictPort'],
                              cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        for _ in range(50):
            try:
                urllib.request.urlopen(URL, timeout=1)
                break
            except OSError:
                time.sleep(0.2)
        with sync_playwright() as p:
            browser = p.chromium.launch(args=['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'])
            check(browser)
            check_accessibility(browser)
            browser.close()
        print('browser checks ok')
    finally:
        server.terminate()


if __name__ == '__main__':
    main()
