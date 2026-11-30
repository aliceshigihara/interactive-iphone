"""Guide layout and search in memory, for environments blocking HTTP navigation."""
from pathlib import Path
import base64,mimetypes,re,os,json
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent.parent
out=Path(os.environ.get('FABLY_PREVIEW_DIR','/tmp'))
def data(f):return f'data:{mimetypes.guess_type(f.name)[0]};base64,'+base64.b64encode(f.read_bytes()).decode()
html=(root/'como-usar.html').read_text().replace('<head>','<head><base href="https://fably-local.test/">')
for css in ['creative-home','creative-guide']:
    s=(root/f'css/{css}.css').read_text()
    for f in [root/'assets/roboto-flex-latin.woff2',root/'assets/brand/mark-dark.svg']:s=s.replace('../'+str(f.relative_to(root)),data(f))
    html=re.sub(r'<link rel="stylesheet" href="css/'+css+r'\.css[^"]*">',lambda _: '<style>'+s+'</style>',html)
for path in set(re.findall(r'src="(assets/[^\"]+)"',html)):
    f=root/path
    if f.exists():html=html.replace('src="'+path+'"','src="'+data(f)+'"')
html=html.replace('<script src="js/site-language.js"></script>','<script>document.documentElement.lang=LANG;window.SiteLanguage={lang:LANG.startsWith("pt")?"pt":"en",text:(p,e)=>LANG.startsWith("pt")?p:e};const store=new Map();Object.defineProperty(window,"localStorage",{value:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)}});</script>')
html=re.sub(r'<script src="js/creative-guide.js[^"]*" defer></script>','',html).replace('</body>','<script>'+(root/'js/creative-guide.js').read_text()+'</script></body>')
# Inline the shared theme bootstrap for this offline fixture (after storage setup).
html=re.sub(r'<script src="js/site-theme.js[^"]*"></script>','',html)
html=html.replace('</head>','<script>'+(root/'js/site-theme.js').read_text()+'</script></head>')
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);page=b.new_page(viewport={'width':1440,'height':900});errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.route('**/*',lambda r:r.abort());page.set_content(html.replace('LANG','"pt-BR"'));page.evaluate('document.fonts.ready');assert page.locator('.guide-entry').count()==36;assert page.locator('.guide-group').count()==6;assert page.locator('h1').inner_text()=='Guia do fablyphone.';page.screenshot(path=str(out/'fably-clean-guide.png'))
    page.locator('#guide-search').fill('perspectivas');assert page.locator('#runtime').is_visible();assert not page.locator('#start').is_visible();page.locator('#guide-search').fill('zzzzzzzzz');assert page.locator('#guide-empty').is_visible();page.locator('#guide-search').fill('');assert page.locator('#start').is_visible();page.locator('.theme').click();assert page.locator('html').get_attribute('data-theme')=='dark';page.screenshot(path=str(out/'fably-clean-guide-dark.png'));page.locator('.theme').click()
    for width in [320,390,768,1024,1440]:
        page.set_viewport_size({'width':width,'height':844});page.wait_for_timeout(100);assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),f'Guide overflow {width}'
        if width==390:page.screenshot(path=str(out/'fably-clean-guide-mobile.png'))
    page.close();page=b.new_page();page.on('pageerror',lambda e:errors.append(str(e)));page.route('**/*',lambda r:r.abort());page.set_content(html.replace('LANG','"en"'));assert page.locator('h1').inner_text()=='The fablyphone guide.';assert not errors,errors;b.close();print('Guide memory test passed: 36 entries, 6 categories, search, theme, PT/EN and five widths.')
