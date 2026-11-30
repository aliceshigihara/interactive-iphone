"""Serve package through Chromium request interception; exercises real origin storage without network server."""
from pathlib import Path
from urllib.parse import urlparse, unquote
import mimetypes, os
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parent.parent
OUT=Path(os.environ.get('FABLY_PREVIEW_DIR','/tmp'))
ORIGIN='https://fably-local.test'
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox'])
    context=browser.new_context(viewport={'width':1440,'height':900})
    def serve(route):
        parsed=urlparse(route.request.url)
        if parsed.netloc!='fably-local.test': return route.abort()
        f=(ROOT/unquote(parsed.path.lstrip('/') or 'index.html')).resolve()
        if not f.is_relative_to(ROOT) or not f.is_file(): return route.fulfill(status=404,body='Not found')
        route.fulfill(status=200,content_type=mimetypes.guess_type(f.name)[0] or 'application/octet-stream',body=f.read_bytes())
    context.route('**/*',serve)
    page=context.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(ORIGIN+'/index.html?lang=en');page.evaluate('document.fonts.ready')
    assert page.locator('.fox img').evaluate('e=>e.complete && e.naturalWidth>0')
    assert page.locator('.wordmark').inner_text()=='fablyphone.'
    page.screenshot(path=str(OUT/'fably-creative-light.png'),full_page=True)
    page.locator('.fox').click();assert 'happy.webp' in page.locator('.fox img').get_attribute('src')
    page.locator('.theme').click();assert page.locator('html').get_attribute('data-theme')=='dark'
    page.reload();assert page.locator('html').get_attribute('data-theme')=='dark'
    page.screenshot(path=str(OUT/'fably-creative-dark.png'),full_page=True)
    page.goto(ORIGIN+'/index.html?lang=pt');assert page.locator('#projects,#project-list,#project-search').count()==0
    page.locator('.theme').click()
    for w,h in [(320,700),(390,844),(768,900),(1024,768),(1440,900)]:
        page.set_viewport_size({'width':w,'height':h});page.wait_for_timeout(120)
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),f'horizontal overflow at {w}'
        assert page.locator('.hero .actions .primary').is_visible()
        if w==390:page.screenshot(path=str(OUT/'fably-creative-mobile.png'),full_page=True)
    assert 'demo=after-hours' in page.locator('.phone').get_attribute('href');assert 'desktopAction=new' in page.locator('.hero .actions .primary').get_attribute('href')
    assert not errors,errors
    print('Landing smoke passed: no project list, theme, PT/EN, mascot, 5 widths and navigation URLs.')
    browser.close()
