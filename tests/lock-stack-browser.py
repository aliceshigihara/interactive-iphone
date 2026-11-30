"""Lock notification stack and landing interaction regression (in-memory Chromium)."""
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
from PIL import Image, ImageChops
from io import BytesIO
from urllib.parse import urlparse, unquote
import mimetypes
def route_assets(route):
    path=(root/unquote(urlparse(route.request.url).path).lstrip("/")).resolve()
    if path.is_relative_to(root/"assets") and path.is_file():
        route.fulfill(path=str(path),content_type=mimetypes.guess_type(path.name)[0] or "application/octet-stream")
    else: route.abort()
baseline=root/'tests'/'visual-baselines'
def snapshot(locator,name):
    data=locator.screenshot(animations='disabled'); path=baseline/(name+'.png')
    if os.getenv('FABLY_UPDATE_VISUAL')=='1': path.write_bytes(data);return
    actual=Image.open(BytesIO(data)).convert('RGB'); expected=Image.open(path).convert('RGB')
    assert actual.size==expected.size,(name,actual.size,expected.size)
    delta=ImageChops.difference(actual,expected)
    changed=sum(1 for r,g,b in (delta.get_flattened_data() if hasattr(delta,"get_flattened_data") else delta.getdata()) if max(r,g,b)>24)/(actual.width*actual.height)
    assert changed<=.025,(name,changed)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox']);page=b.new_page(viewport={'width':1440,'height':900},reduced_motion='reduce');errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.route('**/*',route_assets)
    page.set_content(html,wait_until='domcontentloaded');page.wait_for_function('typeof booted!=="undefined" && booted',timeout=10000)
    page.evaluate("document.querySelector('#editor-guide')?.close();document.querySelector('.editor-hello')?.remove();S.ecosystem={autoNotices:false};S.notifs=[{id:'one',app:'msg',title:'Alex',body:'First message',time:'now',createdAt:1},{id:'two',app:'msg',title:'Alex',body:'Second message',time:'now',createdAt:2},{id:'three',app:'mail',title:'Mail',body:'Latest notification',time:'now',createdAt:3}];lockIt();R()")
    page.wait_for_timeout(650)
    page.locator("#nts .notice-stack-card").first.locator("img").evaluate("e=>e.decode()")
    host=page.locator('#nts');rows=host.locator('.notice-stack-card');toggle=host.locator('.notice-stack-toggle')
    assert rows.count()==3
    assert rows.first.is_visible() and not rows.nth(1).is_visible() and not rows.nth(2).is_visible()
    assert host.get_attribute('data-stack-depth')=='2';assert not rows.first.locator('.dx-lock-actions').is_visible()
    assert 'Latest notification' in rows.first.inner_text();assert 'First message' not in host.inner_text()
    assert host.locator('.notice-stack-viewport').evaluate("e=>getComputedStyle(e,'::before').content")=='""'
    snapshot(host,'lock-stack-collapsed')
    toggle.click();assert host.get_attribute('data-expanded') is not None;assert all(rows.nth(i).is_visible() for i in range(3));assert rows.first.locator('.dx-lock-actions').is_visible()
    boxes=[rows.nth(i).bounding_box() for i in range(3)];assert all(a['y']+a['height']<=c['y'] for a,c in zip(boxes,boxes[1:])),boxes
    snapshot(host,'lock-stack-expanded')
    toggle.click();assert not rows.nth(1).is_visible()
    # horizontal swipe dismisses front card, leaving one rear edge
    box=rows.first.bounding_box();x=box['x']+box['width']/2;y=box['y']+20;page.mouse.move(x,y);page.mouse.down();page.mouse.move(x+box['width']*.4,y,steps=6);page.mouse.up();page.wait_for_timeout(400)
    assert rows.count()==2 and host.get_attribute('data-stack-depth')=='1'
    page.evaluate("S.notifs=[{id:'single',app:'msg',title:'Single',body:'Only notification',time:'now'}];R()")
    assert rows.count()==1 and not toggle.is_visible() and rows.first.locator('.dx-lock-actions').is_visible()
    page.evaluate("S.notifs=[];R()")
    assert not host.is_visible();assert page.locator('#capture-launch,#editor-capture').count()==0
    assert not errors,errors
    b.close();print('Lock stack: collapsed/expanded geometry, swipe dismiss, single/empty, capture removal, visual baselines passed.')
