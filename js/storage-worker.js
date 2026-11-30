/* Runs only in a worker. No network, storage or application state access. */
importScripts('story-storage.js?v=1');
self.onmessage=({data:m})=>{
 try {
  if(m.op==='encode') self.postMessage({id:m.id,value:StoryStorage.encode(m.value)});
  else if(m.op==='publication'){
   const value=new TextEncoder().encode(JSON.stringify({...m.value,data:StoryStorage.encode(m.value.data)}));
   self.postMessage({id:m.id,value},[value.buffer]);
  } else throw Error('Unknown storage operation');
 } catch(e){self.postMessage({id:m.id,error:String(e.message||e)})}
};
