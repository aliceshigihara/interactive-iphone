"""In-memory integration smoke; HTTP and actual storage are not exercised."""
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
    b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);page=b.new_page(viewport={'width':1440,'height':900},reduced_motion='reduce');errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.route('**/*',lambda r:r.abort());page.set_content(html,wait_until='domcontentloaded');page.wait_for_function('typeof booted!=="undefined" && booted',timeout=5000)
    page.evaluate("document.querySelector('#editor-guide')?.close();document.querySelector('.editor-hello')?.remove();doUnlock()")
    assert page.locator('.workspace-category').count()==6
    assert page.locator(".workspace-brand-icon").get_attribute("src")=="assets/brand/dock.svg"
    page.locator('.workspace-category[data-category=characters]').click();assert page.locator('#editor-panel-content').get_attribute('data-category')=='characters'
    assert page.locator('[data-publish]').evaluate('e=>getComputedStyle(e).backgroundColor')=='rgb(34, 35, 39)'
    page.locator('.studio-nav-trigger').click();assert page.locator('#studio-site-menu').is_visible();assert page.locator('#studio-site-menu nav a').count()==6;page.keyboard.press('Escape');assert not page.locator('#studio-site-menu').is_visible()
    page.locator('#editor-theme-toggle').click();assert page.locator('html').get_attribute('data-theme')=='dark';assert page.locator('[data-publish]').evaluate('e=>getComputedStyle(e).color')=='rgb(23, 24, 27)'
    page.locator('#studio-launch').click();assert page.locator('.editor-studio').is_visible();page.keyboard.press('Escape');assert not errors,errors
    b.close();print('Studio memory smoke passed: workspace, theme, menu, Escape and Studio.')
