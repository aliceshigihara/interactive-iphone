/* Delegated gestures: no polling, pointer listeners only, no competing gestures on maps/carousels. */
window.IOSGestures=(()=>{
 const scr=document.getElementById('scr'),app=document.getElementById('app');if(!scr||!app)return {sync(){}};
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');let swipe=null,pressed=null,frame=0,offset=0,cleanup=0;
 const edge=document.createElement('div');edge.className='ios-back-edge';edge.setAttribute('aria-hidden','true');scr.append(edge);
 function blocked(){return locked||ccOpen||window.DeviceExperience?.visible()||document.querySelector('dialog[open]')||['#md','#pm','#photo-lightbox','#sc-call'].some(id=>{const n=$(id);return n&&!n.hidden&&n.children.length&&getComputedStyle(n).display!=='none'})}
 function allowed(){return !blocked()&&cur&&!['map','find','x'].includes(cur)&&!sty&&IOSNavigation.canBack()}
 function sync(){scr.dataset.iosBack=String(!!allowed());if(pressed&&!pressed.isConnected)pressed=null}
 function draw(){if(!frame)frame=requestAnimationFrame(()=>{frame=0;scr.style.setProperty('--ios-edge-offset',`${offset}px`)})}
 function clearPress(){pressed?.classList.remove('ios-pressed');pressed=null}
 function cancel(){if(!swipe)return;swipe=null;cancelAnimationFrame(frame);frame=0;offset=0;scr.style.removeProperty('--ios-edge-offset');scr.classList.remove('ios-edge-active');scr.classList.add('ios-edge-return');clearTimeout(cleanup);cleanup=setTimeout(()=>scr.classList.remove('ios-edge-return'),180)}
 edge.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button!==0||!allowed())return;clearTimeout(cleanup);scr.classList.remove('ios-edge-return');swipe={id:e.pointerId,x:e.clientX,y:e.clientY,horizontal:false};edge.setPointerCapture(e.pointerId)});
 edge.addEventListener('pointermove',e=>{if(!swipe||swipe.id!==e.pointerId)return;const dx=e.clientX-swipe.x,dy=e.clientY-swipe.y;if(!swipe.horizontal&&Math.abs(dy)>14&&Math.abs(dy)>Math.abs(dx)){cancel();return}if(dx>9&&dx>Math.abs(dy)*1.3)swipe.horizontal=true;if(!swipe.horizontal)return;offset=Math.max(0,Math.min(dx,scr.clientWidth*.65));if(!reduced.matches){scr.classList.add('ios-edge-active');draw()}});
 edge.addEventListener('pointerup',e=>{if(!swipe||e.pointerId!==swipe.id)return;const dx=e.clientX-swipe.x,dy=e.clientY-swipe.y;const commit=swipe.horizontal&&dx>=Math.min(85,scr.clientWidth*.22)&&dx>Math.abs(dy)*1.4&&allowed();cancel();if(commit)IOSNavigation.back();sync()});
 edge.addEventListener('pointercancel',cancel);edge.addEventListener('lostpointercapture',cancel);
 scr.addEventListener('pointerdown',e=>{if(e.button!==0||e.target.closest('input,textarea,select,[contenteditable],#globeCanvas,#vectorMap,#control-center,.ios-back-edge'))return;const b=e.target.closest('button,a,.ic,[role=button]');if(!b||b.disabled||b.closest('.td-card,.ig-story,.x-profile-pager'))return;clearPress();pressed=b;b.classList.add('ios-pressed')},{passive:true});
 window.addEventListener('pointerup',clearPress,{passive:true});window.addEventListener('pointercancel',clearPress,{passive:true});window.addEventListener('blur',()=>{clearPress();cancel()});
 document.addEventListener('keydown',e=>{if(e.defaultPrevented||!e.altKey||e.key!=='ArrowLeft'||e.target.closest('input,textarea,select,[contenteditable]')||!allowed())return;e.preventDefault();IOSNavigation.back();sync()});
 return {sync};
})();
