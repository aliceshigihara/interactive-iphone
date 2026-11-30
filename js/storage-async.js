/* Bounded, lazy worker. The existing synchronous codec remains the compatibility fallback. */
window.StorageAsync=(()=>{
 let worker=null,disabled=false,serial=0,completed=0,fallbacks=0;const jobs=new Map();
 const sync=(op,value)=>op==='encode'?StoryStorage.encode(value):new TextEncoder().encode(JSON.stringify({...value,data:StoryStorage.encode(value.data)}));
 function failAll(){disabled=true;worker?.terminate();worker=null;for(const job of jobs.values()){clearTimeout(job.timer);job.reject(Error('Storage worker unavailable'))}jobs.clear()}
 function get(){if(disabled||typeof Worker!=='function')return null;if(worker)return worker;try{worker=new Worker(new URL('js/storage-worker.js?v=1',document.baseURI));worker.onmessage=({data:m})=>{const job=jobs.get(m.id);if(!job)return;jobs.delete(m.id);clearTimeout(job.timer);if(m.error)job.reject(Error(m.error));else{completed++;job.resolve(m.value)}};worker.onerror=failAll;worker.onmessageerror=failAll;return worker}catch{disabled=true;return null}}
 async function run(op,value){const w=jobs.size<2?get():null;if(w){try{return await new Promise((resolve,reject)=>{const id=++serial;const timer=setTimeout(failAll,30000);jobs.set(id,{resolve,reject,timer});try{w.postMessage({id,op,value})}catch(e){clearTimeout(timer);jobs.delete(id);reject(e)}})}catch{}}
  fallbacks++;return sync(op,value);
 }
 return {encode:v=>run('encode',v),publication:v=>run('publication',v),stats:()=>({completed,fallbacks,pending:jobs.size,available:!disabled&&typeof Worker==='function'})};
})();
