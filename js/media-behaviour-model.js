(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.MediaBehaviourModel=api})(globalThis,()=>{
 const limits={audio:300*1024,video:1024*1024,document:1024*1024,gif:512*1024,sticker:256*1024};
 const mime={audio:/^audio\/(mpeg|mp4|x-m4a|aac|ogg|wav|wave|x-wav|webm|flac)$/i,video:/^video\/(mp4|webm|ogg)$/i,document:/^application\/pdf$/i,gif:/^image\/gif$/i,sticker:/^image\/(png|webp)$/i};
 const text=(v,n=200)=>String(v??'').trim().slice(0,n);
 function safeURL(v){try{const u=new URL(text(v,2048));return ['http:','https:'].includes(u.protocol)&&!u.username&&!u.password?u.href:''}catch{return ''}}
 function source(kind,src){if(!mime[kind]||typeof src!=='string'||src.length>Math.ceil(limits[kind]/3)*4+128)return '';const m=/^data:([^;,]+);base64,([A-Za-z0-9+/]+={0,2})$/i.exec(src);if(!m||!mime[kind].test(m[1])||m[2].length%4)return '';const bytes=m[2].length/4*3-(m[2].match(/=+$/)?.[0].length||0);return bytes<=limits[kind]?src:''}
 function normalize(a){if(!a||typeof a!=='object')return null;const kind=a.kind,title=text(a.title),detail=text(a.detail,500);if(mime[kind]){const src=source(kind,a.src);return src?{kind,title:title||kind,detail,src}:null}if(kind==='link'){const url=safeURL(a.url);return url?{kind,title:title||new URL(url).hostname,detail,url}:null}if(['location','contact'].includes(kind)&&title)return {kind,title,detail};return null}
 function status(m){return ['normal','edited','unsent'].includes(m?.behaviour)?m.behaviour:'normal'}
 function delivery(m,defaultValue='delivered'){return ['sent','delivered','read','failed','pending'].includes(m?.delivery)?m.delivery:defaultValue}
 function mirrorFields(m){const out={};if(m.viewOnce)return out;for(const k of ['image','audio','imPhotos','waVoice','media','behaviour'])if(m[k]!=null)out[k]=JSON.parse(JSON.stringify(m[k]));return out}
 return {limits,mime,safeURL,source,normalize,status,delivery,mirrorFields};
});
