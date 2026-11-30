"""In-memory browser integration. No network or Firebase; inline local assets.
The browser runtime here may block HTTP navigation. The reader shell and its two
real app documents are inlined as srcdoc, with a fixed fixture and opaque-origin
postMessage adaptation. Production deployments still need a hosted smoke test.
"""
from pathlib import Path
import re, json, os
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parent.parent
DAY='2026-11-30'
def inline(name, transform=lambda p,s:s):
    html=(ROOT/name).read_text();deferred=[]
    def script(m):
        path=m.group(1).split('?')[0];code=transform(path,(ROOT/path).read_text()).replace('</script','<\\/script');tag='<script>'+code+'</script>'
        if 'defer' in m.group(2):deferred.append(tag);return ''
        return tag
    html=re.sub(r'<script src="([^"]+)"([^>]*)></script>',script,html)
    html=re.sub(r'<link rel="stylesheet" href="([^"]+)"[^>]*>',lambda m:'<style>'+(ROOT/m.group(1).split('?')[0]).read_text()+'</style>' if (ROOT/m.group(1).split('?')[0]).is_file() else '',html)
    return html.replace('</body>',''.join(deferred)+'</body>')
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH','/usr/bin/chromium'),headless=True,args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':1440,'height':900});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    page.route('**/*',lambda r:r.abort())
    editor=inline('editor.html').replace('</body>',"<script>const testStore=new Map();kvGet=async k=>StoryStorage.decode(testStore.get(k));kvWrite=async fn=>{fn({put:(v,k)=>testStore.set(k,structuredClone(v)),delete:k=>testStore.delete(k)});return true};</script></body>")
    page.set_content(editor,wait_until='domcontentloaded');page.wait_for_function('typeof booted!=="undefined" && booted')
    page.evaluate("document.querySelector('#editor-guide')?.close();document.querySelector('.editor-hello')?.remove();TemporalStory.configure('2026-11-30','2026-11-30');StoryFlow.open()")
    page.locator('[data-narrative]').click();page.locator('[data-new]').click();page.locator('[data-variable-form] [name=id]').fill('jimin.jealousy');page.locator('[data-variable-form] [name=initial]').fill('10');page.locator('[data-variable-form] button[type=submit]').click();page.locator('[data-perspective] [name=mode]').select_option('dual');page.locator('[data-perspective] [name=allowReplay]').check();page.locator('[data-perspective] button[type=submit]').click();page.locator('.narrative-dialog [data-save]').click();page.locator('.flow-dialog [data-save]').click();assert page.evaluate('StoryFlow.get().variables[0].id')=='jimin.jealousy'
    fixture=page.evaluate('''()=>{const day='2026-11-30',base=blank();base.owner={name:'Jimin',photo:''};base.chars=[{id:1,name:'Minjeong',devicePeer:'b'}];base.chats=[{id:1,mem:[1],msgs:[],cursor:1}];const other=blank();other.owner={name:'Minjeong',photo:''};other.chars=[{id:1,name:'Jimin',devicePeer:'main'}];other.chats=[{id:1,mem:[1],msgs:[],cursor:1}];const a=TemporalEngine.create(base,day,day),b=TemporalEngine.create(other,day,day);return {...a.base,temporal:a.temporal,multiDevices:{version:1,primaryName:'Jimin',active:'main',others:[{id:'b',name:'Minjeong',release:'',public:true,data:{...b.base,temporal:b.temporal}}]},storyFlow:{clock:true,start:'09:00',variables:[{id:'v',type:'number',initial:0}],perspectives:{mode:'dual',secondary:'b',allowReplay:true},nodes:[{id:'t',type:'time',day,time:'09:15',device:'b',next:'add'},{id:'add',type:'variable',variable:'v',operation:'add',operand:'1',next:'send'},{id:'send',type:'send',device:'main',app:'msg',chat:'1',text:'Test {{v}}'}]}}}''')
    fixture_json=json.dumps(fixture,separators=(',',':')).replace('</','<\\/')
    def app(peer):
        def trans(path,s):
            # opaque-origin srcdoc: preserve message sender checks, adapt targetOrigin
            s=s.replace(',location.origin)',",'*')")
            if path=='js/story-flow.js':s=s.replace("peerMode=new URLSearchParams(location.search).get('perspective')==='secondary'",'peerMode='+str(peer).lower())
            if path=='js/editor-core.js':
                s=s.replace("const readerMode=new URLSearchParams(location.search).get('reader')==='1';",'const readerMode=true;')
                if not peer:s=s.replace('async function boot(){',f'async function boot(){{ S=MultiDevices.load({fixture_json});booted=true;R();return;')
            return s
        return inline('editor.html',trans).replace('<html lang="pt-BR">','<html lang="pt-BR" class="reader-mode reader-embedded">')
    shell=inline('reader.html').replace("new URL('editor.html?reader=1',location.href)","new URL('editor.html?reader=1','https://fably.test/')");shell=shell.replace(',location.origin)',",'*')")
    # Embed as JS string, safely escape script terminators.
    encode=lambda s:json.dumps(s).replace('</','<\\/')
    shell=shell.replace('screen.src=appUrl.href;', 'screen.srcdoc='+encode(app(False))+';').replace("peerFrame.src='editor.html?reader=1&perspective=secondary&lang='+lang;",'peerFrame.srcdoc='+encode(app(True))+';')
    page.set_content(shell,wait_until='domcontentloaded')
    page.wait_for_function("document.querySelector('#screen').contentWindow.StoryFlow?.runtime && document.querySelector('.device.secondary iframe')?.contentWindow.StoryFlow?.peerMode",timeout=12000)
    page.wait_for_function("document.querySelector('.device.secondary iframe').contentWindow.MultiDevices?.id()==='b'",timeout=12000)
    page.evaluate("document.querySelector('#screen').contentWindow.StoryFlow.chooseTime('09:15')")
    page.wait_for_function("document.querySelector('#screen').contentWindow.StoryFlow.runtime().state.values.get('v')===1")
    page.wait_for_function("document.querySelector('.device.secondary iframe').contentWindow.StoryFlow.readerState().time==='09:15'")
    page.wait_for_function("document.querySelector('.device.secondary iframe').contentWindow.eval('S.chats[0].msgs.some(x=>x.t===\"Test 1\")')")
    assert page.evaluate("document.querySelector('#screen').contentWindow.eval('S.chats[0].msgs.filter(x=>x.t===\"Test 1\").length')")==1
    page.locator('#replay-toggle').click();page.locator('#replay-date').fill(DAY);page.locator('#replay-time').fill('09:00');page.locator('#peer-select').select_option('b');page.locator('#replay-apply').click()
    page.wait_for_function("document.querySelector('.device.secondary iframe')?.contentWindow.StoryFlow?.isReplay()")
    assert page.evaluate("document.querySelector('#screen').contentWindow.StoryFlow.runtime().state.values.get('v')")==1
    assert page.evaluate("document.querySelector('.device.secondary iframe').contentWindow.eval('S.chats[0].msgs.length')")==0
    for w,h in [(1440,900),(390,844),(320,568)]:
        page.set_viewport_size({'width':w,'height':h});page.wait_for_timeout(80)
        assert page.evaluate('document.documentElement.scrollWidth')<=w
        assert page.evaluate('document.documentElement.scrollHeight')<=h
    relevant=[x for x in errors if 'Invalid URL' not in x and 'opaque' not in x.lower()];assert not relevant,relevant
    print('Narrative browser integration passed; opaque-origin diagnostics:',errors)
    browser.close()
