/* Bounded, UI-only route stacks. No project data is serialized. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.IOSNavigationModel=api})(globalThis,()=>{
 const MAX=24;
 function create(limit=MAX){const stacks=new Map();limit=Math.max(2,Math.min(MAX,Number(limit)||MAX));
  function list(app){if(!stacks.has(app))stacks.set(app,[]);return stacks.get(app)}
  function current(app){return stacks.get(app)?.at(-1)||null}
  function record(app,entry){if(!app||!entry)return;const a=list(app),i=a.findLastIndex(x=>x.key===entry.key);if(i>=0){a.splice(i+1);const old=a[i];a[i]={...entry,scroll:old.scroll??0}}else{a.push({...entry,scroll:0});if(a.length>limit)a.shift()}return current(app)}
  function scroll(app,value){const e=current(app);if(e)e.scroll=Math.max(0,Number(value)||0)}
  function back(app){const a=list(app);if(a.length<2)return null;a.pop();return a.at(-1)}
  return {record,current,scroll,back,canBack:app=>(stacks.get(app)?.length||0)>1,clear:app=>app?stacks.delete(app):stacks.clear(),depth:app=>stacks.get(app)?.length||0};
 }return {create,MAX};
});
