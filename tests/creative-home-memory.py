"""Render the landing in Chromium in restricted environments; storage and URL navigation mocked."""
from pathlib import Path
import base64,mimetypes,re,os,json
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent.parent
out=Path(os.environ.get('FABLY_PREVIEW_DIR','/tmp'))
def data(p):return f'data:{mimetypes.guess_type(p.name)[0]};base64,'+base64.b64encode(p.read_bytes()).decode()
html=(root/'index.html').read_text().replace('<head>','<head><base href="https://fably-local.test/">')
css=(root/'css/creative-home.css').read_text()
for f in [root/'assets/roboto-flex-latin.woff2',root/'assets/brand/mark-dark.svg']:css=css.replace('../'+str(f.relative_to(root)),data(f))
html=re.sub(r'<link rel="stylesheet" href="css/creative-home.css[^\"]*">',lambda _: '<style>'+css+'</style>',html)
for f in (root/'assets/brand').iterdir():
    if f.suffix in ('.webp','.svg'):html=html.replace('src="'+str(f.relative_to(root))+'"','src="'+data(f)+'"')
brand={f.stem:data(f) for f in (root/'assets/brand').glob('*.webp')}
js=(root/'js/creative-home.js').read_text().replace('`assets/brand/${poses[expression]}.webp`','brand[poses[expression]]').replace("'assets/brand/'+(failed?'thinking':search.value?'curious':'reading')+'.webp'","brand[failed?'thinking':search.value?'curious':'reading']").replace("'assets/brand/dock.svg'",json.dumps(data(root/'assets/brand/dock.svg')))
html=html.replace('<script src="js/site-language.js"></script>','<script>window.SiteLanguage={lang:LANG,text:(p,e)=>LANG==="pt"?p:e};const store=new Map();Object.defineProperty(window,"localStorage",{value:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)}});Object.defineProperty(window,"indexedDB",{value:{open(){const r={};setTimeout(()=>{r.result={transaction:()=>({objectStore:()=>({get:k=>{const q={};setTimeout(()=>{q.result=PROJECTS;q.onsuccess()},0);return q}})}),close(){}};r.onsuccess()},0);return r}}});const brand='+json.dumps(brand)+';</script>')
html=re.sub(r'<script src="js/creative-home.js[^\"]*" defer></script>','',html).replace('</body>','<script>'+js+'</script></body>')
# Inline the shared theme bootstrap for this offline fixture (after storage setup).
html=re.sub(r'<script src="js/site-theme.js[^"]*"></script>','',html)
html=html.replace('</head>','<script>'+(root/'js/site-theme.js').read_text()+'</script></head>')
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);page=b.new_page(viewport={'width':1440,'height':900});errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.route('**/*',lambda r:r.abort())
    page.set_content(html.replace('LANG','"en"').replace('PROJECTS','null'));page.evaluate('document.fonts.ready');assert page.locator('.fox img').evaluate('e=>e.complete&&e.naturalWidth>0');page.screenshot(path=str(out/'fably-creative-light.png'),full_page=True)
    assert page.locator('.button').all_text_contents()==['Open Studio','Create a story','Read a demo','Create my story']
    assert '↗' not in page.locator('body').inner_text()
    for selector in ['.wordmark','.hero .intro p','.fox img','.hero .actions .primary','.theme']:
        assert page.locator(selector).evaluate('e=>getComputedStyle(e).userSelect')=='none',selector
    assert page.locator('.fox img').evaluate("e=>!e.dispatchEvent(new DragEvent('dragstart',{bubbles:true,cancelable:true}))")
    assert page.locator('.hero .actions .primary').evaluate("e=>!e.dispatchEvent(new DragEvent('dragstart',{bubbles:true,cancelable:true}))")
    assert page.locator('.hero .actions .primary').get_attribute('href').startswith('editor.html')
    old=page.locator('.fox img').get_attribute('src');page.locator('.fox').click();assert old!=page.locator('.fox img').get_attribute('src');page.locator('.fox img').evaluate('(e,src)=>e.src=src',old);page.locator('.theme').click();assert page.locator('html').get_attribute('data-theme')=='dark';page.screenshot(path=str(out/'fably-creative-dark.png'),full_page=True)
    page.close();page=b.new_page(viewport={'width':1440,'height':900});page.on('pageerror',lambda e:errors.append(str(e)));page.route('**/*',lambda r:r.abort());page.set_content(html.replace('LANG','"pt"').replace('PROJECTS',json.dumps({'list':[{'id':'s1','name':'Something Unsaid'},{'id':'s2','name':'<Draft> story'}]})));assert page.locator('#projects,#project-list,#project-search').count()==0
    assert page.locator('.button').all_text_contents()==['Abrir Studio','Criar história','Ler uma história','Criar minha história']
    assert '↗' not in page.locator('body').inner_text()
    for w,h in [(320,700),(390,844),(768,900),(1024,768),(1440,900)]:
        page.set_viewport_size({'width':w,'height':h});page.wait_for_timeout(100);assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),f'overflow {w}';assert page.locator('.hero .actions .primary').is_visible();
        if w==390:page.screenshot(path=str(out/'fably-creative-mobile.png'),full_page=True)
    assert not errors,errors
    print('Memory smoke passed: 5 widths, PT/EN, theme, mascot, no project section.');b.close()
