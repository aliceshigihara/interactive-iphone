/* Story-owned App Store records. No network or DOM dependencies. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.AppStoreModel=api})(globalThis,()=>{
 'use strict';
 const fields=['storeCatalog','storeHistory','storeDownloads','storeUpdates'];
 function init(s){for(const k of fields)if(!Array.isArray(s[k]))s[k]=[];return s}
 function custom(s,id){return (s.storeCatalog||[]).find(x=>x.id===id)}
 function installed(s,id,live){return live?(s.appVisibility||[]).includes(id):(s.storeDownloads||[]).includes(id)}
 function status(s,id,live){return installed(s,id,live)?((s.storeUpdates||[]).includes(id)?'update':'installed'):(s.storeHistory||[]).some(e=>e.app===id&&e.action==='install')?'redownload':'get'}
 function change(s,{id,live,action,date,time,eventId,name}){init(s);if(!id||(!live&&!custom(s,id))||!['install','remove','update'].includes(action))return false;
  const on=installed(s,id,live);if(action==='install'&&on||action==='remove'&&!on||action==='update'&&(!on||!s.storeUpdates.includes(id)))return false;
  const key=live?'appVisibility':'storeDownloads';if(!Array.isArray(s[key]))s[key]=[];
  if(action==='install')s[key]=[...new Set([...s[key],id])];else if(action==='remove')s[key]=s[key].filter(k=>k!==id);
  if(action==='update')s.storeUpdates=s.storeUpdates.filter(k=>k!==id);
  s.storeHistory.push({id:eventId,app:id,name,action,date,time});return true;
 }
 function search(items,q){const norm=v=>String(v??'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();const terms=norm(q).trim().split(/\s+/).filter(Boolean);return items.filter(x=>terms.every(t=>norm([x.name,x.subtitle,x.category,x.developer].join(' ')).includes(t)))}
 // Migrate old timelines once, including days whose old patches replace the entire app list.
 function migrateTemporal(base,timeline,E,normalize){
  if(base.storeVisibilityInit){init(base);return {base,timeline}}
  let original=E.clone(base);const prepare=s=>{const v=E.clone(s);init(v);normalize(v);return v};const nextBase=prepare(original),changes={};let prior=nextBase;
  for(const d of Object.keys(timeline.changes).filter(d=>Number.isFinite(E.dateValue(d))).sort()){original=E.apply(original,timeline.changes[d]);const next=prepare(original),patch=E.diff(prior,next);if(patch)changes[d]=patch;prior=next}
  return {base:nextBase,timeline:{...timeline,changes}};
 }
 return {init,custom,installed,status,change,search,migrateTemporal};
});
