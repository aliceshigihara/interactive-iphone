"""Theme integration across real same-origin documents, using intercepted local assets."""
from pathlib import Path
from urllib.parse import urlsplit
import mimetypes, os
from playwright.sync_api import sync_playwright, expect

root = Path(__file__).resolve().parent.parent
origin = 'https://fably-theme.test'
key = 'fablyphone:site-theme'

def serve(route):
    url = urlsplit(route.request.url)
    if url.netloc != 'fably-theme.test':
        route.abort()
        return
    file = (root / url.path.lstrip('/')).resolve()
    if file.is_relative_to(root) and file.is_file():
        route.fulfill(path=str(file), content_type=mimetypes.guess_type(file.name)[0] or 'application/octet-stream')
    else:
        route.fulfill(status=404, body='Not found')

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH', '/usr/bin/chromium'), args=['--no-sandbox'])
    context = browser.new_context(viewport={'width':1440,'height':900}, reduced_motion='reduce')
    context.route('**/*', serve)
    landing = context.new_page()
    editor = context.new_page()
    errors = []
    for page in (landing, editor):
        page.on('pageerror', lambda e: errors.append(str(e)))
    def visit(page, path):
        page.goto(origin + '/' + path, wait_until='domcontentloaded')
    def theme(page, value, selector):
        expect(page.locator('html')).to_have_attribute('data-theme', value)
        expect(page.locator(selector)).to_have_attribute('aria-pressed', str(value == 'dark').lower())
    visit(landing, 'index.html?lang=en')
    theme(landing, 'light', '.theme')
    landing.locator('.theme').click()
    theme(landing, 'dark', '.theme')
    visit(editor, 'editor.html?lang=en')
    editor.wait_for_function('typeof booted !== "undefined" && booted')
    editor.evaluate("document.querySelector('#editor-guide')?.close();document.querySelector('.editor-hello')?.remove()")
    theme(editor, 'dark', '#editor-theme-toggle')
    editor.locator('#editor-theme-toggle').click()
    theme(editor, 'light', '#editor-theme-toggle')
    theme(landing, 'light', '.theme')
    landing.locator('.theme').click()
    theme(editor, 'dark', '#editor-theme-toggle')
    assert editor.locator('#editor-theme-toggle svg').get_attribute('data-theme-glyph') == 'sun'
    # Public pages inherit the choice and propagate it to already-open tabs.
    for path in ['recursos.html','sobre.html','contato.html','como-usar.html']:
        visit(landing, path+'?lang=pt')
        theme(landing, 'dark', '.theme')
    landing.locator('.theme').click()
    theme(editor, 'light', '#editor-theme-toggle')
    landing.reload(wait_until='domcontentloaded')
    theme(landing, 'light', '.theme')
    editor.reload(wait_until='domcontentloaded')
    theme(editor, 'light', '#editor-theme-toggle')
    # Legacy migration: landing wins only for conflicting old values.
    landing.evaluate("localStorage.setItem('fablyphone:landing-theme','dark');localStorage.setItem('fablyphone:editor-theme','light');localStorage.removeItem('fablyphone:site-theme')")
    visit(landing, 'index.html?lang=en')
    theme(landing, 'dark', '.theme')
    assert landing.evaluate('(key)=>localStorage.getItem(key)',key) == 'dark'
    theme(editor, 'dark', '#editor-theme-toggle')
    reader = context.new_page()
    visit(reader, 'editor.html?reader=1')
    assert reader.evaluate('typeof window.SiteTheme') == 'undefined'
    assert reader.locator('html').get_attribute('data-theme') != 'dark'
    landing.locator('.theme').click()
    assert reader.locator('html').get_attribute('data-theme') != 'dark'
    assert not errors, errors
    browser.close()
    print('Theme integration passed: public pages, editor, reload, real cross-tab storage, legacy migration and reader isolation.')
