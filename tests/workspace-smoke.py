"""Browser regression for Workspace A. Run with Playwright and Chromium, from any directory.
Uses localhost and an isolated browser profile; no Firebase publication.
"""
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
import os
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parent.parent
server = ThreadingHTTPServer(('127.0.0.1', 0), partial(SimpleHTTPRequestHandler, directory=str(root)))
Thread(target=server.serve_forever, daemon=True).start()
url = f'http://127.0.0.1:{server.server_port}'
try:
    with sync_playwright() as p:
        args = {'headless': True}
        if os.getenv('CHROMIUM_PATH'):
            args['executable_path'] = os.environ['CHROMIUM_PATH']
        browser = p.chromium.launch(**args)
        page = browser.new_page(viewport={'width':1440,'height':900})
        errors=[]
        page.on('pageerror', lambda err: errors.append(str(err)))
        page.route('**/*', lambda r: r.continue_() if r.request.url.startswith(url) else r.abort())
        page.goto(url+'/editor.html?lang=en',wait_until='domcontentloaded')
        page.wait_for_function('typeof booted!=="undefined" && booted')
        page.evaluate("document.querySelector('#editor-guide')?.close();document.querySelector('.editor-hello')?.remove();doUnlock()")
        assert page.locator('.workspace-category').count()==6
        for cat in ['story','characters','timeline','assets','tools','devices']:
            page.locator(f'.workspace-category[data-category={cat}]').evaluate('(el)=>el.click()')
            assert page.locator('#editor-panel-content').get_attribute('data-category')==cat
        page.evaluate("go('ig')")
        assert page.locator('#editor-panel-ig').is_visible()
        assert page.locator('#workspace-app-picker').input_value()=='ig'
        page.evaluate("TemporalStory.configure('2026-11-29','2026-12-04');doUnlock();go('cal');R()")
        for w,h in [(1440,900),(1024,768),(800,700),(390,844),(320,568)]:
            page.set_viewport_size({'width':w,'height':h})
            page.wait_for_timeout(150)
            for view in (['phone','edit','inspector'] if w<=760 else ['desktop']):
                if view!='desktop':
                    page.evaluate(f"mobileView('{view}',false)")
                    target={'phone':'.ph','edit':'#editor-panel-nav','inspector':'#editor-panel-content'}[view]
                    assert page.locator(target).is_visible(), (w,h,view)
                size=page.evaluate('({w:document.documentElement.scrollWidth,h:document.documentElement.scrollHeight})')
                assert size['w']<=w and size['h']<=h, (w,h,view,size)
        page.set_viewport_size({'width':1440,'height':900})
        with page.expect_popup() as opened:
            page.locator('[data-preview]').click()
        preview=opened.value
        preview.wait_for_url('**/reader.html?preview=**')
        preview.frame_locator('#screen').locator('#lk').wait_for(state='attached')
        preview.close()
        assert not errors,errors
        browser.close()
        print('Workspace smoke passed.')
finally:
    server.shutdown()
