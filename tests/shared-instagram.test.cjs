'use strict';
const test=require('node:test'),a=require('node:assert/strict'),I=require('../js/shared-instagram-model.js'),E=require('../js/temporal-engine.js'),D=require('../js/multi-device-model.js');
const start='2026-11-16',day='2026-11-18',later='2026-11-20';
const phone=(id,user,other)=>({profiles:[{id,user,name:user,photo:'',story:'',fol:1,fng:2},...(other?[other]:[])],posts:[],igDms:[],meId:id,chars:[],appVisibility:['ig']});
const connect=(s,id)=>{a.ok(I.connect(s,id,[]));return s};
const timeline=s=>{const x=E.create(s,start,later);return {...x.base,temporal:x.temporal}};
const entries=(s,t)=>[{id:'main',name:'A',data:s},{id:'other',name:'B',data:t}];
const view=(s,t,d,active='main')=>{const all=entries(s,t),current=I.at(all.find(x=>x.id===active).data,d,E);I.project(current,I.accounts(all,d,E,active,current),I.sources(all,d,E,active,current),active);return current};
test('legacy stays local, explicit connection merges existing alias without changing local owner',()=>{const s=phone(1,'a',{id:2,user:'b',name:'Old B',identity:{characterId:77},f:true}),t=connect(phone(3,'b'),3);let p=view(s,t,day);a.equal(p.profiles.length,2);a.equal(p.profiles[1].name,'Old B');connect(s,1);p=view(s,t,day);a.equal(p.profiles.length,2);a.equal(p.profiles[1].id,2);a.equal(p.profiles[1].name,'b');a.equal(p.profiles[1].identity,undefined);a.equal(p.meId,1);a.equal(I.localContent(p).profiles[1].name,'Old B');a.equal(I.connect(s,2,[{p:t.profiles[0]}]),false)});
test('public profile and post projection obey dates and are not duplicated in serialization',()=>{const s=timeline(connect(phone(1,'a'),1));let t=timeline(connect(phone(3,'b'),3));t=D.applyAt(t,day,E,x=>{x.profiles[0].bio='new';x.posts.push({_tlid:'post-b',pid:3,cap:'hello',likes:2,comments:[]})});const before=view(s,t,start),after=view(s,t,day);a.equal(before.posts.length,0);a.equal(after.posts.length,1);a.equal(after.profiles.find(p=>p.user==='b').bio,'new');a.equal(after.posts[0].pid,after.profiles.find(p=>p.user==='b').id);const raw=I.localContent(after);a.equal(raw.posts.length,0);a.equal(raw.profiles.length,1);a.ok(!JSON.stringify(raw).includes('_igRemote'));t=D.applyAt(t,later,E,x=>{x.profiles[0].private=true;x.profiles[0].story='secret';x.profiles[0].highlights=[{image:'secret2'}]});const hidden=view(s,t,later);a.equal(hidden.posts.length,0);a.equal(hidden.profiles[1].story,undefined);a.equal(hidden.profiles[1].highlights,undefined)});
test('account-specific reactions and comments reach the source and do not copy remote data',()=>{const s=connect(phone(1,'a'),1),t=connect(phone(3,'b'),3);t.posts=[{_tlid:'b-post',pid:3,likes:10,comments:[]}];const p=view(s,t,day);a.ok(I.reaction(p,p.posts[0],'liked'));a.ok(I.reaction(p,p.posts[0],'saved'));a.ok(I.comment(p,p.posts[0],{id:'c1',text:'nice'},'main'));a.equal(p.posts[0]._igExtraLikes,1);const clean=I.localContent(p);const q=view(clean,t,day,'other');a.equal(q.posts[0]._igExtraLikes,1);a.equal(q.posts[0].saved,undefined);a.equal(q.posts[0].comments[0].text,'nice');a.equal(q.posts[0].comments[0].pid,q.profiles.find(p=>p.user==='a').id);a.equal(I.localContent(q).posts[0].comments.length,0)});
test('DM mirror is idempotent, participant-only and chronological',()=>{const s=connect(phone(1,'a'),1);let t=timeline(connect(phone(3,'b'),3));const src={id:'main',p:s.profiles[0]},m={igEvent:'message-1',mine:true,text:'hello',ts:Date.parse(day+'T12:00:00Z')};t=D.applyAt(t,day,E,x=>I.mirror(x,src,m));a.equal(I.at(t,start,E).igDms.length,0);const q=I.at(t,day,E);a.equal(q.igDms[0].msgs[0].mine,false);a.equal(q.igDms[0].msgs[0].text,'hello');a.equal(I.mirror(q,src,m),false);a.equal(I.mirror(q,src,{...m,igEvent:'once',viewOnce:true}),false);a.equal(I.mirror(phone(4,'c'),src,m),false);a.equal(q.profiles.find(p=>p.igPeer==='main').id,q.igDms[0].id)});
test('publication excludes private device sources and does not leak projected copies',()=>{const s=connect(phone(1,'a'),1),t=connect(phone(3,'b'),3);t.posts=[{_tlid:'private',pid:3,cap:'hidden-device-only',comments:[]}];const projected=view(s,t,day);a.equal(projected.posts.length,1);const raw=D.pack([{id:'main',name:'A',public:true,data:I.localContent(projected)},{id:'other',name:'B',public:false,data:t}],'main');const published=D.publicData(raw);a.ok(!JSON.stringify(published).includes('hidden-device-only'));a.equal(published.posts.length,0)});
test('private request, cancel, deny and accept; pending never grants access',()=>{const s=connect(phone(1,'a'),1),t=connect(phone(3,'b'),3);t.profiles[0].private=true;t.profiles[0].story='private story';t.profiles[0].highlights=[{title:'private highlight'}];t.posts=[{_tlid:'p',pid:3,cap:'private',comments:[]}];const check=(state,n)=>{const v=view(state,t,day);a.equal(v.posts.length,n);a.equal(I.canView(v.profiles[1],1),!!n);a.equal(!!v.profiles[1].story,!!n);a.equal(v.profiles[1]._igPostCount,1)};check(s,0);I.toggleFollow(s,'other',true);a.equal(I.status(s,'other'),'requested');check(s,0);a.equal(I.incoming(I.accounts(entries(s,t),day,E,'other',t),'other').length,1);I.toggleFollow(s,'other',true);a.equal(I.status(s,'other'),'none');a.equal(I.resolveRequest(s,'other',true),false);I.toggleFollow(s,'other',true);I.resolveRequest(s,'other',false);check(s,0);I.toggleFollow(s,'other',true);I.resolveRequest(s,'other',true);check(s,1);a.equal(I.incoming(I.accounts(entries(s,t),day,E,'other',t),'other').length,0);I.toggleFollow(s,'other',true);check(s,0)});
test('approval changes access only on approval day and remains account specific',()=>{let s=timeline(connect(phone(1,'a'),1)),t=timeline(connect({...phone(3,'b'),profiles:[{id:3,user:'b',private:true}],posts:[{_tlid:'p',pid:3,cap:'private'}]},3));s=D.applyAt(s,day,E,x=>I.toggleFollow(x,'other',true));s=D.applyAt(s,later,E,x=>I.resolveRequest(x,'other',true));a.equal(view(s,t,start).posts.length,0);a.equal(view(s,t,day).profiles[1].requested,true);a.equal(view(s,t,day).posts.length,0);a.equal(view(s,t,later).posts.length,1);a.equal(view(connect(phone(9,'c'),9),t,later).posts.length,0)});
test('legacy followed aliases do not automatically unlock a newly connected private profile',()=>{const s=connect(phone(1,'a',{id:2,user:'b',f:true}),1),t=connect(phone(3,'b'),3);t.profiles[0].private=true;t.posts=[{_tlid:'p',pid:3,cap:'private'}];const v=view(s,t,day);a.equal(v.profiles[1].f,false);a.equal(v.posts.length,0);a.equal(I.status(v,'other'),'none')});


test('figurant profiles created on one connected iPhone appear on the others and bring their posts',()=>{
 const figurant={id:2,user:'extra',name:'Extra Person',photo:'',bio:'hello'};
 const post={_tlid:'extra-post',pid:2,cap:'from figurant',comments:[{id:'c1',pid:2,text:'self note'}]};
 const s=connect(phone(1,'a',figurant),1); s.posts=[post];
 const t=connect(phone(3,'b'),3);
 const v=view(t,s,day,'main');
 const remote=v.profiles.find(p=>p.user==='extra');
 a.ok(remote);
 a.equal(remote._igRemote,true);
 a.equal(v.posts.length,1);
 a.equal(v.posts[0].pid,remote.id);
 a.equal(v.posts[0].comments[0].pid,remote.id);
});

test('figurant visibility respects the shared network date and disappears before creation',()=>{
 let s=timeline(connect(phone(1,'a'),1)),t=timeline(connect(phone(3,'b'),3));
 s=D.applyAt(s,day,E,x=>{x.profiles.push({id:2,user:'latefriend',name:'Late Friend'});x.posts.push({_tlid:'late-post',pid:2,cap:'late'});});
 const before=view(t,s,start,'main');
 const after=view(t,s,day,'main');
 a.equal(before.profiles.some(p=>p.user==='latefriend'),false);
 a.equal(after.profiles.some(p=>p.user==='latefriend'),true);
 a.equal(after.posts.length,1);
});

test('social graph counts both directions across phones including fictional actors',()=>{
 const s=connect(phone(1,'a',{id:2,user:'extra',fol:'1,204',fng:'2'}),1),t=connect(phone(3,'b',{id:4,user:'friend'}),3);
 I.setEdge(s,'main','main::2','following');I.setEdge(s,'main::2','other::4','following');I.setEdge(t,'other','main::2','following');
 for(const active of ['main','other']){const list=entries(s,t),current=I.at(list.find(x=>x.id===active).data,day,E),g=I.graph(I.sources(list,day,E,active,current));a.deepEqual(g.followers('main::2').sort(),['main','other']);a.deepEqual(g.following('main::2'),['other::4']);a.equal(I.countExtra(g.byPeer.get('main::2').p.fol)+g.followers('main::2').length,1206);a.equal(g.state('main::2','other::4'),'following');a.equal(g.state('other::4','main::2'),'none')}
 I.setEdge(t,'other','main::2','none');const g=I.graph(I.sources(entries(s,t),day,E,'main',s));a.deepEqual(g.followers('main::2'),['main']);
});
test('private figurant pending and approved states are temporal and viewer specific',()=>{
 let s=timeline(connect(phone(1,'a',{id:2,user:'extra',private:true,story:'secret'}),1)),t=timeline(connect(phone(3,'b'),3));s=D.applyAt(s,day,E,x=>x.posts.push({_tlid:'secret',pid:2,cap:'private'}));t=D.applyAt(t,day,E,x=>I.setEdge(x,'other','main::2','requested'));t=D.applyAt(t,later,E,x=>I.setEdge(x,'other','main::2','following'));
 const list=entries(s,t);const pending=I.graph(I.sources(list,day,E,'other',I.at(t,day,E)));a.deepEqual(pending.pending('main::2'),['other']);a.equal(pending.followers('main::2').length,0);a.equal(view(s,t,day,'other').posts.length,0);const approved=view(s,t,later,'other');a.equal(approved.posts.length,1);a.equal(approved.profiles.find(p=>p.user==='extra').story,'secret');a.equal(I.graph(I.sources(list,start,E,'other',I.at(t,start,E))).state('other','main::2'),'none');
});
test('promoting a figurant to connected account preserves old edges and posts without duplicate profiles',()=>{
 const s=connect(phone(1,'a',{id:2,user:'b',name:'Old B'}),1),t=connect(phone(3,'b'),3);I.setEdge(s,'main','main::2','following');I.setEdge(s,'main::2','main','following');s.posts.push({_tlid:'old-post',pid:2,comments:[{id:'c',pid:2,text:'self'}]});const g=I.graph(I.sources(entries(s,t),day,E,'main',s));a.equal(g.canonical.length,2);a.equal(g.state('main','other'),'following');a.equal(g.state('other','main'),'following');const remote=view(s,t,day,'other');a.equal(remote.profiles.filter(p=>p.user==='b').length,1);a.equal(remote.posts[0].pid,3);a.equal(remote.posts[0].comments[0].pid,3);I.setEdge(t,'other','main','none');a.equal(I.graph(I.sources(entries(s,t),day,E,'other',t)).state('other','main'),'none');
});
test('explicit unfollow overrides legacy follow flags and pending never counts as follower',()=>{const s=connect(phone(1,'a',{id:2,user:'b',f:true}),1),t=connect(phone(3,'b'),3);const make=()=>I.graph(I.sources(entries(s,t),day,E,'main',s));a.equal(make().state('main','other'),'following');I.setEdge(s,'main','other','none');a.equal(make().state('main','other'),'none');I.setEdge(s,'main','other','requested');a.deepEqual(make().pending('other'),['main']);a.equal(make().followers('other').length,0);a.equal(make().following('main').length,0);a.equal(I.countExtra('15.2K'),15200);a.equal(I.countExtra('1,204'),1204)});
test('persisted aliases resolve comment authors across devices and are not duplicate graph nodes',()=>{const s=connect(phone(1,'a',{id:2,user:'extra'}),1),t=connect(phone(3,'b'),3);const p=I.alias(t,'main::2',s.profiles[1],{persist:true});t.posts=[{_tlid:'b',pid:3,comments:[{id:'c',pid:p.id,text:'hi'}]}];const v=view(s,t,day);a.equal(v.profiles.filter(p=>p.user==='extra').length,1);a.equal(v.posts[0].comments[0].pid,2);a.equal(I.graph(I.sources(entries(s,t),day,E,'main',s)).canonical.length,3)});
test('Instagram profile counters preserve authored compact notation and exact totals',()=>{
 for(const raw of ['15K','1.5M','15,2K','15k','1.50M','520','1,204']){
  const stats=I.profileStats({fol:raw,fng:raw});a.equal(stats.followersLabel,raw);a.equal(stats.followingLabel,raw);a.equal(stats.followers,I.countExtra(raw));a.equal(stats.following,I.countExtra(raw));
 }
 a.deepEqual(I.profileStats({fol:'15K',fng:'520'},2,1),{followers:15002,following:521,followersLabel:'15K',followingLabel:'521'});
 a.equal(I.displayCount('15,2K',100),'15,3K');a.equal(I.displayCount('1.5M',1),'1.5M');a.equal(I.displayCount('0',1),'1');
});
test('compact counts survive shared projection on both devices and remain in saved data',()=>{
 const s=connect(phone(1,'a'),1),t=connect(phone(3,'b'),3);s.profiles[0].fol='15K';s.profiles[0].fng='1.5M';I.setEdge(t,'other','main','following');
 for(const active of ['main','other']){const v=view(s,t,day,active),p=v.profiles.find(p=>p.user==='a'),g=I.graph(I.sources(entries(s,t),day,E,active,I.at(active==='main'?s:t,day,E)));const stats=I.profileStats(p,g.followers('main').length,g.following('main').length);a.equal(stats.followersLabel,'15K');a.equal(stats.followingLabel,'1.5M');a.equal(stats.followers,15001)}
 a.equal(s.profiles[0].fol,'15K');a.equal(s.profiles[0].fng,'1.5M');
});
