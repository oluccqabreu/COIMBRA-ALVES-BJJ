window.Coimbra=(()=>{
const config=window.COIMBRA_CONFIG||{}, configured=Boolean(config.url||config.publishableKey), key='coimbra-admin-local-v1';
const belts=[["Branca","#f7f7f7"],["Cinza e branca","linear-gradient(90deg,#888 0 40%,#fff 40% 60%,#888 60%)"],["Cinza","#969696"],["Cinza e preta","linear-gradient(90deg,#969696 0 40%,#181818 40% 60%,#969696 60%)"],["Amarela e branca","linear-gradient(90deg,#e9c34d 0 40%,#fff 40% 60%,#e9c34d 60%)"],["Amarela","#e9c34d"],["Amarela e preta","linear-gradient(90deg,#e9c34d 0 40%,#181818 40% 60%,#e9c34d 60%)"],["Laranja e branca","linear-gradient(90deg,#e98c3b 0 40%,#fff 40% 60%,#e98c3b 60%)"],["Laranja","#e98c3b"],["Laranja e preta","linear-gradient(90deg,#e98c3b 0 40%,#181818 40% 60%,#e98c3b 60%)"],["Verde e branca","linear-gradient(90deg,#45a56b 0 40%,#fff 40% 60%,#45a56b 60%)"],["Verde","#45a56b"],["Verde e preta","linear-gradient(90deg,#45a56b 0 40%,#181818 40% 60%,#45a56b 60%)"],["Azul","#347bff"],["Roxa","#925be8"],["Marrom","#a6754c"],["Preta","#171717"],["Vermelha e preta","repeating-linear-gradient(90deg,#cb333b 0 15%,#171717 15% 30%)"],["Vermelha e branca","repeating-linear-gradient(90deg,#cb333b 0 15%,#fff 15% 30%)"],["Vermelha","#cb333b"]];
const beltKey=v=>String(v||'').trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/^faixa\s+/,'').replace(/\s*[/–-]\s*/g,' e ');
const canonicalBelt=v=>belts.find(([name])=>beltKey(name)===beltKey(v))?.[0]||String(v||'').trim();
const clone=v=>JSON.parse(JSON.stringify(v));
const empty=()=>({athletes:[],teachers:[],master:{},gallery:[],news:[],products:[],championships:[],contact:{},home:{},points:{Ouro:9,Prata:3,Bronze:1},rankingMode:'medals'});
const scriptURL=typeof document==='undefined'?'':document.currentScript?.src;
const placeholder=scriptURL?new URL('assets/icone.png',scriptURL).href:'assets/icone.png';

function whatsappNumber(value){
 if(typeof value!=='string')return '';
 let input=value.trim();
 if(/^https:\/\//i.test(input)){
  try{
   const url=new URL(input);
   if(url.username||url.password||url.port)return '';
   if(url.hostname==='wa.me'&&/^\/\d+\/?$/.test(url.pathname))input=url.pathname.replace(/\//g,'');
   else if(url.hostname==='api.whatsapp.com'&&url.pathname==='/send')input=url.searchParams.get('phone')||'';
   else return '';
  }catch{return '';}
 }
 if(!/^\+?[\d\s().-]+$/.test(input))return '';
 let number=input.replace(/\D/g,'');
 if(input.startsWith('00'))number=number.slice(2);
 else if(!input.startsWith('+')&&/^[29]\d{8}$/.test(number))number='351'+number;
 return /^[1-9]\d{7,14}$/.test(number)?number:'';
}

function whatsappLink(value,message=''){
 const number=whatsappNumber(value);
 return number?'https://wa.me/'+number+(message?'?text='+encodeURIComponent(message):''):'';
}

function productSizes(value){
 const options=Array.isArray(value)?value:typeof value==='string'?value.split(/[\r\n]+/):[];
 const sizes=new Map();
 for(const option of options){
  const size=typeof option==='string'?option.trim():'';
  if(size&&!sizes.has(size.toLocaleLowerCase('pt-PT')))sizes.set(size.toLocaleLowerCase('pt-PT'),size);
 }
 return [...sizes.values()];
}

const demoIds=new Set([
 'gabriel-fernandes','lucas-coelho','matheus-silva','renato-lima','bruno-pires','igor-machado',
 'caio-moura','rafael-dias','pedro-vieira','thiago-rocha','andre-coimbra','marcos-valente','renata-farias','diego-santana',
 'copa-brasil-cjjb','ajp-porto-alegre','copa-mercosul-final','winter-nogi-challenge','gaucho-2026','summer-cup','spring-open-2025','copa-serra-2025',
 'treino-tecnico','rolagem-noturna','seminario','podio-equipe','graduacao','open-mat',
 'demo-kimono','demo-kimono-preto','demo-rashguard','demo-garrafa','demo-faixa-branca','demo-faixa-azul',
 'demo-treino-aberto','demo-no-gi','demo-encontro','instagram-dgm7o1qq3zy'
]);
function isPublishedRecord(item){
 return item&&typeof item==='object'&&!Array.isArray(item)&&!item.example&&!demoIds.has(item.id)&&!/^fixture-/.test(item.id||'');
}

function image(v){if(typeof v!=='string')return placeholder;if(/^data:image\/(png|jpeg|webp|gif|svg\+xml);base64,[A-Za-z0-9+/=]+$/.test(v))return v;try{const u=new URL(v);if(u.protocol==='https:'&&!/["<>\s]/.test(v))return u.href.replace(/"/g,'%22').replace(/&/g,'&amp;')}catch{}return placeholder;}
function instagramURL(value){
 if(typeof value!=='string')return null;
 const input=value.trim();
 if(!input)return null;
 try{
  const url=new URL(/^[a-z][a-z\d+.-]*:\/\//i.test(input)?input:'https://'+input);
  if(!['https:','http:'].includes(url.protocol)||!['instagram.com','www.instagram.com','m.instagram.com'].includes(url.hostname)||url.username||url.password||url.port)return null;
  return url;
 }catch{return null;}
}
function instagramPost(value){
 const url=instagramURL(value);
 if(!url)return '';
 const share=url.pathname.match(/^\/share\/(?:(p|reel)\/)?([A-Za-z0-9_-]+)\/?$/i);
 if(share)return 'https://www.instagram.com/share/'+(share[1]?share[1].toLowerCase()+'/':'')+share[2]+'/';
 const direct=url.pathname.match(/^\/(?:(?!(?:p|reels?|tv|share)\/)[\w.]+\/)?(p|reels?|tv)\/([A-Za-z0-9_-]+)(?:\/embed(?:\/captioned)?)?\/?$/i);
 if(direct){
  const type=direct[1].toLowerCase()==='reels'?'reel':direct[1].toLowerCase();
  return 'https://www.instagram.com/'+type+'/'+direct[2]+'/';
 }
 return '';
}
function instagramCover(value){
 const post=instagramPost(value);
 const direct=post.match(/^https:\/\/www\.instagram\.com\/(?:p|reel|tv)\/([A-Za-z0-9_-]+)\/$/);
 return direct?'https://www.instagram.com/p/'+direct[1]+'/media/?size=l':'';
}
function instagramProfile(value){
 if(typeof value!=='string')return '';
 const input=value.trim();
 const url=instagramURL(input);
 const handle=url?url.pathname.match(/^\/([\w.]{1,30})\/?$/)?.[1]:input.replace(/^@/,'');
 return handle&&/^[\w.]{1,30}$/.test(handle)&&!/^(p|reel|reels|tv|share|accounts|explore|stories|direct)$/i.test(handle)?handle:'';
}

const instagramFeedEnabled=config.instagramFeed===true&&configured;
async function instagramFeed(){
 if(!instagramFeedEnabled)return [];
 const url=new URL(String(config.url).trim());
 if(url.protocol!=='https:')throw Error('O feed do Instagram requer HTTPS.');
 const response=await fetch(new URL('/functions/v1/instagram-feed',url),{signal:AbortSignal.timeout(8000)});
 if(!response.ok)throw Error('Feed do Instagram indisponível.');
 const {posts}=await response.json();
 if(!Array.isArray(posts))return [];
 return posts.slice(0,6).map(post=>{
  const cover=image(post?.image);
  return {
   url:instagramPost(post?.url),image:cover===placeholder?'':cover,
   sources:videoSources(post?.video),title:typeof post?.title==='string'?post.title:''
  };
 }).filter(post=>post.url&&(post.sources.length||post.image));
}
function normalize(value){
 const input=value&&typeof value==='object'&&!Array.isArray(value)?value:{};
 const data={...empty(),...input};
 for(const key of ['athletes','teachers','gallery','news','products','championships']){
  data[key]=Array.isArray(data[key])?data[key].filter(isPublishedRecord):[];
 }
 if(!isPublishedRecord(input.master)||demoIds.has(input.master?.sourceTeacherId)){
  const legacy=data.teachers.find(teacher=>teacher.isMaster===true&&teacher.name);
  data.master=legacy?{name:legacy.name,belt:legacy.belt,speciality:legacy.speciality,photo:legacy.photo,bio:legacy.bio,sourceTeacherId:legacy.id}:{};
 }
 if(!data.contact||typeof data.contact!=='object'||Array.isArray(data.contact))data.contact={};
 data.points=Object.fromEntries(['Ouro','Prata','Bronze'].map(key=>[key,Math.min(10000,Math.max(0,Number(data.points?.[key])||0))]));
 data.athletes=data.athletes.map(athlete=>({...athlete,gender:['Masculino','Feminino'].includes(athlete.gender)?athlete.gender:'Não definido'}));
 data.products=data.products.map(product=>({...product,variants:productSizes(product.variants).join('\n')}));
 const ids=new Set(data.athletes.map(athlete=>athlete.id));
 data.championships=data.championships.map(event=>({
  ...event,
  results:Array.isArray(event.results)?event.results.filter(result=>result&&ids.has(result.athlete)&&['Ouro','Prata','Bronze'].includes(result.medal)):[],
  photos:Array.isArray(event.photos)?event.photos.filter(isPublishedRecord):[]
 }));
 return data;
}

let promise;
function client(){
 if(!configured)return Promise.resolve(null);
 const url=String(config.url||'').trim();
 const publicKey=String(config.publishableKey||'').trim();
 if(!/^https:\/\/[^/\s]+\/?$/.test(url)||!/^sb_publishable_[A-Za-z0-9_-]+$/.test(publicKey)){
  return Promise.reject(new Error('Preencha config.js com a URL HTTPS e a chave sb_publishable_ do projeto.'));
 }
 if(!promise){
  promise=new Promise((resolve,reject)=>{
   const tag=document.createElement('script');
   tag.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';
   tag.onload=()=>{try{resolve(supabase.createClient(url,publicKey))}catch(error){reject(error)}};
   tag.onerror=()=>{tag.remove();reject(new Error('N?o foi poss?vel carregar a conex?o com Supabase.'));};
   document.head.append(tag);
  }).catch(error=>{promise=undefined;throw error});
 }
 return promise;
}
const bundledVideoPath='assets/video-galeria.mp4';
const bundledVideoId='coimbra-video-galeria';
function withBundledGallery(data,initialized){
 if(!initialized&&!data.gallery.some(item=>item?.id===bundledVideoId)){
  data.gallery.push({id:bundledVideoId,title:'Vídeo da equipa',video:bundledVideoPath});
 }
 return data;
}
const draftKey=key+'-draft';
const revisionSignal=key+'-revision';
const contentChannel='coimbra-site-content';
let contentDatabase;

function openContentDatabase(){
 if(!contentDatabase)contentDatabase=new Promise((resolve,reject)=>{
  if(!globalThis.indexedDB){reject(Error('Este navegador não permite guardar o conteúdo local. Use uma janela normal e permita o armazenamento do site.'));return;}
  const request=indexedDB.open(contentChannel,1);
  request.onupgradeneeded=()=>request.result.createObjectStore('content');
  request.onsuccess=()=>{
   const db=request.result;
   db.onversionchange=()=>db.close();
   resolve(db);
  };
  request.onerror=()=>reject(request.error);
 }).catch(error=>{contentDatabase=undefined;throw error});
 return contentDatabase;
}

async function contentTransaction(mode,operation){
 try{
  const db=await openContentDatabase();
  return await new Promise((resolve,reject)=>{
   const transaction=db.transaction('content',mode);
   let result, failure;
   transaction.oncomplete=()=>resolve(result);
   transaction.onabort=()=>reject(failure||transaction.error||Error('Não foi possível guardar o conteúdo local.'));
   const store=transaction.objectStore('content');
   const run=fn=>{
    try{result=fn()}catch(error){failure=error;transaction.abort()}
   };
   run(()=>operation(store,run));
  });
 }catch(error){
  if(error?.name==='QuotaExceededError')throw Error('O navegador ficou sem espaço para este site. Liberte espaço no dispositivo ou reduza o tamanho dos arquivos e tente novamente.');
  throw error;
 }
}

function legacyContent(storageKey){
 try{return JSON.parse(localStorage.getItem(storageKey)||'null')}catch{return null}
}
function forgetLegacyContent(storageKey){
 try{localStorage.removeItem(storageKey)}catch{}
}
function getLocalContent(storageKey){
 if(!globalThis.indexedDB)return Promise.resolve(legacyContent(storageKey));
 return contentTransaction('readonly',(store,run)=>{
  const request=store.get(storageKey);
  request.onsuccess=()=>run(()=>request.result??legacyContent(storageKey));
 });
}
function announcePublication(revision){
 try{localStorage.setItem(revisionSignal,String(revision))}catch{}
 if(typeof BroadcastChannel==='function'){
  try{
   const channel=new BroadcastChannel(contentChannel);
   channel.postMessage(revision);
   channel.close();
  }catch{}
 }
}
async function local(){
 const row=await getLocalContent(key);
 if(row)return {data:withBundledGallery(normalize(row.data),row.bundledGallery),revision:row.revision,mode:'local'};
 return {data:withBundledGallery(empty(),false),revision:0,mode:'local'};
}

async function read(){
 if(!configured){
  const row=await local();
  await loadLocalVideos(row.data);
  return row;
 }
 const sb=await client();
 const {data,error}=await sb.from('site_state').select('payload,revision').eq('id',1).single();
 if(error)throw error;
 return {data:normalize(data.payload),revision:data.revision,mode:'cloud'};
}
async function publicData(){try{return await read()}catch(e){console.error(e);return {data:empty(),revision:-1,mode:'cloud',error:true}}}
async function save(data,revision){
 data=normalize(clone(data));
 if(!configured){
  const nextRevision=await contentTransaction('readwrite',(store,run)=>{
   const request=store.get(key);
   request.onsuccess=()=>run(()=>{
    const current=request.result??legacyContent(key);
    if((current?.revision??0)!==revision)throw Error('Outra aba publicou uma alteração. Recarregue os dados antes de publicar.');
    const next=revision+1;
    store.put({data,revision:next,bundledGallery:true},key);
    return next;
   });
  });
  forgetLegacyContent(key);
  announcePublication(nextRevision);
  return nextRevision;
 }
 const sb=await client();
 const {data:rev,error}=await sb.rpc('publish_site',{new_payload:data,expected_revision:revision});
 if(error)throw error;
 return rev;
}

const videoTypes={'video/mp4':'mp4','video/webm':'webm'};
const localVideoReference=/^local-video:[a-f0-9-]{36}$/;
const localVideoURLs=new Map();
let videoDatabase;
function openVideoDatabase(){
 if(!videoDatabase)videoDatabase=new Promise((resolve,reject)=>{
  if(!globalThis.indexedDB){reject(new Error('Este navegador não permite guardar vídeos localmente.'));return;}
  const request=indexedDB.open('coimbra-local-media',1);
  request.onupgradeneeded=()=>request.result.createObjectStore('videos');
  request.onsuccess=()=>resolve(request.result);
  request.onerror=()=>reject(request.error);
 }).catch(error=>{videoDatabase=undefined;throw error});
 return videoDatabase;
}
async function localVideoTransaction(mode,operation){
 const db=await openVideoDatabase();
 return new Promise((resolve,reject)=>{
  const transaction=db.transaction('videos',mode);
  const request=operation(transaction.objectStore('videos'));
  transaction.oncomplete=()=>resolve(request.result);
  transaction.onabort=()=>reject(transaction.error||request.error||new Error('Não foi possível aceder ao vídeo local.'));
 });
}
async function loadLocalVideos(data){
 const media=[...data.gallery,...data.championships.flatMap(event=>event.photos)];
 const refs=new Set(media.map(item=>item?.video).filter(ref=>localVideoReference.test(ref)));
 await Promise.allSettled([...refs].map(async ref=>{
  if(localVideoURLs.has(ref))return;
  const file=await localVideoTransaction('readonly',store=>store.get(ref));
  if(file&&!localVideoURLs.has(ref))localVideoURLs.set(ref,URL.createObjectURL(file));
 }));
}
function video(v){
 if(typeof v!=='string')return '';
 if(v===bundledVideoPath)return v;
 if(!configured&&localVideoReference.test(v))return v;
 if(/^data:video\/(mp4|webm);base64,[A-Za-z0-9+/=]+$/.test(v))return v;
 try{const u=new URL(v);if(u.protocol==='https:'&&/\.(mp4|webm)$/i.test(u.pathname))return u.href}catch{}
 return '';
}
function videoSources(value){
 const source=video(value);
 if(source===bundledVideoPath){
  return ['assets/video-galeria.webm',bundledVideoPath].map(path=>scriptURL?new URL(path,scriptURL).href:path);
 }
 const resolved=localVideoReference.test(source)?localVideoURLs.get(source):source;
 return resolved?[resolved]:[];
}
const mediaBucket='site-photos';
const mediaChunkSize=6*1024*1024;
const imageTypes={'image/jpeg':'jpg','image/png':'png','image/webp':'webp'};
async function checkMediaStorage(){
 const sb=await client();
 if(!sb)return;
 const {data,error}=await sb.rpc('coimbra_media_status');
 if(error){
  if(error.code==='PGRST202'||error.code==='42883')throw new Error('Atualize o Storage com media-storage.sql no SQL Editor.');
  throw new Error('N?o foi poss?vel verificar o Storage. Verifique a conex?o e a autoriza??o administrativa.');
 }
 if(!data?.exists)throw new Error('O bucket site-photos est? ausente. Execute media-storage.sql.');
 if(!data.public)throw new Error('O bucket site-photos est? privado. Revise o acesso antes de publicar m?dia.');
 if(data.limit!=null&&data.limit<20*1024*1024)throw new Error('Configure 20 MB no bucket site-photos e confira o limite global do Storage.');
 const types=[...Object.keys(imageTypes),...Object.keys(videoTypes)];
 if(data.types&&!types.every(type=>data.types.includes(type)))throw new Error('O bucket n?o aceita todos os formatos. Aplique media-storage.sql.');
}
let tusClient;
function loadTus(){
 if(!tusClient)tusClient=new Promise((resolve,reject)=>{
  const script=document.createElement('script');
  script.src='https://cdn.jsdelivr.net/npm/tus-js-client@4.3.1/dist/tus.min.js';
  script.onload=()=>{
   if(window.tus?.Upload)resolve(window.tus);
   else reject(new Error('N?o foi poss?vel iniciar o envio retom?vel.'));
  };
  script.onerror=()=>{script.remove();reject(new Error('Falha ao carregar o envio retom?vel. Verifique a conex?o e tente novamente.'))};
  document.head.append(script);
 }).catch(error=>{tusClient=undefined;throw error});
 return tusClient;
}
async function uploadResumable(sb,file,path,onProgress){
 const {data,error}=await sb.auth.getSession();
 if(error||!data?.session?.access_token)throw new Error('A sess?o expirou. Entre no painel novamente.');
 const {Upload}=await loadTus();
 const endpoint=new URL('/storage/v1/upload/resumable',String(config.url).trim());
 endpoint.hostname=endpoint.hostname.replace(/^([a-z0-9-]+)\.supabase\.co$/,'$1.storage.supabase.co');
 return new Promise((resolve,reject)=>{
  const request=new Upload(file,{
   endpoint:endpoint.href,
   retryDelays:[0,1000,3000,5000,10000],
   headers:{authorization:'Bearer '+data.session.access_token,apikey:String(config.publishableKey).trim()},
   uploadDataDuringCreation:true,
   storeFingerprintForResuming:false,
   chunkSize:mediaChunkSize,
   metadata:{bucketName:mediaBucket,objectName:path,contentType:file.type,cacheControl:'3600'},
   onProgress,
   onSuccess:resolve,
   onError:reject
  });
  request.start();
 });
}
function mediaUploadError(error){
 const status=Number(error?.statusCode||error?.status||error?.originalResponse?.getStatus?.());
 if(status===401||status===403)return new Error('O Storage recusou o envio. Confira a sess?o e a permiss?o administrativa.');
 if(status===404)return new Error('O destino do envio n?o foi encontrado. Verifique o bucket site-photos.');
 if(status===413)return new Error('O tamanho ultrapassa o limite do Storage. Confira os limites global e do bucket.');
 if(status===415)return new Error('O Storage recusou o formato. Confira os tipos MIME permitidos no bucket.');
 return new Error(error?.message||'Falha no envio. Verifique a conex?o e tente novamente.');
}
async function upload(file,{onProgress}={}){
 const isVideo=Object.hasOwn(videoTypes,file.type);
 const extension=isVideo?videoTypes[file.type]:imageTypes[file.type];
 const maxMB=isVideo?20:5;
 if(!Object.hasOwn(imageTypes,file.type)&&!isVideo)throw new Error('Use JPEG, PNG, WebP, MP4 ou WebM.');
 if(file.size===0)throw new Error('O arquivo selecionado est? vazio.');
 if(file.size>maxMB*1024*1024)throw new Error(`O limite para este arquivo é ${maxMB} MB.`);
 if(!configured&&isVideo){
  const reference='local-video:'+crypto.randomUUID();
  await localVideoTransaction('readwrite',store=>store.add(file,reference));
  localVideoURLs.set(reference,URL.createObjectURL(file));
  return reference;
 }
 if(!configured)return new Promise((resolve,reject)=>{
  const reader=new FileReader();
  reader.onload=()=>resolve(reader.result);
  reader.onerror=()=>reject(reader.error);
  reader.readAsDataURL(file);
 });
 const sb=await client();
 const path=crypto.randomUUID()+'.'+extension;
 const bucket=sb.storage.from(mediaBucket);
 try{
  if(file.size>mediaChunkSize)await uploadResumable(sb,file,path,onProgress);
  else{
   const {error}=await bucket.upload(path,file,{contentType:file.type,upsert:false});
   if(error)throw error;
  }
 }catch(error){throw mediaUploadError(error)}
 return bucket.getPublicUrl(path).data.publicUrl;
}
async function readDraft(userId){
 if(!configured){
  const draft=await getLocalContent(draftKey);
  if(!draft)return null;
  const data=withBundledGallery(normalize(draft.payload),draft.bundledGallery);
  await loadLocalVideos(data);
  return {data,revision:draft.base_revision};
 }
 const sb=await client();
 const {data,error}=await sb.from('site_drafts').select('payload,base_revision,write_token').eq('user_id',userId).maybeSingle();
 if(error)throw error;
 return data?{data:normalize(data.payload),revision:data.base_revision,token:data.write_token}:null;
}
async function saveDraft(userId,payload,baseRevision,previousToken){
 const draft={payload:normalize(clone(payload)),base_revision:baseRevision};
 if(!configured){
  await contentTransaction('readwrite',store=>{store.put({...draft,bundledGallery:true},draftKey)});
  forgetLegacyContent(draftKey);
  return;
 }
 const sb=await client();
 const table=sb.from('site_drafts');
 const writeToken=crypto.randomUUID();
 const write=previousToken
  ?table.update({...draft,write_token:writeToken}).eq('user_id',userId).eq('write_token',previousToken)
  :table.insert({...draft,user_id:userId,write_token:writeToken});
 const {data,error}=await write.select('write_token').maybeSingle();
 if(error?.code==='23505'||(!error&&!data))throw Error('Outra sessão alterou o rascunho. Recarregue o painel para consultar a versão guardada.');
 if(error)throw error;
 return data.write_token;
}
async function clearDraft(userId,baseRevision,token){
 if(!configured){
  const removed=await contentTransaction('readwrite',(store,run)=>{
   const request=store.get(draftKey);
   request.onsuccess=()=>run(()=>{
    const draft=request.result??legacyContent(draftKey);
    if(draft?.base_revision!==baseRevision)return false;
    store.put(false,draftKey);
    return true;
   });
  });
  if(removed)forgetLegacyContent(draftKey);
  return;
 }
 if(!token)return;
 const sb=await client();
 const {error}=await sb.from('site_drafts').delete().eq('user_id',userId).eq('base_revision',baseRevision).eq('write_token',token);
 if(error)throw error;
}
async function watch(row,changed){
 let busy=false;
 const check=async()=>{
  if(busy||document.hidden)return;
  busy=true;
  try{
   const current=await (configured?read():local());
   if(current.revision!==row.revision)changed();
  }catch{}finally{busy=false}
 };
 if(!configured){
  addEventListener('storage',event=>{if(event.key===revisionSignal||event.key===key||event.key===null)check()});
  addEventListener('focus',check);
  document.addEventListener('visibilitychange',check);
  if(typeof BroadcastChannel==='function'){
   try{
    const channel=new BroadcastChannel(contentChannel);
    channel.onmessage=check;
    addEventListener('pagehide',event=>{if(!event.persisted)channel.close()},{once:true});
   }catch{}
  }
  await check();
  return;
 }
 try{
  const sb=await client();
  sb.channel('coimbra-public').on('postgres_changes',{event:'UPDATE',schema:'public',table:'site_state',filter:'id=eq.1'},check).subscribe(state=>{if(state==='SUBSCRIBED')check()});
 }catch{}
 setInterval(check,20000);
 document.addEventListener('visibilitychange',check);
}

function ranking(source,gender,medal=null){const overall=gender==='Geral';const rows=source.athletes.filter(a=>!a.rankHidden&&(overall?['Masculino','Feminino'].includes(a.gender):a.gender===gender)).map(a=>({...a,medalCounts:{Ouro:0,Prata:0,Bronze:0},totalMedals:0,points:0}));const byId=new Map(rows.map(a=>[a.id,a]));for(const c of source.championships)for(const r of c.results){const a=byId.get(r.athlete);if(a&&Object.hasOwn(a.medalCounts,r.medal)){a.medalCounts[r.medal]++;a.totalMedals++;a.points+=source.points[r.medal]||0}}const general=overall
  ? (a,b)=>b.totalMedals-a.totalMedals||b.points-a.points||b.medalCounts.Ouro-a.medalCounts.Ouro||a.name.localeCompare(b.name,'pt-BR')
  : (a,b)=>(source.rankingMode==='manual'?((Number(a.rankPriority)||999999)-(Number(b.rankPriority)||999999)):source.rankingMode==='points'?b.points-a.points:b.totalMedals-a.totalMedals)||b.medalCounts.Ouro-a.medalCounts.Ouro||b.points-a.points||a.name.localeCompare(b.name,'pt-BR');return rows.filter(a=>!medal||a.medalCounts[medal]>0).sort((a,b)=>medal?(b.medalCounts[medal]-a.medalCounts[medal]||b.totalMedals-a.totalMedals||b.points-a.points||a.name.localeCompare(b.name,'pt-BR')):general(a,b));}
return {configured,instagramFeedEnabled,instagramFeed,instagramPost,instagramCover,instagramProfile,whatsappLink,whatsappNumber,productSizes,empty,clone,image,video,videoSources,normalize,client,read,publicData,save,readDraft,saveDraft,clearDraft,upload,checkMediaStorage,watch,ranking,belts,canonicalBelt};})();
