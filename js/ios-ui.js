/* Shared native-phone primitives. Markup arguments to navigation() are trusted app fragments. */
window.IOSUI=(()=>{
 const text=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const paths={search:'<circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/>',back:'<path d="m15 5-7 7 7 7"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>',plus:'<path d="M12 5v14M5 12h14"/>'};
 function icon(name,size=22){return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]||''}</svg>`}
 function navigation(left,right){return `<div class="nv ios-kit-nav"><div>${left}</div><div>${right}</div></div>`}
 function search(label='Search'){return `${icon('search')}<span>${text(label)}</span>`}
 function empty(title,subtitle='',className=''){return `<div class="ios-kit-empty ${text(className)}"><b>${text(title)}</b>${subtitle?`<p>${text(subtitle)}</p>`:''}</div>`}
 function toggle(checked,label,action){return `<button type="button" class="ios-kit-switch" role="switch" aria-checked="${!!checked}" aria-label="${text(label)}" ${action}><i></i></button>`}
 function button(label,attributes=""){return `<button type="button" ${attributes}>${label}</button>`}
 function header(title,left,right="<span></span>",className="ios-kit-header"){return `<header class="${text(className)}">${left}<strong>${title}</strong>${right}</header>`}
 function prepare(host){if(!host)return;host.querySelectorAll('.sbar').forEach(el=>{el.innerHTML=search()});}
 return {icon,navigation,search,empty,toggle,button,header,prepare};
})();
