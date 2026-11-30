/* Bounded instrumentation and optional author-only conversation paging. */
const PerformanceStudio=(()=>{
 const tr=(pt,en)=>SiteLanguage.text(pt,en),windows=new WeakMap(),samples=[];let started=0,skipped=0,rendered=0;
 function begin(){started=performance.now()}
 function end(){if(started){samples.push(performance.now()-started);if(samples.length>60)samples.shift();started=0}}
 function stats(){const sorted=[...samples].sort((a,b)=>a-b);return {count:sorted.length,median:sorted.length?sorted[Math.floor((sorted.length-1)/2)]:0,p95:sorted.length?sorted[Math.ceil(sorted.length*.95)-1]:0,skipped,rendered}}
 function map(c,fn){const ms=c.msgs||[],limit=readerMode?ms.length:windows.get(c)||160,start=Math.max(0,ms.length-limit);return (start?`<button type="button" class="chat-load-older" data-chat-older>${tr('Carregar mensagens anteriores','Load earlier messages')} · ${start}</button>`:'')+ms.slice(start).map((m,i)=>fn(m,start+i)).join('')}
 function showAll(c){if(c)windows.set(c,Infinity)}
 document.getElementById('app').addEventListener('click',e=>{if(!e.target.closest('[data-chat-older]'))return;const c=InteractiveMedia.thread();if(!c)return;e.preventDefault();e.stopPropagation();const sc=document.querySelector('#ig-chat-scroll,#third-messages,#bd'),height=sc?.scrollHeight||0,top=sc?.scrollTop||0;windows.set(c,(windows.get(c)||160)+160);R();const next=document.querySelector('#ig-chat-scroll,#third-messages,#bd');if(next)next.scrollTop=Math.max(0,top+next.scrollHeight-height)},true);
 return {begin,end,stats,map,showAll,skip:()=>skipped++,write:()=>rendered++};
})();
