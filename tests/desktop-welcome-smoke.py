"""Test actual asset paths and old preferences with intercepted static HTTP files."""
from pathlib import Path
from urllib.parse import urlparse, unquote
from playwright.sync_api import sync_playwright
import mimetypes
root=Path(__file__).resolve().parent.parent
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    page=b.new_page(viewport={'width':1440,'height':900}); errors=[]; loaded=[]
    def route(r):
        rel=unquote(urlparse(r.request.url).path).removeprefix('/site/')
        f=(root/rel).resolve()
        if f.is_file() and root in f.parents:
            loaded.append(rel); r.fulfill(path=str(f),content_type=mimetypes.guess_type(f.name)[0] or 'application/octet-stream')
        else: r.fulfill(status=404,body='Not found')
    page.route('https://fablyphone.test/**',route)
    page.add_init_script("if(!localStorage.getItem('fablyphone:desktop-prefs'))localStorage.setItem('fablyphone:desktop-prefs',JSON.stringify({theme:'light',wall:'green'}))")
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto('https://fablyphone.test/site/index.html?lang=en')
    page.locator('[data-app=welcome]').wait_for(timeout=5000)
    page.wait_for_function("getComputedStyle(document.body).backgroundImage.includes('tahoe-light.webp')")
    w=page.locator('[data-app=welcome]')
    assert w.locator('h1').inner_text()=='fablyphone.'
    assert 'not part of any story' in w.locator('.welcome-context').inner_text()
    assert w.locator('[data-editor=new]').is_visible()
    assert w.locator('[data-open=mirror]').is_visible()
    page.screenshot(path='/mnt/data/fably-welcome-desktop.png')
    w.locator('[data-open=finder]').click();page.locator('[data-app=finder]').wait_for()
    page.locator('#dock [data-open=welcome]').click()
    for width,height in [(390,844),(320,640)]:
        page.set_viewport_size({'width':width,'height':height})
        w.locator('[data-open=mirror]').scroll_into_view_if_needed()
        assert w.locator('[data-open=mirror]').is_visible()
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth && document.documentElement.scrollHeight<=innerHeight')
    page.set_viewport_size({'width':390,'height':844});page.screenshot(path='/mnt/data/fably-welcome-mobile.png')
    page.set_viewport_size({'width':1440,'height':900})
    assert 'assets/desktop/tahoe-light.webp' in loaded,loaded
    page.locator('#dock [data-open=settings]').click()
    page.locator('[data-app=settings] select').select_option('dark')
    page.wait_for_function("getComputedStyle(document.body).backgroundImage.includes('tahoe-dark.webp')")
    assert 'assets/desktop/tahoe-dark.webp' in loaded,loaded
    page.locator('[data-app=settings] [data-wall=green]').click();page.reload()
    page.wait_for_function("getComputedStyle(document.body).backgroundImage.includes('radial-gradient')")
    assert not errors,errors
    print('PASS: old preference migrated, original light/dark files loaded, new choice survives reload, subdirectory URLs work.')
    b.close()
