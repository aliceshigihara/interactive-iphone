"""Instagram profile and relationship count rendering in Editor and Reader."""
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
    browser=p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox'])
    for reader in [False,True]:
        doc=html
        if reader:
            doc=doc.replace("const readerMode=new URLSearchParams(location.search).get('reader')==='1';",'const readerMode=true;').replace('async function boot(){','async function boot(){S=MultiDevices.load(template());booted=true;R();return;').replace('<html lang="pt-BR">','<html lang="pt-BR" class="reader-mode">')
        page=browser.new_page(viewport={'width':1440,'height':900},reduced_motion='reduce');errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.route('**/*',lambda r:r.abort())
        page.set_content(doc,wait_until='domcontentloaded');page.wait_for_function('typeof booted!=="undefined" && booted',timeout=10000)
        page.evaluate("document.querySelector('#editor-guide')?.close();document.querySelector('.editor-hello')?.remove();doUnlock();S.profiles=[{id:1,user:'aeri',name:'Aeri',photo:'',fol:'15K',fng:'520'},{id:2,user:'friend',name:'Friend',photo:'',fol:'1.5M',fng:'15,2K'}];S.igAccount=1;S.meId=1;S.posts=[];SharedInstagram.refresh(true);go('ig');InstagramProfile.fromPost(1,'grid')")
        assert page.locator('.ig-profile-stats .ig-stat-link b').all_text_contents()==['15K','520']
        page.locator('.ig-stat-link').first.click()
        assert page.locator('.ig-relations-tabs button').all_text_contents()==['15K Followers','520 Following']
        assert '15000 additional fictional followers' in page.locator('.ig-relation-extra').inner_text()
        page.evaluate("InstagramProfile.fromPost(2,'grid')")
        assert page.locator('.ig-profile-stats .ig-stat-link b').all_text_contents()==['1.5M','15,2K']
        assert page.evaluate("S.profiles[0].fol")=='15K'
        assert not [e for e in errors if 'Invalid URL' not in e],errors
        print(('Reader' if reader else 'Editor')+' Instagram count rendering passed')
        page.close()
    browser.close()
