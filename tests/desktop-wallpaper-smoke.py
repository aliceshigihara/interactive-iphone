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
    page.goto('https://fablyphone.test/site/index.html')
    page.locator('[data-app=welcome]').wait_for(timeout=5000)
    page.wait_for_function("getComputedStyle(document.body).backgroundImage.includes('tahoe-light.webp')")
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
