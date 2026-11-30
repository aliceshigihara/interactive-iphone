"""Optional real-browser smoke test. Run from project root with Python Playwright + Chromium.
Starts a localhost server; does not publish to Firebase or use an existing browser profile.
"""
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from urllib.parse import quote
import os
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parent.parent
server = ThreadingHTTPServer(('127.0.0.1', 0), partial(SimpleHTTPRequestHandler, directory=str(root)))
Thread(target=server.serve_forever, daemon=True).start()
url = f'http://127.0.0.1:{server.server_port}'
try:
    with sync_playwright() as p:
        kwargs = {'headless': True}
        if os.getenv('CHROMIUM_PATH'):
            kwargs['executable_path'] = os.environ['CHROMIUM_PATH']
        browser = p.chromium.launch(**kwargs)
        page = browser.new_page(viewport={'width': 1440, 'height': 900})
        errors = []
        page.on('pageerror', lambda err: errors.append(str(err)))
        page.route('**/*', lambda route: route.continue_() if route.request.url.startswith(url) else route.abort())
        page.goto(url + '/editor.html?lang=en', wait_until='domcontentloaded')
        page.wait_for_function('typeof booted!=="undefined" && booted')
        page.evaluate('''()=>{TemporalStory.configure('2026-11-30','2026-11-30');StoryFlow.open();const d=document.querySelector('.flow-dialog');d.querySelector('[data-clock]').click();d.querySelector('[data-type]').value='start';d.querySelector('[data-add]').click()}''')
        page.evaluate('''()=>{const d=document.querySelector('.flow-dialog');d.querySelector('[data-type]').value='notification';d.querySelector('[data-add]').click();const field=d.querySelector('[data-field=text]');field.value='Smoke test';field.dispatchEvent(new Event('change',{bubbles:true}));d.querySelector('[data-node]').click();const next=d.querySelector('[data-field=next]');next.selectedIndex=1;next.dispatchEvent(new Event('change',{bubbles:true}));d.querySelector('[data-save]').click()}''')
        assert page.evaluate('StoryFlow.get().nodes.length') == 2
        assert page.evaluate('''async()=>{await flushS();return !!(await kvGet('story:'+IDX.cur))?.storyFlow?.clock}''')
        page.reload(wait_until='domcontentloaded')
        page.wait_for_function('typeof booted!=="undefined" && booted')
        assert page.evaluate('StoryFlow.get().nodes.length') == 2
        page.evaluate('StoryFlow.open()')
        for w,h in [(1440,900),(390,844),(320,568)]:
            page.set_viewport_size({'width':w,'height':h})
            page.wait_for_timeout(100)
            size=page.evaluate('({w:document.documentElement.scrollWidth,h:document.documentElement.scrollHeight})')
            assert size['w'] <= w and size['h'] <= h, size
        page.evaluate("document.querySelector('.flow-dialog').close()")
        token=page.evaluate('''()=> 'raw.'+bytesToB64Url(new TextEncoder().encode(JSON.stringify({app:'iphone-story',name:'Smoke',data:StoryStorage.encode(MultiDeviceModel.publicData(MultiDevices.serialize()))})))''')
        page.goto(url+'/reader.html#story='+quote(token),wait_until='domcontentloaded')
        frame=page.frame_locator('.screen')
        frame.locator('#lk').wait_for(state='attached')
        page.wait_for_function("document.querySelector('#reader-clock') && !document.querySelector('#reader-clock').hidden")
        inner=page.locator('.screen').element_handle().content_frame()
        inner.evaluate('doUnlock()')
        inner.wait_for_function("S.notifs.some(n=>n.body==='Smoke test')")
        assert not errors, errors
        browser.close()
        print('Browser smoke passed.')
finally:
    server.shutdown()
