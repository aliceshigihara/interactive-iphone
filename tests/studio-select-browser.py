"""In-memory regression of the real Workspace app picker; HTTP is not exercised."""
from pathlib import Path
import re, os
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent.parent
out=Path(os.getenv('FABLY_PREVIEW_DIR','/tmp'))
html=(root/'editor.html').read_text(); deferred=[]
def styles(m):
    return '<style>'+ (root/m.group(1)).read_text()+'</style>'
html=re.sub(r'<link rel="stylesheet" href="(css/[^"?]+)(?:\?[^" ]*)?">',styles,html)
def script(m):
    f=root/m.group(1);s=f.read_text();
    if f.name in ('site-language.js','site-menu.js'): s=s.replace('location.href','document.baseURI')
    wrapped='<script>'+s.replace('</script','<\\/script')+'</script>'
    if 'defer' in m.group(2): deferred.append(wrapped);return ''
    return wrapped
html=re.sub(r'<script src="(js/[^"?]+)(?:\?[^" ]*)?"([^>]*)></script>',script,html)
html=html.replace('<head>','<head><base href="https://fably-local.test/editor.html?lang=en"><script>const fakeStore=new Map();Object.defineProperty(window,"localStorage",{value:{getItem:k=>fakeStore.get(k)||null,setItem:(k,v)=>fakeStore.set(k,v),removeItem:k=>fakeStore.delete(k)}});Object.defineProperty(window,"indexedDB",{value:{open(){throw new Error("Storage intentionally disabled for memory test")}}});</script>',1)
html=html.replace('</body>',''.join(deferred)+'</body>')
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    page = browser.new_page(viewport={'width':1440,'height':900}, reduced_motion='no-preference')
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.route('**/*',lambda r:r.abort())
    page.set_content(html,wait_until='domcontentloaded')
    page.wait_for_function('typeof booted!=="undefined" && booted',timeout=10000)
    page.evaluate("document.querySelector('#editor-guide')?.close();document.querySelector('.editor-hello')?.remove();doUnlock()")
    trigger=page.locator('#workspace-app-picker + .editor-select-trigger')
    menu=page.locator('.editor-select-list:not([aria-hidden=true])')
    for theme,paper,active,ink in [('light','rgb(251, 251, 250)','rgb(37, 38, 41)','rgb(255, 255, 255)'),('dark','rgb(32, 33, 38)','rgb(238, 238, 239)','rgb(23, 24, 27)')]:
        page.evaluate('(theme)=>document.documentElement.dataset.theme=theme',theme)
        trigger.click()
        menu.wait_for(state='visible')
        page.wait_for_timeout(260)
        assert menu.evaluate('e=>getComputedStyle(e).backgroundColor')==paper
        assert menu.evaluate('e=>getComputedStyle(e).backgroundImage')=='none'
        assert menu.locator('.editor-select-highlight').count()==0
        mail=menu.get_by_role('option',name='Mail',exact=True)
        mail.hover()
        page.wait_for_timeout(150)
        assert mail.get_attribute('data-active') is not None
        assert mail.evaluate('e=>getComputedStyle(e).backgroundColor')==active
        assert mail.evaluate('e=>getComputedStyle(e).color')==ink
        assert menu.locator('[data-active]').count()==1
        page.keyboard.press('ArrowDown')
        assert menu.locator('[data-active]').inner_text()!='Mail'
        assert menu.locator('[data-active]').evaluate('e=>getComputedStyle(e).backgroundColor')==active
        page.keyboard.press('Escape')
        assert menu.count()==0
        trigger.click(); menu.wait_for(state='visible'); page.wait_for_timeout(260)
        menu.get_by_role('option',name='Mail',exact=True).click()
        assert page.locator('#workspace-app-picker').input_value()=='mail'
        trigger.click();menu.wait_for(state='visible');page.wait_for_timeout(260)
        menu.get_by_role('option',name='Home & Lock Screen',exact=True).click()
        assert page.locator('#workspace-app-picker').input_value()=='home'
        print(f'{theme}: real application picker, hover, keyboard, selection and Escape passed')
    assert not errors,errors
    browser.close()
