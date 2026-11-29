/* Social projections are derived from the device's dated source, never persisted as copies. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.SharedInstagramModel=api})(globalThis,()=>{
 'use strict';
 const same=(a,b)=>a!=null&&b!=null&&String(a)===String(b), user=p=>String(p?.user||'').trim().replace(/^@/,'').toLowerCase();
 const clone=v=>JSON.parse(JSON.stringify(v));
 const own=s=>(s.profiles||[]).find(p=>!p._igRemote&&same(p.id,s.igAccount));
 const profileFields=['user','name','bio','link','fol','fng','photo','private','song','artist','threads','story','highlights'];
 const publicProfile=(p,access=false)=>Object.fromEntries(profileFields.filter(k=>Object.hasOwn(p,k)&&p[k]!==undefined&&(!p.private||access||!['story','highlights'].includes(k))).map(k=>[k,clone(p[k])]));
 function at(data,date,E){return E.valid(data.temporal)&&date?E.project(E.content(data),data.temporal.changes,date):clone(E.content(data))}
 function accounts(entries,date,E,active,current){return entries.map(e=>{const s=e.id===active?current:at(e.data,date,E);return {id:e.id,name:e.name,s,p:own(s)}}).filter(x=>x.p&&user(x.p));}
 function remoteId(peer,profiles){let n=2166136261;for(const c of String(peer))n=Math.imul(n^c.charCodeAt(0),16777619);let id=-1-(n>>>0);while(profiles.some(p=>same(p.id,id)))id--;return id}
 function alias(s,peer,p,{persist=false}={}){const list=s.profiles||(s.profiles=[]);let a=list.find(x=>x.igPeer===peer)||list.find(x=>!same(x.id,s.igAccount)&&!x.igPeer&&user(x)===user(p));if(a){if(persist)a.igPeer=peer;return a}a={id:remoteId(peer,list),igPeer:peer,user:p.user,name:p.name,photo:p.photo||'',bio:''};list.push(a);return a}
 function postKey(peer,p){return peer+':'+String(p._tlid||p.id||'');}
 function localContent(s){const result={...s};if(Array.isArray(s.profiles))result.profiles=s.profiles.flatMap(p=>p._igRemote?(p._igOriginal?[p._igOriginal]:[]):[p]);if(Array.isArray(s.posts))result.posts=s.posts.filter(p=>!p._igRemote).map(p=>Array.isArray(p.comments)&&p.comments.some(c=>c._igRemoteComment)?{...p,comments:p.comments.filter(c=>!c._igRemoteComment)}:p);return result}
 function prepare(s,E){const local=localContent(s);if(own(local))E.identify(local.posts||[]);return local}
 function connect(s,id,others){const p=(s.profiles||[]).find(x=>!x._igRemote&&same(x.id,id));if(!p||!user(p)||p.igPeer||others.some(a=>user(a.p)===user(p)))return false;if(s.igAccount!=null&&!same(s.igAccount,p.id))return false;s.igAccount=p.id;s.meId=p.id;return true}
 function status(s,peer){return (s.igNetworkFollows||[]).includes(peer)?'following':(s.igNetworkRequests||[]).includes(peer)?'requested':'none'}
 function setStatus(s,peer,value){if(!own(s)||!peer||!['none','requested','following'].includes(value))return false;for(const [key,match] of [['igNetworkFollows','following'],['igNetworkRequests','requested']]){const list=(s[key]||[]).filter(x=>x!==peer);if(value===match)list.push(peer);s[key]=list}return true}
 function toggleFollow(s,peer,privateProfile){return setStatus(s,peer,status(s,peer)==='none'?(privateProfile?'requested':'following'):'none')}
 function resolveRequest(s,peer,accept){if(status(s,peer)!=='requested')return false;return setStatus(s,peer,accept?'following':'none')}
 function incoming(all,active){return all.filter(a=>a.id!==active&&status(a.s,active)==='requested')}
 function canView(p,accountId){return !!p&&(!p.private||same(p.id,accountId)||!!p.f)}
 function project(s,all,active){const account=own(s);if(!account)return s;const profiles=s.profiles||(s.profiles=[]),posts=s.posts||(s.posts=[]),ids=new Map([[active,account.id]]),byUser=new Map(profiles.map(p=>[user(p),p.id]));
  for(const a of all){if(a.id===active)continue;const existing=profiles.find(p=>p.igPeer===a.id)||profiles.find(p=>!same(p.id,account.id)&&!p.igPeer&&user(p)===user(a.p));const id=existing?.id??remoteId(a.id,profiles);if(existing&&!existing.igPeer&&existing.f&&!a.p.private){s.igNetworkFollows=[...new Set([...(s.igNetworkFollows||[]),a.id])]}const following=status(s,a.id)==='following';const copy={...publicProfile(a.p,following),id,igPeer:a.id,_igRemote:true,f:following,requested:status(s,a.id)==='requested',_igPostCount:(a.s.posts||[]).filter(p=>!p._igRemote&&same(p.pid,a.p.id)).length};if(existing){existing.igPeer=a.id;copy._igOriginal=existing;profiles[profiles.indexOf(existing)]=copy}else profiles.push(copy);ids.set(a.id,id);byUser.set(user(a.p),id)}
  const mapPerson=(source,id)=>{if(same(id,source.p.id))return ids.get(source.id);const p=(source.s.profiles||[]).find(x=>same(x.id,id));return byUser.get(user(p))??0};
  for(const a of all){if(a.id===active||(a.p.private&&status(s,a.id)!=='following'))continue;for(const p of a.s.posts||[]){if(p._igRemote||!same(p.pid,a.p.id)||(!p._tlid&&!p.id))continue;const key=postKey(a.id,p),copy=clone(p);delete copy.identity;copy._igRemote=true;copy._igKey=key;copy.pid=ids.get(a.id);copy.igTagged=mapPerson(a,p.igTagged);copy.igRepost=mapPerson(a,p.igRepost);copy.comments=(p.comments||[]).map(c=>({...clone(c),pid:mapPerson(a,c.pid)}));const r=(s.igNetworkReactions||[]).find(x=>x.key===key);copy.liked=!!r?.liked;copy.saved=!!r?.saved;copy.ci=0;posts.push(copy)}}
  for(const p of posts){const key=p._igKey||(!p._igRemote&&same(p.pid,account.id)&&(p._tlid||p.id)?postKey(active,p):null);if(!key)continue;const related=all.filter(a=>a.id!==key.split(':')[0]); // device ids do not contain colons
   const extra=related.reduce((n,a)=>n+((a.s.igNetworkReactions||[]).some(r=>r.key===key&&r.liked)?1:0),0);
   Object.defineProperty(p,'_igExtraLikes',{value:extra,writable:true,configurable:true,enumerable:false});
   p.comments ||= [];const seen=new Set(p.comments.map(c=>String(c.id)));for(const a of all){for(const c of a.s.igNetworkComments||[]){if(c.key!==key||seen.has(String(c.id)))continue;seen.add(String(c.id));p.comments.push({id:c.id,pid:ids.get(a.id)||0,text:c.text,...(c.par?{par:c.par}:{}),_igRemoteComment:true,_igCommentDevice:a.id})}}
  }
  return s;
 }
 function reaction(s,p,field){if(!p?._igKey||!own(s)||!['liked','saved'].includes(field))return false;const list=s.igNetworkReactions||(s.igNetworkReactions=[]);let r=list.find(x=>x.key===p._igKey);if(!r){r={key:p._igKey};list.push(r)}r[field]=!r[field];p[field]=r[field];if(field==='liked')p._igExtraLikes=Math.max(0,(p._igExtraLikes||0)+(r[field]?1:-1));return true}
 function comment(s,p,c,active){if(!p?._igKey||!own(s))return false;const entry={key:p._igKey,id:c.id,text:c.text,...(c.par?{par:c.par}:{})};(s.igNetworkComments||(s.igNetworkComments=[])).push(entry);p.comments.push({...c,pid:own(s).id,_igRemoteComment:true,_igCommentDevice:active});return true}
 function mirror(s,source,m){const account=own(s);if(!account||!source.p||!m.igEvent||m.viewOnce||m.links?.length)return false;const p=alias(s,source.id,source.p,{persist:true});const list=s.igDms||(s.igDms=[]);let t=list.find(x=>same(x.id,p.id));if(!t){t={id:p.id,msgs:[]};list.push(t)}if(t.msgs.some(x=>x.igEvent===m.igEvent))return false;const copy={...clone(m),mine:!m.mine,_tlid:m.igEvent};delete copy.links;t.msgs.push(copy);t.msgs.sort((a,b)=>(a.ts||0)-(b.ts||0));if(!copy.mine)t.unread=true;return true}
 return {same,user,own,publicProfile,at,accounts,remoteId,alias,postKey,localContent,prepare,connect,project,reaction,comment,mirror,status,setStatus,toggleFollow,resolveRequest,incoming,canView};
});
