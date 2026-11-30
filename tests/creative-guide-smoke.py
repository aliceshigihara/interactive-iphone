"""Exercise Home and Guide over a local HTTP origin using actual assets and storage."""
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
import os
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parent.parent
OUT=Path(os.environ.get('FABLY_PREVIEW_DIR','/tmp'))
class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(QuietHandler,directory=str(ROOT)))
Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}'
try:
 with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox']);page=b.new_page(viewport={'width':1440,'height':900});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(url+'/index.html?lang=pt',timeout=12000);page.wait_for_selector('.empty',timeout=6000);page.evaluate('document.fonts.ready');assert page.locator('.hero-kicker,.world-label,.world-caption,.feature-grid .index,.note,.eyebrow').count()==0
    assert page.locator('.fox img').evaluate('e=>e.complete&&e.naturalWidth>0');page.screenshot(path=str(OUT/'fably-clean-home.png'),full_page=True)
    for i in range(7):
      page.locator('.fox').click();page.wait_for_function('document.querySelector(".fox img").complete && document.querySelector(".fox img").naturalWidth>=300');
    page.locator('.top nav a[href*="como-usar"]').click();page.wait_for_selector('.guide-entry');assert page.locator('.guide-entry').count()==36;assert page.locator('.guide-group').count()==6
    assert page.locator('html').get_attribute('lang')=='pt-BR';page.evaluate('document.fonts.ready');page.screenshot(path=str(OUT/'fably-clean-guide.png'))
    page.locator('#guide-search').fill('perspectivas');assert page.locator('#runtime').is_visible();assert not page.locator('#start').is_visible();page.locator('#guide-search').fill('no-such-topic-123');assert page.locator('#guide-empty').is_visible();page.locator('#guide-search').fill('');assert page.locator('#start').is_visible();page.locator('.guide-nav a[href="#runtime"]').click();assert page.url.endswith('#runtime');page.evaluate('window.scrollTo(0,0)')
    page.locator('.theme').click();assert page.locator('html').get_attribute('data-theme')=='dark';page.reload();assert page.locator('html').get_attribute('data-theme')=='dark';page.evaluate('window.scrollTo(0,0)');page.screenshot(path=str(OUT/'fably-clean-guide-dark.png'))
    page.goto(url+'/como-usar.html?lang=en');assert page.locator('html').get_attribute('lang')=='en';assert page.locator('h1').inner_text()=='The fablyphone guide.'
    for width in [320,390,768,1024,1440]:
      page.set_viewport_size({'width':width,'height':844});page.wait_for_timeout(100);assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),f'Guide overflow {width}'
      if width==390:page.screenshot(path=str(OUT/'fably-clean-guide-mobile.png'))
    assert not errors,errors
    b.close();print('HTTP smoke passed: Home assets, Guide search, 36 entries, anchors, PT/EN, persistent theme and 5 widths.')
finally:server.shutdown();server.server_close()
