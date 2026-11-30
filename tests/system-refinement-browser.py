"""System refinement interaction tests and pixel regression baselines (in-memory Chromium)."""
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
baseline=root/'tests'/'visual-baselines';baseline.mkdir(exist_ok=True)
update=os.getenv('FABLY_UPDATE_VISUAL')=='1'
def snapshot(locator,name):
    data=locator.screenshot(animations='disabled');path=baseline/(name+'.png')
    if update: path.write_bytes(data);return
    assert path.exists(),f'Missing baseline {name}; use FABLY_UPDATE_VISUAL=1 only after reviewing UI changes'
    actual=Image.open(BytesIO(data)).convert('RGB');expected=Image.open(path).convert('RGB')
    assert actual.size==expected.size,(name,actual.size,expected.size)
    delta=ImageChops.difference(actual,expected);changed=sum(1 for r,g,b in (delta.get_flattened_data() if hasattr(delta,"get_flattened_data") else delta.getdata()) if max(r,g,b)>24)/(actual.width*actual.height)
    if changed>.025:
        (out/(name+'-actual.png')).write_bytes(data);delta.save(out/(name+'-diff.png'))
    assert changed<=.025,f'{name}: {changed:.2%} pixels changed (threshold 2.5%)'
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':1440,'height':900},reduced_motion='reduce',device_scale_factor=1)
    errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.route('**/*',lambda r:r.abort())
    page.set_content(html,wait_until='domcontentloaded');page.wait_for_function('typeof booted!=="undefined" && booted',timeout=10000)
    page.evaluate("document.querySelector('#editor-guide')?.close();document.querySelector('.editor-hello')?.remove();doUnlock()")
    page.evaluate("go('mail');nativeOpen('mail',0)")
    assert page.evaluate("IOSNavigation.depth('mail')")==2
    assert page.evaluate('mid')==0
    page.keyboard.press('Alt+ArrowLeft');assert page.evaluate('mid') is None
    page.evaluate("nativeOpen('mail',0)");assert page.locator('#scr').get_attribute('data-ios-back')=='true'
    page.wait_for_timeout(650)
    edge=page.locator('.ios-back-edge').bounding_box();assert edge
    x=edge['x']+edge['width']/2;y=edge['y']+100
    page.mouse.move(x,y);page.mouse.down();page.mouse.move(x+100,y,steps=8);page.mouse.up()
    assert page.evaluate('mid') is None,'edge swipe did not return to inbox'
    page.evaluate("nativeOpen('mail',0);go(null)");page.wait_for_function('cur===null')
    page.evaluate("go('nt',document.createElement('div'));openNote(S.notes[0].id)");assert page.evaluate("IOSNavigation.depth('nt')")==2
    page.evaluate("go(null)");page.wait_for_function('cur===null')
    page.evaluate("homeSwitch(homeLayout().loc.mail||0)")
    page.locator("#gr [onclick^=\"go('mail'\"]").click()
    assert page.evaluate('mid')==0,'Home launch should resume previous mail route'
    page.wait_for_timeout(450);snapshot(page.locator('#app'),'mail-detail')
    assert page.evaluate("IOSNavigation.depth('nt')")==2
    page.evaluate("go('nt');openNote(S.notes[0].id);IOSNavigation.back()")
    assert page.evaluate('nview')==1
    page.evaluate("go('st')");toggle=page.locator('#app .ios-kit-switch');assert toggle.count()==1
    old=toggle.get_attribute('aria-checked');toggle.click();assert toggle.get_attribute('aria-checked')!=old
    assert page.locator('#app .sbar svg').count()==1
    page.wait_for_timeout(450);snapshot(page.locator('#app'),'settings-switch')
    page.evaluate("DeviceExperience.center()");page.wait_for_timeout(180);snapshot(page.locator('#dx-panel'),'notification-center');page.evaluate('DeviceExperience.close()')
    page.evaluate("S.walletCards=[{issuer:'Demo Bank',brand:'Visa',tier:'Classic',last4:'1234'}];go('wallet')");page.wait_for_timeout(450);snapshot(page.locator('#app'),'wallet')
    page.evaluate("go(null)");page.wait_for_function('cur===null')
    assert page.locator('[data-command-palette]').count()==1
    page.keyboard.press('Control+k');palette=page.locator('.command-palette');assert palette.is_visible()
    search=palette.locator('input');search.fill('Mail');assert palette.locator('[role=option]').count()>=1
    search.fill('app:mail');assert palette.locator('[role=option]').count()==1
    search.press('Enter');assert not palette.is_visible();assert page.evaluate('cur')=='mail'
    page.keyboard.press('Control+k');assert palette.is_visible();search.fill('does not exist');assert palette.locator('.command-empty').is_visible();page.keyboard.press('Escape');assert not palette.is_visible()
    # actual popup and real author fields; compare isolated stable elements, not whole dynamic screens
    page.evaluate("go(null)");page.wait_for_function('cur===null')
    trigger=page.locator('#workspace-app-picker + .editor-select-trigger')
    for theme in ['light','dark']:
        page.evaluate('(theme)=>document.documentElement.dataset.theme=theme',theme)
        trigger.click();menu=page.locator('.editor-select-list:not([aria-hidden=true])');menu.wait_for(state='visible');menu.get_by_role('option',name='Mail',exact=True).hover();page.wait_for_timeout(180)
        snapshot(menu,'app-picker-'+theme);page.keyboard.press('Escape')
        page.keyboard.press('Control+k');search.fill('app:mail');snapshot(palette,'command-palette-'+theme);page.keyboard.press('Escape')
        page.evaluate("(()=>{const d=document.createElement('dialog');d.id='visual-controls';d.innerHTML='<div style=\"padding:12px;display:grid;gap:12px\"><label><input type=checkbox checked> Enabled</label><label><input type=checkbox> Disabled</label><label><input type=radio checked> Selected</label></div>';document.body.append(d);d.showModal()})()")
        page.wait_for_timeout(100);snapshot(page.locator('#visual-controls'),'controls-'+theme);page.evaluate("document.querySelector('#visual-controls').close();document.querySelector('#visual-controls').remove()")
    assert not errors,errors
    browser.close();print('Editor navigation, edge swipe, command palette, shared UI and visual regression passed.')
    reader_html=html.replace("const readerMode=new URLSearchParams(location.search).get('reader')==='1';",'const readerMode=true;').replace('async function boot(){','async function boot(){S=MultiDevices.load(template());booted=true;R();return;').replace('<html lang="pt-BR">','<html lang="pt-BR" class="reader-mode">')
    browser=p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox']);page=browser.new_page(viewport={'width':390,'height':844},reduced_motion='reduce');errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.route('**/*',lambda r:r.abort());page.set_content(reader_html,wait_until='domcontentloaded');page.wait_for_function('typeof booted!=="undefined" && booted')
    page.evaluate("doUnlock();go('mail');nativeOpen('mail',0)");assert page.evaluate("IOSNavigation.depth('mail')")==2
    page.evaluate('IOSNavigation.back()');assert page.evaluate('mid') is None
    assert page.evaluate('CommandPalette.open()') is False;assert page.locator('.command-palette').count()==0
    assert not errors,errors
    browser.close();print('Reader navigation and author-only commands passed.')
