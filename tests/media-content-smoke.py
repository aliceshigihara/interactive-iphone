from playwright.sync_api import sync_playwright
from pathlib import Path
import mimetypes, urllib.parse, re
base=Path(__file__).resolve().parent.parent; origin='http://fably.test'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=__import__('os').environ.get('CHROMIUM_PATH','/usr/bin/chromium'),headless=True,args=['--no-sandbox']);page=b.new_page(viewport={'width':1440,'height':900});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 html=(base/'editor.html').read_text();deferred=[]
 def script(m):
  path=m.group(1).split('?')[0];code=(base/path).read_text().replace('</script','<\/script');tag='<script>'+code+'</script>'
  if 'defer' in m.group(2):deferred.append(tag);return ''
  return tag
 html=re.sub(r'<script src="([^"]+)"([^>]*)></script>',script,html)
 def style(m):
  f=base/m.group(1).split('?')[0];return '<style>'+f.read_text()+'</style>' if f.is_file() else ''
 html=re.sub(r'<link rel="stylesheet" href="([^"]+)"[^>]*>',style,html)
 html=html.replace('</body>', ''.join(deferred)+"<script>const testStore=new Map();kvGet=async k=>StoryStorage.decode(testStore.get(k));kvWrite=async fn=>{fn({put:(v,k)=>testStore.set(k,structuredClone(v)),delete:k=>testStore.delete(k)});return true};</script></body>")
 page.set_content(html,wait_until='domcontentloaded')
 page.wait_for_function('typeof booted!=="undefined"&&booted',timeout=10000)
 page.wait_for_timeout(800); print('boot',page.evaluate('booted'),errors)
 page.evaluate("document.querySelector('#editor-guide')?.close();document.querySelector('.editor-hello')?.remove();doUnlock()")
 page.evaluate("S.chats=[{id:123,mem:[1],base:nowTs(),cursor:nowTs(),msgs:Array.from({length:200},(_,i)=>({m:1,t:'Message '+i,ts:nowTs()}))}];S.chars=[{id:1,name:'Test',photo:''}];go('msg');cid=123;R()")
 print('paging',page.locator('[data-sc-msg]').count());assert page.locator('[data-sc-msg]').count()==160
 page.locator('[data-chat-older]').evaluate('(e)=>e.click()');assert page.locator('[data-sc-msg]').count()==200
 page.evaluate("S.chats[0].msgs.at(-1).media={kind:'link',title:'Test link',url:'https://example.org'};S.chats[0].msgs.at(-1).behaviour='edited';S.chats[0].typing=true;R()")
 assert page.locator('[data-interactive-open]').count()==1;assert page.locator('.chat-typing').count()==1
 page.locator('[data-interactive-open]').evaluate('(e)=>e.click()');assert page.locator('dialog.interactive-dialog[open]').count()==1
 page.locator('dialog.interactive-dialog[open] [data-close]').click()
 page.evaluate("EditorStudio.open('generate')");page.locator('.generator-studio form [type=submit]').click();assert page.locator('[data-apply]').count()==1
 page.locator('[data-apply]').click();assert page.evaluate('S.chars.length')==6
 page.evaluate("document.querySelector('dialog.editor-studio[open]').close();EditorStudio.open('check')");assert page.locator('.performance-summary').count()==1
 page.evaluate("document.querySelector('dialog.editor-studio[open]').close();S.chats[0].msgs.at(-1).behaviour='unsent';R()")
 assert page.locator('[data-interactive-open]').count()==0;assert page.locator('.chat-unsent').count()==1
 page.evaluate("S.appVisibility=Array.from(new Set([...visibleApps(),'msg','wa','ka','ig']));S.waChats=[{id:124,mem:[1],base:nowTs(),cursor:nowTs(),msgs:[]}];S.kaChats=[{id:125,mem:[1],base:nowTs(),cursor:nowTs(),msgs:[]}];S.profiles.push({id:777,user:'testprofile',name:'Test profile',photo:'',bio:'',fol:'0',fng:'0'});save();R()")
 for app,setup in [('msg','cid=123'),('wa','cid=124'),('ka','cid=125'),('ig',"igv={t:'dm',id:777}")]:
  page.evaluate(f"go('{app}');{setup};R()")
  page.locator('[data-interactive-compose]').evaluate('(el)=>el.click()')
  d=page.locator('dialog.interactive-dialog[open]');assert d.count()==1,app
  d.locator('[name=kind]').select_option('location');d.locator('[name=title]').fill('Seoul');d.locator('[name=detail]').fill('Office');d.locator('[type=submit]').click()
  assert page.locator('[data-interactive-open]').count()>=1,app
  page.locator('[data-interactive-open]').last.evaluate('(e)=>e.click()');assert page.locator('dialog.interactive-dialog[open]').count()==1,app
  page.locator('dialog.interactive-dialog[open] [data-close]').click();print('media flow',app)
 page.evaluate("go('msg');cid=123;R()")
 page.locator('[data-interactive-compose]').evaluate('(e)=>e.click()');d=page.locator('dialog.interactive-dialog[open]');d.locator('[name=kind]').select_option('document');d.locator('[name=file]').set_input_files({'name':'test.pdf','mimeType':'application/pdf','buffer':b'%PDF-1.4\n%%EOF'});d.locator('[type=submit]').click();page.wait_for_timeout(100);assert page.evaluate("S.chats[0].msgs.at(-1).media.kind")=='document'
 print('PDF import OK')
 page.evaluate("S.photos=Array.from({length:30},()=> 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jR1sAAAAASUVORK5CYII=');go('pho');photoTab='library';R()")
 assert page.locator('.photo-tile').count()==30
 assert page.locator('.photo-tile img[loading=lazy]').count()==18
 page.locator('.photo-tile').first.evaluate('(el)=>el.click()');assert page.locator('.photo-film img').count()==30
 page.evaluate('vPhotoClose()');print('Lazy photo grid and filmstrip OK')
 for w,h in [(1440,900),(390,844),(320,568)]:
  page.set_viewport_size({'width':w,'height':h});page.wait_for_timeout(120)
  if w<761: page.evaluate("mobileView('phone',false)")
  size=page.evaluate('({w:document.documentElement.scrollWidth,h:document.documentElement.scrollHeight})');print('layout',w,h,size);assert size['w']<=w and size['h']<=h
 print('errors',errors);b.close()
