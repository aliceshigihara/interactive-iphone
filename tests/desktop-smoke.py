"""Run in Chromium using a routed same-origin static site, with real IndexedDB and no cloud writes."""
from pathlib import Path
from urllib.parse import urlparse, unquote
from mimetypes import guess_type
from playwright.sync_api import sync_playwright
import os
root=Path(__file__).resolve().parent.parent
origin='http://fablyphone.test'
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH','/usr/bin/chromium'),headless=True,args=['--no-sandbox'])
    context=browser.new_context(viewport={'width':1440,'height':900})
    def route(r):
        u=urlparse(r.request.url)
        if u.netloc!='fablyphone.test':return r.abort()
        f=(root/unquote(u.path.lstrip('/') or 'index.html')).resolve()
        if root not in f.parents or not f.is_file():return r.fulfill(status=404,body='Not found')
        r.fulfill(status=200,body=f.read_bytes(),content_type=guess_type(str(f))[0] or 'application/octet-stream')
    context.route('**/*',route)
    page=context.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(origin+'/index.html?lang=en');page.locator('[data-app=welcome]').wait_for()
    page.screenshot(path='/mnt/data/fably-desktop-preview.png') if os.getenv('FablyScreenshots') else None
    page.locator('#dock [data-open=finder]').click();page.locator('[data-app=finder]').wait_for()
    page.locator('[data-app=finder] [data-win=minimize]').click();assert not page.locator('[data-app=finder]').is_visible()
    page.locator('#dock [data-open=finder]').click();assert page.locator('[data-app=finder]').is_visible()
    page.locator('[data-app=finder] [data-win=maximize]').click();assert page.locator('[data-app=finder]').evaluate("e=>e.classList.contains('maximized')")
    page.locator('[data-app=finder] [data-win=maximize]').click()
    page.keyboard.press('Control+k');page.locator('[data-app=spotlight] input').fill('Books');assert page.locator('[data-app=spotlight] .spot-results button').count()==1
    page.keyboard.press('Escape');assert page.locator('[data-app=spotlight]').count()==0
    page.locator('#dock [data-open=settings]').click();page.locator('[data-app=settings] select').select_option('dark');assert page.locator('html').get_attribute('data-theme')=='dark'
    page.locator('[data-app=settings] [data-wall=green]').click();page.reload();page.locator('[data-app=welcome]').wait_for();assert page.locator('html').get_attribute('data-theme')=='dark'
    # Seed two local index records; verify finder reads the actual editor DB.
    page.evaluate("""async()=>{const db=await new Promise((res,rej)=>{const r=indexedDB.open('iphone-stories',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>res(r.result);r.onerror=rej});await new Promise((res,rej)=>{const t=db.transaction('kv','readwrite');t.objectStore('kv').put({cur:'s1',list:[{id:'s1',name:'First'},{id:'s2',name:'Second'}]},'index');t.objectStore('kv').put({owner:{name:'Test'},chats:[],time:'9:41'},'story:s2');t.oncomplete=res;t.onerror=rej});db.close()}""")
    page.locator('#dock [data-open=finder]').click();page.locator('[data-project=s2]').wait_for();page.locator('[data-project=s2]').click();assert page.locator('[data-project-action=open]').is_visible()
    page.locator('#dock [data-open=mirror]').click();frame=page.frame_locator('[data-app=mirror] iframe').frame_locator('#screen');frame.locator('.ph').wait_for(timeout=15000)
    # Verify demo uses bundled content instead of the real local project.
    inner=next(f for f in page.frames if 'editor.html?reader=1' in f.url);inner.wait_for_function('typeof booted!=="undefined" && booted');assert inner.evaluate('S.owner.name')=='Minjeong'
    if os.getenv('FablyScreenshots'):page.screenshot(path='/mnt/data/fably-desktop-mirroring.png')
    for width,height in [(1024,768),(390,844),(320,640)]:
        page.set_viewport_size({'width':width,'height':height});page.wait_for_timeout(100)
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth && document.documentElement.scrollHeight<=innerHeight')
        dock=page.locator('#dock').bounding_box();assert dock['x']>=-1 and dock['x']+dock['width']<=width+1
    page.set_viewport_size({'width':1440,'height':900});page.locator('#dock [data-open=finder]').click();page.locator('[data-project=s2]').wait_for();page.locator('[data-project=s2]').dblclick();page.wait_for_url('**/editor.html*');page.wait_for_function('typeof booted!=="undefined" && booted');assert page.evaluate('IDX.cur')=='s2';page.evaluate("document.querySelector('#editor-guide')?.close();document.querySelector('.editor-hello')?.remove()")
    if os.getenv('FablyScreenshots'):page.screenshot(path='/mnt/data/fably-workspace-neutral.png')
    print('Desktop smoke passed: windows, Spotlight, preferences, real IndexedDB, demo isolation, responsive dock, project opening.');print('Browser errors:',errors)
    browser.close()
