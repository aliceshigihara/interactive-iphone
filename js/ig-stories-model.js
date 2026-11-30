/* Stories are profile content; responses belong to the viewing device, not projected profiles. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.IGStoriesModel=api})(globalThis,()=>{
 const types=['poll','quiz','question','slider','link','mention','countdown','music','text'];
 const image=v=>typeof v==='string'&&/^data:image\/(?:jpeg|png|webp|gif|avif);base64,[A-Za-z0-9+/=]+$/i.test(v);
 const clamp=(v,min,max,fallback)=>Number.isFinite(Number(v))&&v!==''&&v!=null?Math.max(min,Math.min(max,Number(v))):fallback;
 const str=(v,n=200)=>String(v??'').slice(0,n);
 const uid=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
 const user=p=>String(p?.user||'').trim().replace(/^@/,'').toLowerCase();
 function url(v){try{const u=new URL(v);return ['https:','http:'].includes(u.protocol)&&!u.username&&!u.password?u.href:''}catch{return ''}}
 function sticker(v={}){if(!types.includes(v.type))return null;const options=(Array.isArray(v.options)?v.options:[]).map(s=>str(s,60).trim()).filter(Boolean).slice(0,4);return {id:str(v.id,80)||uid(),type:v.type,title:str(v.title,180),options,correct:Math.floor(clamp(v.correct,0,Math.max(0,options.length-1),0)),emoji:str(v.emoji||'😍',16),value:str(v.value,500),x:clamp(v.x,10,90,50),y:clamp(v.y,15,85,52),width:clamp(v.width,28,90,72),rotation:clamp(v.rotation,-30,30,0),votes:options.map((_,i)=>Math.floor(clamp(v.votes?.[i],0,1e8,0)))} }
 function frame(v={}){return {id:str(v.id,100)||uid(),image:image(v.image)?v.image:'',background:/^#[0-9a-f]{6}$/i.test(v.background)?v.background:'#262335',ts:Number.isFinite(v.ts)?v.ts:0,duration:clamp(v.duration,5,60,15),expires:!!v.expires,stickers:(Array.isArray(v.stickers)?v.stickers:[]).slice(0,12).map(sticker).filter(Boolean)}}
 function frames(p){if(Array.isArray(p?.storyFrames))return p.storyFrames.filter(Boolean).map(frame);return image(p?.story)?[frame({id:'legacy-'+String(p.id),image:p.story,duration:5})]:[]}
 function visible(p,now){return frames(p).filter(f=>!f.ts||!Number.isFinite(now)||(f.ts<=now&&(!f.expires||now<f.ts+86400000)))}
 function setFrames(p,items){p.storyFrames=items.slice(0,40).map(frame);p.story=p.storyFrames.find(f=>f.image)?.image||'';return p.storyFrames}
 function responseKey(owner,frameId,stickerId,viewer){return JSON.stringify([owner,frameId,stickerId,viewer])}
 function respond(list,owner,frameId,s,viewer,value,ts){if(!owner||!viewer||owner===viewer||!s||!['poll','quiz','slider','question','like','reply','view'].includes(s.type))return false;let val=value;if(['poll','quiz'].includes(s.type)){val=Number(value);if(!Number.isInteger(val)||val<0||val>=s.options.length)return false}else if(s.type==='slider'){val=clamp(value,0,100,0)}else if(['question','reply'].includes(s.type)){val=str(value,500).trim();if(!val)return false}else val=!!value;const key=responseKey(owner,frameId,s.id,viewer);if(list.some(r=>r.key===key))return false;list.push({key,owner,frame:frameId,sticker:s.id,type:s.type,viewer,value:val,ts:Number(ts)||0});return true}
 function results(s,rows){const votes=s.options.map((_,i)=>Math.max(0,s.votes?.[i]||0)+rows.filter(r=>r.sticker===s.id&&r.value===i).length),total=votes.reduce((a,b)=>a+b,0);return votes.map(n=>total?Math.round(n*100/total):0)}
 return {types,image,url,sticker,frame,frames,visible,setFrames,user,uid,respond,results,responseKey};
});
