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
API = '**/generativelanguage.googleapis.com/**'


def answer():
    empty = ('observed', 'reported', 'unverifiedClaims', 'risks', 'peopleAtRisk', 'locationClues', 'missingInfo', 'resourceCategories')
    body = {k: [] for k in empty}
    body.update(language='en', title='Test report', transcript='', incidentType='Flooding', urgency='low', confidence='low',
                summary='Ambulance: 108', firstAid=False, actions={'next5Minutes': [], 'nextHour': [], 'doNot': []})
    return json.dumps({'candidates': [{'content': {'parts': [{'text': json.dumps(body)}]}}]})


def check(browser):
    page = browser.new_page()
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    call112 = page.locator('a.fixed[href="tel:112"]')

    page.goto(URL)
    expect(call112).to_be_visible()
    page.goto(URL + '#demo')
    expect(call112).to_be_visible()

    submit = page.locator('form button[type=submit]')
    alert = page.locator('form > p[role=alert]')
    submit.click()
    expect(alert).to_contain_text('Type a report')
    # The preview server has no /api, like a site with no shared key.
    page.fill('#live-text', 'Water is rising')
    submit.click()
    expect(alert).to_contain_text('No shared key')

    # Without a visitor key the report goes to our own function, with no key in the request.
    shared = []
    page.route('**/api/analyse', lambda r: (shared.append(r.request), r.fulfill(status=200, content_type='application/json', body=answer())))
    submit.click()
    expect(page.locator('article[aria-labelledby=live-brief-title]')).to_contain_text('AI-generated, not confirmed')
    assert shared[0].post_data_json == {'text': 'Water is rising'}
    assert 'x-goog-api-key' not in shared[0].headers

    page.fill('#live-key', 'test-key')
    for handle, message in (
        (lambda r: r.fulfill(status=400, body=json.dumps({'error': {'details': [{'reason': 'API_KEY_INVALID'}]}})), 'did not accept this key'),
        (lambda r: r.abort(), 'Could not reach Gemini'),
        (lambda r: r.fulfill(status=200, body='{"candidates":[{"content":{"parts":[{"text":"{broken"}]}}]}'), 'not in the expected form'),
    ):
        page.unroute(API)
        page.route(API, handle)
        submit.click()
        expect(alert).to_contain_text(message)

    # A photo the browser gives no type for is still accepted, and an unchecked number is removed.
    sent = []
    page.unroute(API)
    page.route(API, lambda r: (sent.append(r.request.post_data_json), r.fulfill(status=200, content_type='application/json', body=answer())))
    page.set_input_files('#live-image', files=[{'name': 'photo.HEIC', 'mimeType': '', 'buffer': b'test'}])
    submit.click()
    brief = page.locator('article[aria-labelledby=live-brief-title]')
    expect(brief).to_contain_text('AI-generated, not confirmed')
    expect(brief).to_contain_text('[removed]')
    expect(brief).not_to_contain_text('108')
    types = [p['inlineData']['mimeType'] for p in sent[0]['contents'][0]['parts'] if 'inlineData' in p]
    assert types == ['image/heic'], types
    assert page.evaluate('localStorage.length + sessionStorage.length') == 0
    assert not errors, errors

    # 112 stays on screen without JavaScript.
    plain = browser.new_context(java_script_enabled=False).new_page()
    plain.goto(URL)
    expect(plain.locator('a[href="tel:112"]')).to_be_visible()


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
            browser = p.chromium.launch()
            check(browser)
            browser.close()
        print('browser checks ok')
    finally:
        server.terminate()


if __name__ == '__main__':
    main()
