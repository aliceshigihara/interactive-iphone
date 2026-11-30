/* A single bounded navigation store per active story projection. No hidden app DOM. */
window.IOSNavigation=(()=>{
 const stack=IOSNavigationModel.create();let owner=null,rendered=null,restore=null,tracking=false;
 function context(){if(owner!==S){owner=S;stack.clear();rendered=null;restore=null}}
 const scrollNode=()=>$('#app .bd,#app .cal-body,#app .wxb,#app .li-body,#app .td-body,#app .as-body,#app .phone-body,#app .wallet-body');
 function before(){context();if(rendered){const node=scrollNode();if(node)stack.scroll(rendered,node.scrollTop)}}
 function after(){context();if(!cur||locked){rendered=null;return}const r=iosRoute(cur);if(!r){rendered=null;return}const previous=stack.current(cur);const entry=stack.record(cur,r);if(restore||previous&&previous.key!==entry.key&&entry.scroll){const n=scrollNode();if(n)n.scrollTop=entry.scroll}restore=null;rendered=cur;}
 function launch(app,resume){context();if(rendered&&rendered===cur){const route=iosRoute(cur);if(route&&route.key===stack.current(cur)?.key)stack.record(cur,route)}before();const entry=resume?stack.current(app):null;if(app&&!resume)stack.clear(app);rendered=null;return entry}
 function resume(entry){if(entry&&iosRestoreRoute(cur,entry.state)){restore=entry;return true}return false}
 function canBack(){context();return !!cur&&!locked&&stack.canBack(cur)}
 function back(){if(tracking||!canBack())return false;before();const app=cur;let entry=stack.back(app);while(entry&&!iosRestoreRoute(app,entry.state)){entry=stack.back(app)}if(!entry)return false;tracking=true;rendered=null;restore=entry;try{R()}finally{tracking=false}return true}
 function reset(){stack.clear();rendered=null;restore=null;owner=null}
 function depth(app=cur){context();return stack.depth(app)}
 return {before,after,launch,resume,back,canBack,reset,depth};
})();
