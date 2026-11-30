// Firebase Web SDK modular — carregado somente ao publicar ou ler um link online.
import { initializeApp } from 'https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js';
import { getAuth, signInAnonymously } from 'https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js';
import { getFirestore, collection, addDoc, doc, getDoc, setDoc } from 'https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js';
import { firebaseConfig } from './firebase-config.js';

function configured(){
  if(!firebaseConfig.apiKey || firebaseConfig.apiKey.includes('COLE_') || !firebaseConfig.projectId || firebaseConfig.projectId==='SEU-PROJETO'){
    throw new Error('Configure o arquivo firebase-config.js com os dados do seu projeto Firebase.');
  }
}
let services;
function connection(){
  configured();
  if(!services){
    const app=initializeApp(firebaseConfig);
    services={app,auth:getAuth(app),db:getFirestore(app)};
  }
  return services;
}
export async function publishStory(payload,name){
  if(typeof payload!=='string' || !/^(gz|raw)\.[A-Za-z0-9_-]+$/.test(payload))throw new Error('História inválida.');
  const bytes=new TextEncoder().encode(payload);
  if(bytes.length>20*1024*1024)throw new Error('Publication exceeds the 20 MiB limit.');
  const {app,auth,db}=connection();
  if(!auth.currentUser)await signInAnonymously(auth);
  const meta={name:String(name||'Story').slice(0,120),ownerUid:auth.currentUser.uid,createdAt:Date.now()};
  if(bytes.length<=850000){const ref=await addDoc(collection(db,'publishedStories'),{...meta,payload,version:1});return ref.id;}
  // Only the already-filtered public publication is uploaded, never a draft.
  const {getStorage,ref,uploadBytes}=await import('https://www.gstatic.com/firebasejs/12.6.0/firebase-storage.js');
  const record=doc(collection(db,'publishedStories')),path=`published/${meta.ownerUid}/${record.id}/story.txt`;
  await uploadBytes(ref(getStorage(app),path),bytes,{contentType:'text/plain'});
  await setDoc(record,{...meta,version:2,storagePath:path,bytes:bytes.length});
  return record.id;
}

export async function readPublishedStory(id){
  if(!/^[A-Za-z0-9]{20}$/.test(id))throw new Error('ID inválido.');
  const {app,db}=connection();
  const snapshot=await getDoc(doc(db,'publishedStories',id));
  if(!snapshot.exists())throw new Error('História não encontrada.');
  const data=snapshot.data();
  if(data.version===1&&typeof data.payload==='string')return {payload:data.payload,name:data.name};
  if(data.version!==2||typeof data.ownerUid!=='string'||!Number.isInteger(data.bytes)||data.bytes<=850000||data.bytes>20*1024*1024||data.storagePath!==`published/${data.ownerUid}/${id}/story.txt`)throw new Error('Unsupported story format.');
  const {getStorage,ref,getBytes}=await import('https://www.gstatic.com/firebasejs/12.6.0/firebase-storage.js');
  const bytes=await getBytes(ref(getStorage(app),data.storagePath),20*1024*1024);
  if(bytes.byteLength!==data.bytes)throw new Error('Invalid publication size.');
  const payload=new TextDecoder().decode(bytes);
  if(!/^(gz|raw)\.[A-Za-z0-9_-]+$/.test(payload))throw new Error('Invalid story payload.');
  return {payload,name:data.name};
}
