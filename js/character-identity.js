/* Shared character IDs, explicit per-profile field inheritance, no external services. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.CharacterIdentity=api})(globalThis,()=>{
 'use strict';
 const types={profiles:'Instagram',xProfiles:'Twitter / X',liProfiles:'LinkedIn',tdProfiles:'Tinder',owner:'Apple ID'};
 const same=(a,b)=>a!=null&&b!=null&&String(a)===String(b);
 const person=(s,id)=>(s.chars||[]).find(c=>same(c.id,id));
 const profiles=(s,k)=>k==='owner'?(s.owner?[s.owner]:[]):Array.isArray(s[k])?s[k].filter(p=>!p._igRemote):[];
 const record=(s,k,id)=>Object.hasOwn(types,k)?profiles(s,k).find(p=>k==='owner'||same(p.id,id)):undefined;
 function sync(s){for(const k of Object.keys(types))for(const p of profiles(s,k)){const c=person(s,p.identity?.characterId);if(!c)continue;for(const f of ['name','photo'])if(p.identity[f])p[f]=c[f]||''}return s}
 function link(s,k,id,cid,fields){const p=record(s,k,id),c=person(s,cid);if(!p||!c)return false;p.identity={characterId:c.id,name:!!fields.name,photo:!!fields.photo};sync(s);return true}
 function unlink(s,k,id){const p=record(s,k,id);if(!p)return false;sync(s);delete p.identity;return true}
 // Editing a synchronized field directly makes that field independent; other fields stay linked.
 function profileEdited(p,values){if(!p?.identity)return;for(const f of ['name','photo'])if(p.identity[f]&&Object.hasOwn(values,f)&&values[f]!==p[f]&&(f!=='photo'||values[f]))p.identity[f]=false}
 function canCreate(s,k,cid,id,username){if(!person(s,cid)||!['profiles','xProfiles','liProfiles','tdProfiles'].includes(k))return false;const list=s[k]??[];if(!Array.isArray(list)||list.some(p=>same(p.id,id)))return false;const u=String(username||'').trim().replace(/^@/,'');return ['liProfiles','tdProfiles'].includes(k)||(/^[\p{L}\p{N}_.]+$/u.test(u)&&!list.some(p=>String(p.user).toLowerCase()===u.toLowerCase()))}
 function create(s,k,cid,id,username){if(!canCreate(s,k,cid,id,username))return false;const c=person(s,cid),list=s[k]??(s[k]=[]),u=String(username||'').trim().replace(/^@/,'');
  const p={id,name:c.name||'',photo:c.photo||'',identity:{characterId:c.id,name:true,photo:true}};
  if(k==='profiles')Object.assign(p,{user:u,bio:'',link:'',fol:'0',fng:'0',story:''});if(k==='xProfiles')Object.assign(p,{user:u,bio:'',followers:'0',following:'0',followed:false});if(k==='liProfiles')Object.assign(p,{headline:'',company:'',connections:'0',followers:'0',connection:'none'});
  if(k==='tdProfiles')Object.assign(p,{age:25,bio:'',photos:[],interests:'',likesYou:false});list.push(p);if(k==='liProfiles'&&!s.liOwner)s.liOwner=id;if(k==='xProfiles'&&!s.xOwner)s.xOwner=id;return true;
 }
 function linked(s,cid){return Object.keys(types).flatMap(k=>profiles(s,k).filter(p=>same(p.identity?.characterId,cid)).map(p=>({kind:k,profile:p})))}
 return {types,same,person,profiles,record,sync,link,unlink,profileEdited,canCreate,create,linked};
});
