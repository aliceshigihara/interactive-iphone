/* Sparse, JSON-compatible day revisions. No DOM or application dependencies. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.TemporalEngine=api})(globalThis,()=>{
 'use strict';
 const DAY=86400000, reserved=new Set(['planner','temporal','_upd','characterGraph','storyFlow']), unsafe=new Set(['__proto__','prototype','constructor']);
 const own=(o,k)=>Object.hasOwn(o,k), obj=v=>v!==null&&typeof v==='object'&&!Array.isArray(v), clone=v=>v===undefined?undefined:JSON.parse(JSON.stringify(v));
 const dateValue=v=>{if(typeof v!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(v))return NaN;const t=Date.parse(v+'T00:00:00Z');return Number.isFinite(t)&&day(t)===v?t:NaN};
 const day=t=>new Date(t).toISOString().slice(0,10), add=(v,n)=>day(dateValue(v)+n*DAY);
 const range=(start,end)=>{const a=dateValue(start),b=dateValue(end);return Number.isFinite(a)&&b>=a?{start,end,count:(b-a)/DAY+1}:null};
 const clamp=(d,r)=>!Number.isFinite(dateValue(d))||d<r.start?r.start:d>r.end?r.end:d;
 const localDay=t=>{if(typeof t!=='number'||!Number.isFinite(t)||t<1e11||t>8.64e15)return '';const d=new Date(t),p=n=>String(n).padStart(2,'0');return `${String(d.getFullYear()).padStart(4,'0')}-${p(d.getMonth()+1)}-${p(d.getDate())}`};
 let serial=0;const uid=()=>globalThis.crypto?.randomUUID?.()||`tl-${Date.now().toString(36)}-${(++serial).toString(36)}-${Math.random().toString(36).slice(2)}`;
 function identify(v){if(Array.isArray(v)){const seen=new Set();for(const x of v){if(obj(x)){let k=x._tlid?'tl:'+x._tlid:x.id!=null?'id:'+String(x.id):'';if(!k||seen.has(k)){x._tlid=uid();k='tl:'+x._tlid}if(seen.has(k))x._tlid=uid();seen.add(k)}identify(x)}}else if(obj(v)){for(const k of Object.keys(v))if(!unsafe.has(k))identify(v[k])}return v}
 function token(v){const s=JSON.stringify(v)??'undefined';if(s.length<100)return s;let a=2166136261,b=5381;for(let i=0;i<s.length;i++){a=Math.imul(a^s.charCodeAt(i),16777619);b=Math.imul(b,33)^s.charCodeAt(i)}return 'hash:'+s.length+':'+(a>>>0).toString(36)+':'+(b>>>0).toString(36)}
 function keys(a){const seen=new Map();return a.map(x=>{const k=obj(x)?(x._tlid?'t:'+x._tlid:x.id!=null?'i:'+String(x.id):'v:'+token(x)):'v:'+token(x);const n=seen.get(k)||0;seen.set(k,n+1);return k+'#'+n})}
 function content(s){const out={};for(const k of Object.keys(s))if(!reserved.has(k)&&!unsafe.has(k))out[k]=s[k];return out}
 // Patch nodes: set, object field edits, keyed array edits. Array additions use neighbours
 // rather than offsets so an earlier-day insertion does not overwrite a later-day item.
 function diff(a,b){if(Object.is(a,b))return null;
  if(Array.isArray(a)&&Array.isArray(b)){
   if(a.length===b.length&&a.every((v,i)=>Object.is(v,b[i])))return null;
   const ak=keys(a),bk=keys(b),am=new Map(ak.map((k,i)=>[k,a[i]])),bm=new Map(bk.map((k,i)=>[k,b[i]]));
   const del=ak.filter(k=>!bm.has(k)), edits=[], inserts=[];
   for(let i=0;i<bk.length;i++){const k=bk[i];if(am.has(k)){const p=diff(am.get(k),b[i]);if(p)edits.push([k,p])}else inserts.push([k,clone(b[i]),bk[i-1]??null,bk[i+1]??null,i])}
   const before=ak.filter(k=>bm.has(k)),after=bk.filter(k=>am.has(k));const order=before.some((k,i)=>k!==after[i])?bk:null;
   return del.length||edits.length||inserts.length||order?['a',del,edits,inserts,order]:null;
  }
  if(obj(a)&&obj(b)){const changes=[];for(const k of new Set([...Object.keys(a),...Object.keys(b)])){if(unsafe.has(k))continue;const p=!own(b,k)?['d']:!own(a,k)?['s',clone(b[k])]:diff(a[k],b[k]);if(p)changes.push([k,p])}return changes.length?['o',changes]:null}
  return ['s',clone(b)];
 }
 function apply(a,p){if(!Array.isArray(p))return a;switch(p[0]){case 's':return clone(p[1]);case 'o':{if(!obj(a))return a;for(const entry of p[1]||[]){if(!Array.isArray(entry))continue;const [k,v]=entry;if(typeof k!=='string'||unsafe.has(k)||!Array.isArray(v))continue;if(v[0]==='d')delete a[k];else if(own(a,k)||v[0]==='s')a[k]=apply(a[k],v)}return a}
 case 'a':{if(!Array.isArray(a))return a;const map=new Map(keys(a).map((k,i)=>[k,a[i]]));for(const k of p[1]||[])map.delete(k);for(const [k,v] of p[2]||[])if(map.has(k))map.set(k,apply(map.get(k),v));let order=[...map.keys()];for(const [k,v,prev,next,i] of p[3]||[]){if(map.has(k))continue;map.set(k,clone(v));if(next===null){order.push(k);continue}const after=map.has(next)&&next!==k?order.indexOf(next):-1;if(after<0&&prev!==null&&order.at(-1)===prev){order.push(k);continue}const before=after<0&&map.has(prev)&&prev!==k?order.indexOf(prev):-1;order.splice(after>=0?after:before>=0?before+1:Math.min(order.length,Math.max(0,i)),0,k)}if(Array.isArray(p[4])){const target=p[4].filter(k=>map.has(k)),set=new Set(target);let i=0;order=order.map(k=>set.has(k)?target[i++]:k)}return order.map(k=>map.get(k))}default:return a}}
 function project(base,changes,until,exclusive=false){let s=clone(base);for(const d of Object.keys(changes||{}).filter(k=>Number.isFinite(dateValue(k))).sort()){if(d>until||(exclusive&&d===until))break;s=apply(s,changes[d])}return s}
 function assignDate(s,d){const t=new Date(dateValue(d));s.date=t.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric',timeZone:'UTC'});s.dateYear=t.getUTCFullYear();return s}
 // Only records with known, real story timestamps are redistributed on migration.
 const dated=['posts','xPosts','mails','calls','notes'];const chats=['chats','waChats','kaChats','igDms'];
 function recordDay(v,k){if(k==='xPosts'){const d=String(v?.date||'').slice(0,10);return Number.isFinite(dateValue(d))?d:''}return localDay(v?.ts)||''}
 function knownDays(s){const ds=new Set();for(const k of dated)for(const v of s[k]||[]){const d=recordDay(v,k);if(d)ds.add(d)}for(const k of chats)for(const c of s[k]||[]){const start=recordDay({ts:c.base});if(start)ds.add(start);for(const m of c.msgs||[]){const d=recordDay(m);if(d)ds.add(d)}}return [...ds].sort()}
 function through(s,d){const v=clone(s);for(const k of dated)if(Array.isArray(v[k]))v[k]=v[k].filter(x=>!recordDay(x,k)||recordDay(x,k)<=d);for(const k of chats)if(Array.isArray(v[k])){v[k]=v[k].filter(c=>(Array.isArray(c.msgs)&&c.msgs.some(m=>!recordDay(m)||recordDay(m)<=d))||(!recordDay({ts:c.base})||recordDay({ts:c.base})<=d));for(const c of v[k])if(Array.isArray(c.msgs)){c.msgs=c.msgs.filter(m=>!recordDay(m)||recordDay(m)<=d);if(c.cursor&&localDay(c.cursor)>d)c.cursor=c.msgs.at(-1)?.ts||c.base||0}}return v}
 function create(s,start,end){if(!range(start,end))throw Error('Invalid timeline range');const all=identify(clone(content(s)));const base=through(all,start),changes={};let prior=base;for(const d of knownDays(all).filter(d=>d>start)){const next=through(all,d),p=diff(prior,next);if(p)changes[d]=p;prior=next}return {base,temporal:{version:1,start,end,selected:start,labels:{},changes}}}
 // Apply an explicit edit without copying every calendar day. Preserve scheduled revisions.
 function revise(base,changes,date,scope,mutate){
  if(!Number.isFinite(dateValue(date))||!['day','future','all'].includes(scope))throw Error('Invalid edit scope');
  const write=(out,d,a,b)=>{const p=diff(a,b);if(p)out[d]=p;else delete out[d]};
  if(scope==='all'){
   const nextBase=clone(base);mutate(nextBase);let original=clone(base),prior=nextBase;const out={};
   for(const d of Object.keys(changes).filter(d=>Number.isFinite(dateValue(d))).sort()){
    original=apply(original,changes[d]);const next=clone(original);mutate(next);write(out,d,prior,next);prior=next;
   }
   return {base:nextBase,changes:out};
  }
  const out={...changes},prior=project(base,changes,date,true),current=project(base,changes,date);mutate(current);write(out,date,prior,current);
  if(scope==='day'){const next=add(date,1),original=project(base,changes,next);write(out,next,current,original)}
  return {base,changes:out};
 }
 // Summaries intentionally contain counts and app IDs, never message or image payloads.
 const identityKey=(v,i)=>v?._tlid?'t:'+v._tlid:v?.id!=null?'i:'+v.id:'p:'+i;
 function counts(a=[],b=[]){a=Array.isArray(a)?a:[];b=Array.isArray(b)?b:[];const am=new Map(a.map((v,i)=>[identityKey(v,i),v])),bm=new Map(b.map((v,i)=>[identityKey(v,i),v]));let added=0,removed=0,edited=0;for(const [k,v] of bm){if(!am.has(k))added++;else if(diff(am.get(k),v))edited++}for(const k of am.keys())if(!bm.has(k))removed++;return {added,removed,edited}}
 function summarize(a,b){const out=[],appsA=new Set(a.appVisibility||[]),appsB=new Set(b.appVisibility||[]);const installed=[...appsB].filter(x=>!appsA.has(x)),hidden=[...appsA].filter(x=>!appsB.has(x));if(installed.length||hidden.length)out.push({key:'apps',installed,hidden});
  const arrays=['chars','profiles','xProfiles','liProfiles','posts','xPosts','liPosts','mails','photos','notifs','notes','calls','events','crossEvents','walletPasses','walletTransactions','scriptedCalls','liMessages','liJobs','liAlerts','findPeople','walletCards','ytVideos','ytChannels','storeCatalog','storeHistory','tdProfiles','tdMatches','tdSwipes'];
  for(const key of arrays){const c=counts(a[key],b[key]);if(c.added||c.removed||c.edited)out.push({key,...c})}
  for(const key of ['chats','waChats','kaChats','igDms']){const av=a[key]||[],bv=b[key]||[],am=new Map(av.map((x,i)=>[identityKey(x,i),x])),bm=new Map(bv.map((x,i)=>[identityKey(x,i),x]));const c={added:0,removed:0,edited:0};for(const k of new Set([...am.keys(),...bm.keys()])){const n=counts(am.get(k)?.msgs,bm.get(k)?.msgs);for(const t of Object.keys(c))c[t]+=n[t]}if(c.added||c.removed||c.edited)out.push({key,...c});const meta=xs=>xs.map(({msgs,cursor,...v})=>v),m=counts(meta(av),meta(bv));if(m.added||m.removed||m.edited)out.push({key:key+':threads',...m})}
  const ignored=new Set([...arrays,...['chats','waChats','kaChats','igDms','appVisibility','date','dateYear','chatApps','_upd','v6'],...Object.keys(b).filter(k=>k.endsWith('VisibilityInit'))]);for(const key of new Set([...Object.keys(a),...Object.keys(b)])){if(!ignored.has(key)&&diff(a[key],b[key]))out.push({key,changed:true})}return out;
 }
 function valid(t){return t?.version===1&&!!range(t.start,t.end)&&obj(t.changes)}
 return {DAY,dateValue,day,add,range,clamp,localDay,clone,identify,content,diff,apply,project,assignDate,create,valid,revise,summarize};
});
