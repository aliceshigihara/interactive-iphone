from pathlib import Path
from urllib.parse import urlparse, unquote
import mimetypes, json, os, re
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent.parent
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH','/usr/bin/chromium'),headless=True,args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':1440,'height':900})
    errors=[]; page.on('pageerror',lambda e: errors.append(str(e)))
    def route(r):
        u=urlparse(r.request.url)
        if u.hostname!='fably.test': return r.abort()
        f=(root/unquote(u.path.lstrip('/'))).resolve()
        if not f.is_file() or root not in f.parents:return r.fulfill(status=404,body='Not found')
        return r.fulfill(path=str(f),content_type=mimetypes.guess_type(f)[0] or 'application/octet-stream')
    page.route('**/*',route)
    if os.getenv('FABLY_IN_MEMORY'):
        html=(root/'editor.html').read_text(); deferred=[]
        def script(m):
            code=(root/m.group(1).split('?')[0]).read_text().replace('</script','<\\/script');tag='<script>'+code+'</script>'
            if 'defer' in m.group(2):deferred.append(tag);return ''
            return tag
        html=re.sub(r'<script src="([^"]+)"([^>]*)></script>',script,html)
        def style(m):
            f=root/m.group(1).split('?')[0];return '<style>'+f.read_text()+'</style>' if f.is_file() else ''
        html=re.sub(r'<link rel="stylesheet" href="([^"]+)"[^>]*>',style,html)
        html=html.replace('</body>', ''.join(deferred)+"<script>const testStore=new Map();kvGet=async k=>StoryStorage.decode(testStore.get(k));kvWrite=async fn=>{fn({put:(v,k)=>testStore.set(k,structuredClone(v)),delete:k=>testStore.delete(k)});return true};</script></body>")
        page.set_content(html,wait_until='domcontentloaded')
    else:
        page.goto('http://fably.test/editor.html?lang=en',wait_until='domcontentloaded',timeout=15000)
    page.wait_for_function('typeof booted!=="undefined" && booted',timeout=15000)
    page.evaluate("document.querySelector('#editor-guide')?.close();document.querySelector('.editor-hello')?.remove();doUnlock();S.profiles=[{id:1,user:'viewer',name:'Viewer',photo:''},{id:2,user:'author',name:'Author',photo:''}];S.igAccount=1;SharedInstagram.refresh(true);go('ig');addStory(2)")
    page.locator('[data-add]').click();page.locator('[data-add-sticker=poll]').click();page.locator('[data-s="0"][data-k="title"]').fill('Seoul or Tokyo?');page.locator('[data-s="0"][data-k="options"]').fill('Seoul\nTokyo');page.locator('[data-s="0"][data-k="votes"]').fill('3,1');page.locator('[data-save]').click()
    page.evaluate('openSty(2)'); assert page.locator('#app .igs-options button').count()==2
    page.locator('#app .igs-options button').first.click();assert page.locator('#app .igs-options button.voted').count()==1
    assert page.evaluate("S.igStoryInteractions.filter(x=>x.type==='poll').length")==1
    page.locator('.igs-footer input').fill('Seoul!');page.locator('.igs-footer button[type=submit]').click();assert page.evaluate('S.igDms.some(x=>x.msgs.some(m=>m.storyReply))')
    page.screenshot(path='/mnt/data/fably-stories-preview.png')
    page.evaluate('IGStories.close();go("pho")');assert page.locator('.photo-tabbar.liquid-tabs').count()==1
    page.locator('.photo-tabbar button').nth(1).click();assert page.locator('.photo-album').count()==1
    page.evaluate("S.notes=[{id:7,title:'Old title',body:'Old text',ts:nowTs()}];EditorStudio.open('search')")
    page.locator('[data-query]').fill('Old title');page.locator('[data-pick]').first.check();page.locator('[data-studio-action=batch]').click();page.locator('[data-replace] [name=find]').fill('Old');page.locator('[data-replace] [name=replacement]').fill('New');page.locator('[data-replace] button').click();assert page.evaluate('S.notes[0].title')=='New title';page.locator('[data-studio-action=undo]').click();assert page.evaluate('S.notes[0].title')=='Old title'
    page.evaluate("document.querySelector('dialog.editor-studio[open]')?.close();go('ig');openSty(2);IGStories.pause()")
    for w,h in [(1440,900),(390,844),(320,568)]:
        page.set_viewport_size({'width':w,'height':h});page.wait_for_timeout(120)
        assert page.evaluate('document.documentElement.scrollWidth')<=w
        assert page.evaluate('document.documentElement.scrollHeight')<=h
    print('Browser smoke passed; page errors:',errors)
    assert not [x for x in errors if not (os.getenv("FABLY_IN_MEMORY") and "Invalid URL" in x)],errors
    browser.close()
