/* Fictional dating records, independent of UI and persistence. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.TinderModel=api})(globalThis,()=>{
'use strict';
const same=(a,b)=>a!=null&&b!=null&&String(a)===String(b);
function init(s){for(const k of ['tdProfiles','tdMatches','tdSwipes'])if(!Array.isArray(s[k]))s[k]=[];if(!Object.hasOwn(s,'tdOwner'))s.tdOwner=null;if(!s.tdSettings||typeof s.tdSettings!=='object')s.tdSettings={theme:'light',plan:'free',city:'',distance:50};return s}
const profile=(s,id)=>(s.tdProfiles||[]).find(p=>same(p.id,id));
const match=(s,id)=>(s.tdMatches||[]).find(m=>same(m.profile,id));
const owner=(s)=>profile(s,s.tdOwner);
const candidates=s=>(s.tdProfiles||[]).filter(p=>!same(p.id,s.tdOwner)&&!match(s,p.id)&&!(s.tdSwipes||[]).some(x=>same(x.profile,p.id)));
function makeMatch(s,id,ts){init(s);if(!profile(s,id)||same(s.tdOwner,id)||match(s,id))return false;s.tdMatches.push({id:'match-'+id+'-'+ts,profile:id,ts,msgs:[]});return true}
function swipe(s,id,action,ts){init(s);if(!['pass','like','super'].includes(action)||!candidates(s).some(p=>same(p.id,id)))return false;s.tdSwipes.push({id:'swipe-'+id+'-'+ts,profile:id,action,ts});if(action!=='pass'&&profile(s,id).likesYou){makeMatch(s,id,ts);return 'match'}return 'swipe'}
function rewind(s){init(s);const last=s.tdSwipes.at(-1);if(!last||match(s,last.profile))return false;s.tdSwipes.pop();return true}
function message(s,id,msg){const m=match(s,id);if(!m||!String(msg.text||'').trim()||!['me','them'].includes(msg.sender))return false;m.msgs ||= [];m.msgs.push({...msg,text:String(msg.text).trim()});return true}
function unmatch(s,id){init(s);const m=match(s,id);if(!m)return false;s.tdMatches=s.tdMatches.filter(x=>x!==m);if(!s.tdSwipes.some(x=>same(x.profile,id)))s.tdSwipes.push({id:'unmatch-'+m.id,profile:id,action:'pass',ts:m.ts});return true}
return {same,init,profile,match,owner,candidates,makeMatch,swipe,rewind,message,unmatch};
});
