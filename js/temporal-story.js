/* Adapter for the existing editor state, persistence, and reader shell. */
window.TemporalStory=(()=>{
 const E=TemporalEngine;let owner=null,base=null,timeline=null,selected=null,ui=null,wrap=null,signature='',embedded=false;
 const tr=(pt,en)=>SiteLanguage.text(pt,en);
 function mount(){if(ui)return;wrap=document.createElement('div');wrap.className='temporal-wrap';const host=document.createElement('nav');wrap.append(host);document.body.prepend(wrap);embedded=readerMode&&window.parent!==window;ui=TemporalUI.mount(host,{change:jump,history:readerMode?null:()=>window.TemporalTools?.open(),planner:readerMode?null:()=>document.getElementById('planner-launch')?.click(),lang:()=>tr('pt','en')});if(embedded)wrap.hidden=true;else if(readerMode)wrap.hidden=true;}
 function state(){return timeline?{start:timeline.start,end:timeline.end,date:selected,label:typeof timeline.labels?.[selected]==='string'?timeline.labels[selected]:''}:null}
 function notify(){mount();const next=state(),key=JSON.stringify(next);if(key===signature)return;signature=key;ui.update(next);if(readerMode&&!embedded)wrap.hidden=!next;if(embedded)window.parent.postMessage({type:'fably:timeline',state:next},location.origin)}
 function projection(d,exclusive=false){const p=E.assignDate(E.project(base,timeline.changes,d,exclusive),d);window.CharacterIdentity?.sync(p);return p}
 function replace(d,planner,updated){const p=projection(d);S={...p,...(planner?{planner}:{}),...(updated?{_upd:updated}:{})};owner=S;selected=d;}
 function sync(preferred){mount();if(owner!==S){owner=S;base=null;timeline=null;selected=null;const raw=S.temporal;if(E.valid(raw)){base=E.clone(E.content(S));timeline=E.clone(raw);window.TinderModel?.init(base);if(window.AppStoreModel){const migrated=window.AppStoreModel.migrateTemporal(base,timeline,E,normalizeVisibleApps);base=migrated.base;timeline=migrated.timeline;}selected=E.clamp(preferred||(readerMode?timeline.start:timeline.selected),E.range(timeline.start,timeline.end));replace(selected,S.planner,S._upd)}signature='';}notify()}
 function capture(){if(!timeline||readerMode||owner!==S)return;const prior=projection(selected,true);window.CharacterIdentity?.sync(S);const current=E.identify(E.content(S));E.assignDate(current,selected);const p=E.diff(prior,current);if(p)timeline.changes[selected]=p;else delete timeline.changes[selected];timeline.selected=selected;}
 function serialize(){sync();if(!timeline)return S;capture();return {...base,temporal:E.clone(timeline),...(S.planner?{planner:S.planner}:{}),...(S._upd?{_upd:S._upd}:{})}}
 function redraw(wasLocked,app,chat){clearTimeout(appCloseTimer);MessageAudio.stop();LinkedIn.reset();window.AppStore?.reset();window.Tinder?.reset();closeCC();vPhotoClose();homeCloseFolder();cur=app&&visibleApps().includes(app)&&!['map','find'].includes(app)?app:null;cid=cur&&isMessenger(cur)&&activeChatsFor(cur).some(c=>String(c.id)===String(chat))?chat:null;mid=igv=sty=nid=null;nview=1;cinfo=false;who=0;rep=null;ed=false;cedit=false;cmo=null;photoSelected=0;photoTab='library';igSearch='';walletSelected=-1;ytTab='home';ytIndex=-1;ytPlaying=false;xTab='home';xDetail=null;xHistory=[];xProfileQuery=null;bankPage=false;newsPage=null;mapSelectedReset();lastKey='';if(onlineMap||mapStarting)disposeOnlineMap();$('#app').replaceChildren();$('#app').classList.toggle('on',!!cur);$('#hm').classList.toggle('away',!!cur);locked=wasLocked;if(locked){cur=null;cid=null;$('#app').classList.remove('on');$('#hm').classList.remove('away')}$('#lk').classList.toggle('up',!locked);$('#pw').classList.remove('on');$('#md').replaceChildren();$('#md').style.display='none';$('#pm').replaceChildren();$('#pm').style.display='none';R()}
 function mapSelectedReset(){mSelected=-1;mapQuery='';}
 function busy(){return !!document.querySelector('dialog[open]:not(.temporal-picker)')||['#md','#pm'].some(id=>{const el=$(id);return el?.children.length&&getComputedStyle(el).display!=='none'})}
 function jump(d){sync();if(!timeline||!Number.isFinite(E.dateValue(d))||d<timeline.start||d>timeline.end||d===selected)return false;if(!readerMode&&busy()){alert(tr('Feche ou salve o formulário antes de mudar de dia.','Close or save the form before switching days.'));return false}capture();const planner=S.planner,updated=S._upd,wasLocked=locked,app=cur,chat=cid;replace(d,planner,updated);if(!readerMode)save();redraw(wasLocked,app,chat);notify();window.MultiDevices?.onDay();return true}
 function configure(start,end){if(readerMode||!E.range(start,end))return false;sync();const wasLocked=locked,app=cur,chat=cid,planner=S.planner,updated=S._upd;if(!timeline){window.TinderModel?.init(S);window.AppStoreModel?.init(S);if(window.AppStoreModel)normalizeVisibleApps(S);const result=E.create(S,start,end);base=result.base;timeline=result.temporal;selected=start;}else{capture();timeline.start=start;timeline.end=end;selected=E.clamp(selected,E.range(start,end))}replace(selected,planner,updated);save();redraw(wasLocked,app,chat);notify();return true}
 function validateDate(v){if(!timeline||!v)return true;const d=String(v).slice(0,10);return !Number.isFinite(E.dateValue(d))||d<=selected}
 function cursor(ts){if(!timeline)return ts;const d=E.localDay(ts);if(!d||d<selected)return nowTs();if(d>selected){const t=new Date(nowTs());t.setHours(23,59,0,0);return t.getTime()}return ts}
 function label(d){return typeof timeline?.labels?.[d]==='string'?timeline.labels[d]:''}
 function setLabel(d,value){if(readerMode||!timeline||!Number.isFinite(E.dateValue(d)))return;timeline.labels ||= {};const v=String(value||'').trim().slice(0,100);if(v)timeline.labels[d]=v;else delete timeline.labels[d];save();notify()}
 function editScoped(mutate,scope='future'){
  if(readerMode)return false;sync();if(!timeline){mutate(S);window.CharacterIdentity?.sync(S);save();R();return true}
  capture();const apply=s=>{mutate(s);window.CharacterIdentity?.sync(s)};
  const next=E.revise(base,timeline.changes,selected,scope,apply);base=next.base;timeline.changes=next.changes;
  const p=projection(selected);for(const k of Object.keys(S))if(!['planner','_upd'].includes(k)&&!Object.hasOwn(p,k))delete S[k];Object.assign(S,p);save();R();return true;
 }
 function compare(from,to){if(!timeline||from<timeline.start||to>timeline.end||from>timeline.end||to<timeline.start||!Number.isFinite(E.dateValue(from))||!Number.isFinite(E.dateValue(to)))return [];capture();return E.summarize(projection(from),projection(to))}
 function history(d=selected){if(!timeline||!Number.isFinite(E.dateValue(d))||d<timeline.start||d>timeline.end)return [];capture();return E.summarize(projection(d,true),projection(d))}
 function bounds(){return state()}
 function requestDate(){return selected}
 function isActive(){return !!timeline}
 function onMessage(e){if(!embedded||e.source!==window.parent||e.origin!==location.origin)return;if(e.data?.type==='fably:timeline:request'){signature='';notify()}else if(e.data?.type==='fably:timeline:jump')jump(e.data.date)}
 window.addEventListener('message',onMessage);
 return {sync,serialize,configure,jump,requestDate,isActive,validateDate,cursor,label,setLabel,editScoped,compare,history,bounds,redraw};
})();
