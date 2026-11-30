"""UI smoke for restricted environments. Storage is mocked, navigation is not tested."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os,re,base64,mimetypes
assets={f"assets/brand/{f.name}":f"data:{mimetypes.guess_type(f.name)[0]};base64,{base64.b64encode(f.read_bytes()).decode()}" for f in (Path(__file__).resolve().parent.parent/"assets/brand").iterdir() if f.is_file() and f.suffix in (".svg",".webp")}
root=Path(__file__).resolve().parent.parent
html=(root/'index.html').read_text().replace('<head>','<head><base href="https://fablyphone.test/">')
html=html.replace('<script src="js/site-language.js"></script>','<script>window.SiteLanguage={lang:"en",text:(p,e)=>e};const store=new Map([["fablyphone:desktop-prefs",JSON.stringify({wall:"green",theme:"light"})]]);Object.defineProperty(window,"localStorage",{value:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)}});Object.defineProperty(window,"indexedDB",{value:{open(){const r={};setTimeout(()=>{r.result={transaction:()=>({objectStore:()=>({get:k=>{const q={};setTimeout(()=>{q.result=k==="index"?{cur:"s1",list:[{id:"s1",name:"First"},{id:"s2",name:"Second"}]}:null;q.onsuccess()},0);return q}})}),close(){}};r.onsuccess()},0);return r}}});</script>')
css=(root/'css/desktop/desktop.css').read_text().replace('../../assets/roboto-flex-latin.woff2','data:font/woff2;base64,'+base64.b64encode((root/'assets/roboto-flex-latin.woff2').read_bytes()).decode());
for k,v in assets.items(): css=css.replace("../../"+k,v)
html=re.sub(r'<link rel="stylesheet" href="css/desktop/desktop.css(?:\?[^"]*)?">',lambda m:'<style>'+css+'</style>',html)
for js in ['js/story-storage.js','js/desktop/window-manager.js','js/desktop/desktop.js']:
    script=(root/js).read_text();
    if js.endswith('desktop.js'):
        for f in (root/'assets/desktop').glob('*.webp'):
            script=script.replace("wallUrl('"+f.name+"')","'url(data:image/webp;base64,"+base64.b64encode(f.read_bytes()).decode()+")'")
    if js.endswith('desktop.js'):
        for f in (root/'assets/iphone-icons').glob('*.png'):
            script=script.replace(f.name,f.name) # icons handled by request routes / below
        script=script.replace('src="assets/iphone-icons/${a.img}"','src="${imageMap[a.img]||\'\'}"')
        import json
        imageMap={f.name:'data:image/png;base64,'+base64.b64encode(f.read_bytes()).decode() for f in (root/'assets/iphone-icons').glob('*.png')}
        script='const imageMap='+json.dumps(imageMap)+';'+script
        script=script.replace('assets/brand/${pose}.webp', '${brandMap[pose]}')
        script='const brandMap='+json.dumps({Path(k).stem:v for k,v in assets.items() if k.endswith('.webp')})+';'+script
        for k,v in assets.items(): script=script.replace(k,v)
    html=re.sub(r'<script src="'+re.escape(js)+r'(?:\?[^"]*)?" defer></script>','',html)
    html=html.replace('</body>',f'<script>{script}</script></body>')
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);page=b.new_page(viewport={'width':1440,'height':900});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    page.set_default_timeout(3000);page.set_content(html,wait_until='domcontentloaded');page.locator('[data-app=welcome]').wait_for(timeout=5000)
    assert page.locator('[data-app=welcome] h1').inner_text()=='fablyphone.';assert 'not part of any story' in page.locator('.welcome-context').inner_text();assert page.locator('[data-app=welcome] [data-editor=new]').is_visible();assert page.locator('[data-app=welcome] [data-open=mirror]').is_visible();page.locator('[data-app=welcome] [data-open=finder]').click();page.locator('[data-app=finder]').wait_for();page.locator('[data-app=finder] [data-win=close]').click();page.mouse.move(0,70)
    assert page.evaluate("JSON.parse(localStorage.getItem('fablyphone:desktop-prefs')).wall === 'blue'");assert page.evaluate("getComputedStyle(document.body).backgroundImage.includes('data:image/webp')");page.wait_for_timeout(250);assert page.locator('.welcome-mascot').evaluate('e=>e.complete && e.naturalWidth>0');assert page.locator('#dock [data-open=studio] img').evaluate('e=>e.complete && e.naturalWidth>0');page.screenshot(path='/mnt/data/fably-brand-desktop.png')
    page.locator('#dock [data-open=finder]').click();page.locator('[data-project=s2]').wait_for();page.locator('[data-project=s2]').click();assert page.locator('[data-project-action=open]').is_visible()
    query=page.locator('[data-app=finder] [data-project-search]');query.fill('no-such-project-123');page.locator('.brand-empty img').wait_for();assert page.locator('.brand-empty img').evaluate('e=>e.complete && e.naturalWidth>0');query.fill('');page.locator('[data-project=s2]').click();page.locator('[data-layout=list]').click();assert page.locator('.finder-columns').is_visible();page.locator('[data-project=s2]').click(button='right');assert page.locator('[data-context-action=export]').is_visible();page.keyboard.press('Escape');page.screenshot(path='/tmp/fably-welcome-finder.png')
    page.locator('#menu-bar [data-menu=system]').click();page.locator('[data-about]').click();assert page.locator('#desktop-alert').is_visible();page.locator('#desktop-alert button').click()
    page.locator('[data-app=finder] [data-win=minimize]').click();assert not page.locator('[data-app=finder]').is_visible();page.locator('#dock [data-open=finder]').click();assert page.locator('[data-app=finder]').is_visible()
    page.locator('[data-app=finder] [data-win=maximize]').click();assert page.locator('[data-app=finder]').evaluate("e=>e.classList.contains('maximized')");page.locator('[data-app=finder] [data-win=maximize]').click()
    page.keyboard.press('Control+k');page.locator('[data-app=spotlight] input').fill('Books');assert page.locator('[data-app=spotlight] .spot-results button').count()==1;page.keyboard.press('Escape')
    page.locator('#dock [data-open=settings]').click();page.locator('[data-app=settings] select').select_option('dark');assert page.locator('html').get_attribute('data-theme')=='dark';page.locator('[data-app=settings] [data-wall=tahoeDark]').click()
    page.wait_for_timeout(250);page.locator('#dock [data-open=welcome]').click();page.screenshot(path='/mnt/data/fably-brand-dark.png')
    for width,height in [(1024,768),(390,844),(320,640)]:
        page.set_viewport_size({'width':width,'height':height});page.wait_for_timeout(150);assert page.evaluate('document.documentElement.scrollWidth<=innerWidth && document.documentElement.scrollHeight<=innerHeight');dock=page.locator('#dock').bounding_box();assert dock['x']>=-1 and dock['x']+dock['width']<=width+1
    page.set_viewport_size({'width':390,'height':844});page.locator('#dock [data-open=welcome]').click();page.screenshot(path='/mnt/data/fably-brand-mobile.png');assert not errors,errors;print('Memory smoke passed (mocked storage, no navigation)');b.close()
