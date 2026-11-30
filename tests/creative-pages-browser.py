"""Chromium browser smoke using inlined local files, not live Firebase."""
from pathlib import Path
import re,base64
from playwright.sync_api import sync_playwright
import mimetypes,os
root=Path(__file__).resolve().parent.parent
out=Path(os.getenv('FABLY_PREVIEW_DIR','/tmp'))
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']); context=b.new_context(viewport={'width':1440,'height':900},reduced_motion='reduce');errors=[]
 def data(f):return 'data:'+ (mimetypes.guess_type(f.name)[0] or 'application/octet-stream')+';base64,'+base64.b64encode(f.read_bytes()).decode()
 def load(file,lang):
  html=(root/(file+'.html')).read_text().replace('<head>','<head><base href="https://fably-local.test/'+file+'.html?lang='+lang+'"><script>var store=new Map();Object.defineProperty(window,"localStorage",{configurable:true,value:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)}});</script>',1)
  def styles(m):
   f=root/m.group(1);css=f.read_text();css=re.sub(r"url\(['\"]?(\.\./assets/[^)'\"]+)['\"]?\)",lambda x:'url("'+data((f.parent/x.group(1)).resolve())+'")',css);return '<style>'+css+'</style>'
  html=re.sub(r'<link[^>]*href="(css/[^"?]+)(?:\?[^" ]*)?"[^>]*>',styles,html)
  deferred=[]
  def script(m):
   js=(root/m.group(2)).read_text().replace('location.href','document.baseURI');
   if m.group(2)=='js/creative-home.js':
    import json
    js=js.replace('`assets/brand/${poses[expression]}.webp`',json.dumps({f.stem:data(f) for f in (root/'assets/brand').glob('*.webp')})+'[poses[expression]]')
   wrapped='<script>'+js+'</script>'
   if 'defer' in m.group(1)+m.group(3):deferred.append(wrapped);return ''
   return wrapped
  html=re.sub(r'<script([^>]*)src="(js/[^"?]+)(?:\?[^" ]*)?"([^>]*)></script>',script,html)
  html=re.sub(r'src="(assets/[^"?]+)(?:\?[^" ]*)?"',lambda m:'src="'+data(root/m.group(1))+'"',html)
  html=html.replace('</body>',''.join(deferred)+'</body>');page.set_content(html,wait_until='load')
 page=context.new_page();page.on('pageerror',lambda e:errors.append(str(e)));page.route('**/*',lambda r:r.abort())
 for file in ['index','recursos','sobre','contato','como-usar']:
  for lang in ['pt','en']:
   load(file,lang);page.evaluate('document.fonts.ready');assert page.locator('html').get_attribute('lang')==('pt-BR' if lang=='pt' else 'en');assert page.locator('.top nav a').count()==3
   assert page.locator('main').is_visible();assert page.locator('.theme').is_visible()
   for w in [320,390,768,1024,1440]:
    page.set_viewport_size({'width':w,'height':900});assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),(file,lang,w)
   if lang=='en':
    page.screenshot(path=str(out/f'fably-1204-{file}-light.png'),full_page=True);page.locator('.theme').click();assert page.locator('html').get_attribute('data-theme')=='dark';page.screenshot(path=str(out/f'fably-1204-{file}-dark.png'),full_page=True);page.locator('.theme').click()
   if file=='recursos':
    assert page.locator('.feature-link').count()==29
    assert page.locator('.feature-link img').evaluate_all('async els=>{for(const e of els){e.loading="eager";await e.decode()}return els.every(e=>e.naturalWidth>0)}')
   if file=='contato':
    page.locator('#copy-report').click();page.wait_for_function('document.querySelector("#report-status").textContent.length>0')
   if file=='index':assert page.locator('#projects').count()==0
 assert not errors,errors
 page.emulate_media(reduced_motion='no-preference');load('index','en');page.wait_for_function('document.querySelector(".world").classList.contains("scene-active")');assert page.locator('.fox img').evaluate('e=>getComputedStyle(e).animationName')=='fably-float';old=page.locator('.fox img').get_attribute('src');page.locator('.fox').click();assert old!=page.locator('.fox img').get_attribute('src');page.emulate_media(reduced_motion='reduce');assert page.locator('.fox img').evaluate('e=>getComputedStyle(e).animationName')=='none';assert not errors,errors
 b.close();print('Public pages: 5 pages × 2 languages × 5 widths, theme, report, mascot and reduced motion passed.')
