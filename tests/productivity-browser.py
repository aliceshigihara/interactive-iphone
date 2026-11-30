"""Creator productivity browser smoke and visual references (in-memory Chromium)."""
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
    errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.route('**/*',lambda r:r.abort());page.on('dialog',lambda d:d.accept())
    page.set_content(html,wait_until='domcontentloaded');page.wait_for_function('typeof booted!=="undefined" && booted && !!window.Productivity',timeout=10000)
    page.evaluate("document.querySelector('#editor-guide')?.close();document.querySelector('.editor-hello')?.remove();doUnlock()")
    assert page.locator('[data-inspect-mode]').count()==1
    page.evaluate("go('mail')");page.wait_for_timeout(500)
    page.locator('[data-inspect-mode]').click();page.locator('#app [data-prod-kind=mail]').first.click();assert page.locator('.prod-inspector').is_visible()
    page.locator('.prod-inspector button').click();assert page.locator('#f_subj').is_visible();page.locator('#f_subj').fill('Updated subject');page.locator('#okb').click();page.wait_for_function("S.mails[0].subj==='Updated subject'")
    page.locator('[data-global-history=undo]').click();page.wait_for_function("S.mails[0].subj!=='Updated subject'")
    page.locator('[data-global-history=redo]').click();page.wait_for_function("S.mails[0].subj==='Updated subject'")
    page.evaluate("EditorStudio.open('composer')");studio=page.locator('.editor-studio');studio.locator('[data-type]').select_option('notes');studio.locator('[data-text]').fill('First note | Body\nSecond note | Body');page.wait_for_timeout(200)
    assert studio.locator('[data-import]').is_enabled();snapshot(studio.locator('.prod-section'),'productivity-composer-light');studio.locator('[data-import]').click();assert page.evaluate("S.notes.some(n=>n.title==='Second note')")
    studio.locator('[data-studio-action=undo]').click();assert not page.evaluate("S.notes.some(n=>n.title==='Second note')")
    studio.locator('[data-studio-action=redo]').click();assert page.evaluate("S.notes.some(n=>n.title==='Second note')")
    page.evaluate("EditorStudio.open('search')");studio.locator('[data-query]').fill('Second note');studio.locator('[data-pick]').first.check();studio.locator('[data-studio-action=delete-selected]').click();assert not page.evaluate("S.notes.some(n=>n.title==='Second note')")
    studio.locator('[data-studio-action=close]').click();page.evaluate("S.profiles.push({id:42,name:S.chars[0].name,user:'profile'});S.searches=['duplicate','duplicate'];save();R();EditorStudio.open('links')")
    studio.locator('[data-suggestions] input').first.check();studio.locator('[data-link]').click();assert page.evaluate("S.profiles.find(p=>p.id===42).identity.characterId===S.chars[0].id")
    page.evaluate("EditorStudio.open('cleanup')");studio.locator('[data-findings] input:not(:disabled)').first.check();studio.locator('[data-clean]').click();assert page.evaluate('S.searches.length')==1
    page.evaluate("EditorStudio.open('workspace');document.documentElement.dataset.theme='dark'");studio.locator('[data-layout]').select_option('advanced');studio.locator('[data-width=explorer]').fill('240');assert page.locator('body').get_attribute('data-productivity-layout')=='advanced';snapshot(studio.locator('.prod-section'),'productivity-workspace-dark')
    studio.locator('[data-studio-action=close]').click();page.evaluate("addCall()")
    page.locator('#f_dir').select_option('miss');page.locator('#f_name').fill('Sample contact');page.locator('#okb').click();page.wait_for_function("S.calls.some(c=>c.name==='Sample contact')")
    page.evaluate('addCall()');assert page.locator('#f_dir').input_value()=='miss';page.locator('.mb .bt button').first.click()
    # Timeline state is isolated and local changes remain undoable after serialization.
    page.evaluate("TemporalStory.configure('2026-11-16','2026-11-18');Productivity.sync()")
    page.evaluate("S.notes.push({id:9999,title:'Temporal edit',body:'Body',ts:nowTs()});save();R();TemporalStory.serialize()")
    assert page.evaluate("Productivity.replay(true)"), 'timeline undo failed'
    assert not page.evaluate("S.notes.some(n=>n.id===9999)")
    assert page.evaluate("Productivity.replay(false)")
    assert page.evaluate("S.notes.some(n=>n.id===9999)")
    assert page.evaluate("TemporalStory.jump('2026-11-17')")
    assert page.evaluate("Productivity.counts().undo") == 0
    assert page.evaluate("S.notes.some(n=>n.id===9999)")
    # Cross-day scope is a history barrier, preventing partial rollback.
    page.evaluate("TemporalStory.editScoped(s=>{s.owner.name='Shared owner'},'all')")
    assert page.evaluate("Productivity.counts().undo") == 0
    assert not errors,errors
    browser.close();print('Creator productivity browser test passed: inspect, global history, composer, content manager, linking, cleanup, layout and smart defaults.')
