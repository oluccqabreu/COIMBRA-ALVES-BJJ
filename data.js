window.Coimbra=(()=>{
const key='coimbra-admin-local-v1';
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
if(typeof document!=='undefined')document.addEventListener('error',event=>{
 const img=event.target;
 if(img.tagName!=='IMG'||img.hasAttribute('onerror'))return;
 if(!/^https:\/\/www\.instagram\.com\/p\/[A-Za-z0-9_-]+\/media\/\?size=l$/.test(img.src))return;
 const status=img.closest('.media-upload')?.querySelector('[data-upload-status]');
 if(status)status.textContent='Capa indisponível no Instagram. Use outro link ou envie uma imagem.';
 img.src=placeholder;
},true);
function instagramProfile(value){
 if(typeof value!=='string')return '';
 const input=value.trim();
 const url=instagramURL(input);
 const handle=url?url.pathname.match(/^\/([\w.]{1,30})\/?$/)?.[1]:input.replace(/^@/,'');
 return handle&&/^[\w.]{1,30}$/.test(handle)&&!/^(p|reel|reels|tv|share|accounts|explore|stories|direct)$/i.test(handle)?handle:'';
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

const bundledVideoPath='assets/video-galeria.mp4';
const bundledVideoId='coimbra-video-galeria';
function withBundledGallery(data,initialized){
 if(!initialized&&!data.gallery.some(item=>item?.id===bundledVideoId)){
  data.gallery.push({id:bundledVideoId,title:'Vídeo da equipa',video:bundledVideoPath});
 }
 return data;
}
let draftKey=key+'-draft';
 const revisionSignal=key+'-revision';
 forgetLegacyContent(revisionSignal);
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
 forgetLegacyContent(revisionSignal);
 if(typeof BroadcastChannel==='function'){
  try{
   const channel=new BroadcastChannel(contentChannel);
   channel.postMessage(revision);
   channel.close();
  }catch{}
 }
}
function publishedData(snapshot=globalThis.COIMBRA_PUBLICATION?.snapshot){
 const publication=globalThis.COIMBRA_PUBLICATION;
 return withBundledGallery(normalize({
  ...empty(),...snapshot,
  contact:{...snapshot?.contact,...publication?.contact}
 }),Array.isArray(snapshot?.gallery));
}

async function local(){
 const row=await getLocalContent(key);
 if(row){
  const data=withBundledGallery(normalize(row.data),row.bundledGallery);
  data.contact={...globalThis.COIMBRA_PUBLICATION?.contact,...data.contact};
  return {data,revision:row.revision,mode:'local'};
 }
 return {data:publishedData(),revision:0,mode:'local'};
}

async function read(){
 const row=await local();
 await loadLocalVideos(row.data);
 return row;
}
const supabase=globalThis.COIMBRA_PUBLICATION?.supabase;
let adminToken='';
const publicationPath='/rest/v1/site_publication?id=eq.true&select=revision,content';

async function supabaseRequest(path,{token='',timeoutMs,...options}={}){
 const headers={apikey:supabase.publishableKey,...options.headers};
 if(token)headers.Authorization='Bearer '+token;
 if(timeoutMs===undefined)timeoutMs=options.method==='PATCH'?30000:5000;
 return fetch(supabase.url+path,{...options,headers,signal:AbortSignal.timeout(timeoutMs)});
}
const mediaBucket='site-photos';
const mediaExtensions={'image/jpeg':'jpg','image/png':'png','image/webp':'webp','video/mp4':'mp4','video/webm':'webm'};
function publicMediaURL(path){
 return supabase.url+'/storage/v1/object/public/'+mediaBucket+'/'+path.split('/').map(encodeURIComponent).join('/');
}
async function uploadStorageFile(file){
 const extension=mediaExtensions[file.type];
 if(!extension)throw Error('Formato de mídia não aceito pelo armazenamento.');
 const path=crypto.randomUUID()+'.'+extension;
 const response=await supabaseRequest('/storage/v1/object/'+mediaBucket+'/'+path,{
  token:adminToken,
  timeoutMs:120000,
  method:'POST',
  headers:{'Content-Type':file.type},
  body:file
 });
 if(response.status===401||response.status===403)throw Error('A sessão expirou ou não tem permissão para enviar mídias. Entre novamente ou confira as permissões do bucket site-photos.');
 if(!response.ok){
  let detail='';
  try{const body=await response.json();detail=body.message||body.error||body.error_description||''}catch{}
  throw Error('Falha ao enviar mídia para o Supabase Storage (HTTP '+response.status+')'+(detail?': '+detail:'.'));
 }
 return publicMediaURL(path);
}

async function readCloudPublication(){
 const response=await supabaseRequest(publicationPath);
 if(!response.ok)throw Error('Não foi possível consultar o conteúdo no Supabase (HTTP '+response.status+').');
 const [row]=await response.json();
 if(!row||!Number.isSafeInteger(row.revision)||!row.content||typeof row.content!=='object'||Array.isArray(row.content)){
  throw Error('A publicação inicial não foi encontrada no Supabase.');
 }
 return row;
}

async function signInAdmin(email,password){
 const response=await supabaseRequest('/auth/v1/token?grant_type=password',{
  method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password})
 });
 if(!response.ok)throw Error(response.status===429?'Muitas tentativas. Aguarde antes de tentar novamente.':'Não foi possível entrar. Confira o e-mail e a senha.');
 const {access_token:token}=await response.json();
 const membership=await supabaseRequest('/rest/v1/site_admins?select=user_id&limit=1',{token});
 if(!membership.ok)throw Error('Não foi possível verificar a permissão no Supabase.');
 const [admin]=await membership.json();
 if(!admin?.user_id)throw Error('Esta conta não tem permissão para administrar o site.');
 draftKey=key+'-draft-'+supabase.url+'-'+admin.user_id;
 adminToken=token;
}

async function readAdmin(){
 if(!supabase)return read();
 try{
  const row=await readCloudPublication();
  const data=row.revision>0?publishedData(row.content):(await read()).data;
  return {data,revision:row.revision,mode:'supabase'};
 }catch(error){
  const draft=await readDraft();
  if(draft&&Number.isSafeInteger(draft.revision)&&draft.revision>=0){
   console.warn('Conteúdo recuperado do rascunho local porque a publicação no Supabase demorou demais.',error);
   return {data:draft.data,revision:draft.revision,mode:'supabase',recoveredDraft:true};
  }
  throw error;
 }
}

async function publishMedia(data,onStored){
 const visit=async value=>{
  if(Array.isArray(value)){
   for(let index=0;index<value.length;index++)value[index]=await visit(value[index]);
   return value;
  }
  if(!value||typeof value!=='object')return value;
  for(const [key,item] of Object.entries(value)){
   if(typeof item==='string'&&localVideoReference.test(item)){
    const file=await localVideoTransaction('readonly',store=>store.get(item));
    if(!file)throw Error('Um vídeo do rascunho não está disponível neste navegador. Não limpe os dados do site; tente novamente no navegador onde o vídeo foi enviado.');
    value[key]=await uploadStorageFile(file);
    await onStored?.();
   }else if(typeof item==='string'&&/^data:(?:image\/(?:jpeg|png|webp)|video\/(?:mp4|webm));base64,/i.test(item)){
    const blob=await fetch(item).then(response=>response.blob());
    value[key]=await uploadStorageFile(blob);
    await onStored?.();
   }else if(item&&typeof item==='object'){
    value[key]=await visit(item);
   }
  }
  return value;
 };
 return visit(data);
}

async function publishAdmin(data,revision){
 if(!supabase)return save(data,revision);
 const content=normalize(clone(data));
 const saveConvertedMedia=async()=>{
  for(const key of Object.keys(data))delete data[key];
  Object.assign(data,clone(content));
  await saveDraft(data,revision);
 };
 await publishMedia(content,saveConvertedMedia);
 const response=await supabaseRequest(publicationPath+'&revision=eq.'+revision,{
  token:adminToken,
  method:'PATCH',
  headers:{'Content-Type':'application/json',Prefer:'return=representation'},
  body:JSON.stringify({content,revision:revision+1})
 });
 if(response.status===401||response.status===403)throw Error('A sessão expirou ou perdeu acesso. Abra o painel novamente para entrar.');
 if(!response.ok){
  let detail='';
  try{
   const body=await response.json();
   detail=body.message||body.details||body.hint||body.error_description||body.error||'';
  }catch{}
  throw Error('Falha ao publicar no Supabase (HTTP '+response.status+')'+(detail?': '+detail:' com erro não detalhado.') );
 }
 const [row]=await response.json();
 if(!row)throw Error('A publicação mudou ou a conta perdeu o acesso. Recarregue o painel.');
 return row.revision;
}

async function publicData(){
 if(globalThis.COIMBRA_PUBLICATION?.production&&!new URLSearchParams(location.search).has('previsualizar')){
  if(supabase){
   try{
    const row=await readCloudPublication();
    if(row.revision>0)return {data:publishedData(row.content),mode:'published'};
   }catch(error){console.warn('Não foi possível obter o conteúdo do Supabase.',error);}
  }
  return {data:publishedData(),mode:'published'};
 }
 try{return await read()}catch(e){console.error(e);return {data:publishedData(),revision:-1,mode:'local',error:true}}
}
async function save(data,revision){
 data=normalize(clone(data));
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
 if(localVideoReference.test(v))return v;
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
const imageTypes=new Set(['image/jpeg','image/png','image/webp']);
function fileDataURL(file){
 return new Promise((resolve,reject)=>{
  const reader=new FileReader();
  reader.onload=()=>resolve(reader.result);
  reader.onerror=()=>reject(reader.error);
  reader.readAsDataURL(file);
 });
}

async function resolvePublicationVideos(data){
 for(const item of [...data.gallery,...data.championships.flatMap(event=>event.photos)]){
  if(!localVideoReference.test(item?.video))continue;
  const file=await localVideoTransaction('readonly',store=>store.get(item.video));
  if(!file)throw new Error('Um vídeo publicado está indisponível neste navegador. Substitua-o na prévia antes de exportar.');
  item.video=await fileDataURL(file);
 }
 return data;
}
async function exportPublication(){
 const {data}=await readAdmin();
 return resolvePublicationVideos(data);
}

async function upload(file){
 const isVideo=Object.hasOwn(videoTypes,file.type);
 const maxMB=isVideo?20:5;
 if(!imageTypes.has(file.type)&&!isVideo)throw new Error('Use JPEG, PNG, WebP, MP4 ou WebM.');
 if(file.size===0)throw new Error('O arquivo selecionado está vazio.');
 if(file.size>maxMB*1024*1024)throw new Error(`O limite para este arquivo é ${maxMB} MB.`);
 if(supabase&&adminToken)return uploadStorageFile(file);
 if(isVideo){
  const reference='local-video:'+crypto.randomUUID();
  await localVideoTransaction('readwrite',store=>store.add(file,reference));
  localVideoURLs.set(reference,URL.createObjectURL(file));
  return reference;
 }
 return fileDataURL(file);
}
async function readDraft(){
 const draft=await getLocalContent(draftKey);
 if(!draft)return null;
 const data=withBundledGallery(normalize(draft.payload),draft.bundledGallery);
 await loadLocalVideos(data);
 return {data,revision:draft.base_revision};
}
async function saveDraft(payload,baseRevision){
 const draft={payload:normalize(clone(payload)),base_revision:baseRevision};
 await contentTransaction('readwrite',store=>{store.put({...draft,bundledGallery:true},draftKey)});
 forgetLegacyContent(draftKey);
}
async function clearDraft(baseRevision){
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
}
async function watch(row,changed){
 let busy=false;
 const check=async()=>{
  if(busy||document.hidden)return;
  busy=true;
  try{
   const current=await local();
   if(current.revision!==row.revision)changed();
  }catch{}finally{busy=false}
 };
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
}
function ranking(source,gender,medal=null){const overall=gender==='Geral';const rows=source.athletes.filter(a=>!a.rankHidden&&(overall?['Masculino','Feminino'].includes(a.gender):a.gender===gender)).map(a=>({...a,medalCounts:{Ouro:0,Prata:0,Bronze:0},totalMedals:0,points:0}));const byId=new Map(rows.map(a=>[a.id,a]));for(const c of source.championships)for(const r of c.results){const a=byId.get(r.athlete);if(a&&Object.hasOwn(a.medalCounts,r.medal)){a.medalCounts[r.medal]++;a.totalMedals++;a.points+=source.points[r.medal]||0}}const general=overall
  ? (a,b)=>b.totalMedals-a.totalMedals||b.points-a.points||b.medalCounts.Ouro-a.medalCounts.Ouro||a.name.localeCompare(b.name,'pt-BR')
  : (a,b)=>(source.rankingMode==='manual'?((Number(a.rankPriority)||999999)-(Number(b.rankPriority)||999999)):source.rankingMode==='points'?b.points-a.points:b.totalMedals-a.totalMedals)||b.medalCounts.Ouro-a.medalCounts.Ouro||b.points-a.points||a.name.localeCompare(b.name,'pt-BR');return rows.filter(a=>!medal||a.medalCounts[medal]>0).sort((a,b)=>medal?(b.medalCounts[medal]-a.medalCounts[medal]||b.totalMedals-a.totalMedals||b.points-a.points||a.name.localeCompare(b.name,'pt-BR')):general(a,b));}
return {instagramPost,instagramCover,instagramProfile,whatsappLink,whatsappNumber,productSizes,empty,clone,image,video,videoSources,normalize,signInAdmin,readAdmin,publicData,exportPublication,publishAdmin,readDraft,saveDraft,clearDraft,upload,watch,ranking,belts,canonicalBelt};})();
