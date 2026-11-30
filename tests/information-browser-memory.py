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
    page.evaluate("TemporalStory.configure('2026-11-30','2026-11-30');StoryFlow.open('information')")
    d=page.locator('.information-dialog'); assert d.is_visible()
    d.locator('[data-actor] [name=name]').fill('Minjeong');d.locator('[data-actor] button[type=submit], [data-actor] button.device-primary').first.click()
    d.locator('[data-new-actor]').click();d.locator('[data-actor] [name=name]').fill('Jimin');d.locator('[data-actor] button.device-primary').click()
    d.locator('[data-topic] [name=title]').fill('Dinner');d.locator('[data-topic] button.device-primary').click()
    d.locator('[data-claim] [name=text]').fill('Work dinner');d.locator('[data-claim] button.device-primary').click()
    truth=d.locator('[data-claim] [name=pick]').input_value()
    d.locator('[data-topic] [name=truth]').select_option(truth);d.locator('[data-topic] button.device-primary').click()
    d.locator('[data-new-claim]').click();d.locator('[data-claim] [name=text]').fill('Romantic date');d.locator('[data-claim] [name=kind]').select_option('rumor');d.locator('[data-claim] button.device-primary').click()
    rumor=d.locator('[data-claim] [name=pick]').input_value()
    actor_a=d.locator('[data-belief] [name=actor] option').nth(1).get_attribute('value');actor_b=d.locator('[data-belief] [name=actor] option').nth(2).get_attribute('value')
    d.locator('[data-belief] [name=actor]').select_option(actor_a);d.locator('[data-belief] [name=claim]').select_option(rumor);d.locator('[data-belief] [name=status]').select_option('believes');d.locator('[data-belief] button.device-primary').click()
    assert d.locator('.info-person[data-belief-status=believes]').count()==1
    topic=d.locator('[data-topic] [name=pick]').input_value();d.locator('[data-save]').click()
    flow=page.locator('.flow-dialog');flow.locator('[data-type]').select_option('information');flow.locator('[data-add]').click();flow.locator('[data-field=topic]').select_option(topic);flow.locator('[data-field=actor]').select_option(actor_b);flow.locator('[data-field=infoOperation]').select_option('transmit');flow.locator('[data-field=source]').select_option(actor_a);flow.locator('[data-field=beliefStatus]').select_option('suspects');flow.locator('[data-field=confidence]').fill('40');flow.locator('[data-field=confidence]').press('Tab');flow.locator('[data-field=channel]').select_option('message')
    action=flow.locator('.flow-node.selected').get_attribute('data-node');flow.locator('[data-type]').select_option('time');flow.locator('[data-add]').click();flow.locator('[data-field=day]').fill('2026-11-30');flow.locator('[data-field=time]').fill('09:00');flow.locator('[data-field=next]').select_option(action)
    flow.locator('[data-information]').click();d.locator('[data-preview] [name=date]').fill('2026-11-30');d.locator('[data-preview] [name=time]').fill('10:00');d.locator('[data-preview] .narrative-actions button').first.click();assert d.locator('.info-person[data-belief-status=suspects]').count()==1;assert d.locator('.info-graph').is_visible();assert d.locator('.info-history > div').count()==1
    d.locator('[data-save]').click();flow.locator('[data-save]').click();assert page.evaluate('StoryFlow.get().information.topics.length')==1;assert page.evaluate('StoryFlow.get().nodes.length')==2
    assert page.evaluate("(()=>{const r=StoryFlowModel.runtime(StoryFlow.get());r.tickTime({day:'2026-11-30',minute:600,device:'main',locked:true},['main']);return r.information.log.length})()") == 1
    assert not errors,errors
    b.close();print('Information network browser integration passed: authoring, graph, timeline simulation and saved runtime.')
