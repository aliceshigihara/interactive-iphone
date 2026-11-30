const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const source = fs.readFileSync(require('node:path').join(__dirname,'../js/site-theme.js'),'utf8');
const key = 'fablyphone:site-theme';
function page(store=new Map(), search='', denied=false) {
  const root = new EventTarget(); root.dataset={}; root.classList={contains:()=>false};
  const window = new EventTarget();
  const localStorage = {getItem:k=>{if(denied)throw Error('blocked');return store.get(k)??null},setItem:(k,v)=>{if(denied)throw Error('blocked');store.set(k,v)},removeItem:k=>store.delete(k)};
  vm.runInNewContext(source,{window,document:{documentElement:root},location:{search},URLSearchParams,Event,localStorage});
  const storage = (k=key) => window.dispatchEvent(Object.assign(new Event('storage'),{key:k,storageArea:localStorage}));
  return {window,root,storage,theme:()=>root.dataset.theme,api:window.SiteTheme};
}
test('shared preference persists between independent pages and updates live',()=>{
  const store=new Map(), landing=page(store), editor=page(store);
  assert.equal(landing.theme(),'light');landing.api.set('dark');editor.storage();assert.equal(editor.theme(),'dark');assert.equal(page(store).theme(),'dark');
  editor.api.set('light');landing.storage();assert.equal(landing.theme(),'light');
});
test('legacy migration is deterministic and only valid values are migrated',()=>{
  const store=new Map([['fablyphone:landing-theme','dark'],['fablyphone:editor-theme','light']]);
  assert.equal(page(store).theme(),'dark');assert.equal(store.get(key),'dark');assert.equal(store.has('fablyphone:landing-theme'),false);
  assert.equal(page(new Map([['fablyphone:editor-theme','dark']])).theme(),'dark');
  assert.equal(page(new Map([[key,'bad'],['fablyphone:landing-theme','invalid']])).theme(),'light');
});
test('storage events read the latest value, ignore unrelated keys and support clear',()=>{
  const store=new Map(), p=page(store);store.set(key,'dark');p.storage('unrelated');assert.equal(p.theme(),'light');p.storage();assert.equal(p.theme(),'dark');store.clear();p.storage(null);assert.equal(p.theme(),'light');
});
test('pages restored from bfcache refresh without polling',()=>{
  const store=new Map(), p=page(store);store.set(key,'dark');p.window.dispatchEvent(Object.assign(new Event('pageshow'),{persisted:true}));assert.equal(p.theme(),'dark');
});
test('reader is isolated and blocked storage permits local toggling',()=>{
  const store=new Map([[key,'dark']]);const reader=page(store,'?reader=1');assert.equal(reader.api,undefined);assert.equal(reader.theme(),undefined);
  const p=page(store,'',true);assert.equal(p.theme(),'light');p.api.set('dark');assert.equal(p.theme(),'dark');
});
test('bound toggle reflects shared changes and ignores invalid values',()=>{
  const p=page();const button=new EventTarget();button.setAttribute=(k,v)=>button[k]=v;p.api.bind(button);assert.equal(button['aria-pressed'],'false');button.dispatchEvent(new Event('click'));assert.equal(button['aria-pressed'],'true');p.api.set('invalid');assert.equal(p.theme(),'dark');p.api.set('light');assert.equal(button['aria-pressed'],'false');
});
