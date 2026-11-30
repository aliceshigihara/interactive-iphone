'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const E=require('../js/temporal-engine.js'),Storage=require('../js/story-storage.js');
const path=require('node:path');const read=f=>fs.readFileSync(path.join(__dirname,'../js',f),'utf8');
const media='data:image/png;base64,'+'A'.repeat(8192);
test('large append and prepend patches keep order, IDs and payloads',()=>{
 const a=Array.from({length:2000},(_,i)=>({id:i,t:'original'}));const b=[...Array.from({length:500},(_,i)=>({id:'pre'+i})),...a,...Array.from({length:3000},(_,i)=>({id:'post'+i}))];const patch=E.diff(a,b);assert.deepEqual(E.apply(E.clone(a),patch),b);
});
test('worker codec produces the same stored envelope and publication bytes',()=>{
 let response,transfer;const self={postMessage(v,t){response=v;transfer=t}};const context=vm.createContext({self,TextEncoder,StoryStorage:Storage,importScripts(){}});vm.runInContext(read('storage-worker.js'),context);const story={photo:media,owner:{photo:media},messages:[{t:'hello'}]};self.onmessage({data:{id:1,op:'encode',value:story}});assert.equal(response.id,1);assert.deepEqual(response.value,Storage.encode(story));const payload={app:'iphone-story',name:'Example',data:story};self.onmessage({data:{id:2,op:'publication',value:payload}});assert.equal(transfer[0],response.value.buffer);assert.deepEqual(JSON.parse(new TextDecoder().decode(response.value)),{...payload,data:Storage.encode(story)});
});
test('unavailable worker falls back without changing the storage format',async()=>{
 const window={};const context=vm.createContext({window,StoryStorage:Storage,TextEncoder});vm.runInContext(read('storage-async.js'),context);const story={photo:media,owner:{photo:media}};assert.deepEqual(await window.StorageAsync.encode(story),Storage.encode(story));assert.equal(window.StorageAsync.stats().fallbacks,1);
});
test('worker response, async failure and fallback maintain exact story content',async()=>{
 let fail=false;class Worker{postMessage(m){queueMicrotask(()=>{if(fail)this.onerror();else this.onmessage({data:{id:m.id,value:Storage.encode(m.value)}})})}terminate(){}}
 const window={},context=vm.createContext({window,Worker,document:{baseURI:'https://example.test/editor.html'},URL,TextEncoder,StoryStorage:Storage,setTimeout,clearTimeout});vm.runInContext(read('storage-async.js'),context);const s={photo:media,owner:{photo:media}};assert.deepEqual(await window.StorageAsync.encode(s),Storage.encode(s));fail=true;assert.deepEqual(await window.StorageAsync.encode(s),Storage.encode(s));assert.equal(window.StorageAsync.stats().completed,1);assert.equal(window.StorageAsync.stats().fallbacks,1);assert.equal(window.StorageAsync.stats().pending,0);
});
