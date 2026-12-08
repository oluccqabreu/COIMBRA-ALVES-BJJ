(async()=>{
const $=id=>document.getElementById(id), esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])), uid=()=>globalThis.crypto?.randomUUID?.()||'id-'+Date.now()+'-'+Math.random().toString(36).slice(2), C=Coimbra;
const sections={overview:'Visão geral',athletes:'Alunos',teachers:'Professores',championships:'Campeonatos e medalhas',ranking:'Ranking',gallery:'Galeria',news:'Notícias',products:'Loja',contact:'Fale conosco',history:'Histórico'};
const def={master:[['name','Nome do mestre'],['belt','Faixa e grau'],['speciality','Especialidade'],['bio','Biografia','textarea'],['photo','Foto do mestre','image']],news:[['title','Título'],['date','Data de publicação','date'],['body','Texto da notícia','textarea'],['photo','Imagem','image']],products:[['name','Nome do produto'],['price','Preço unitário (ex.: 29,90)'],['currency','Moeda','select',['EUR','BRL']],['description','Descrição','textarea'],['variants','Tamanhos disponíveis','sizes'],['terms','Condições de pagamento, entrega ou retirada','textarea'],['photo','Foto principal do produto','image'],['hidden','Ocultar produto da loja','checkbox']],athletes:[['name','Nome'],['gender','Categoria do ranking','select',['Não definido','Masculino','Feminino']],['belt','Faixa','select',C.belts.map(([name])=>name)],['category','Categoria'],['rankPriority','Posição manual (0 = automática)','number'],['rankHidden','Excluir do ranking (mantém perfil e medalhas)','checkbox'],['photo','Foto','image']],teachers:[['name','Nome'],['belt','Faixa e grau'],['speciality','Especialidade'],['mode','Modalidade','select',['Gi','No-Gi','Gi & No-Gi']],['schedule','Horários'],['classes','Turmas'],['photo','Foto','image']],championships:[['name','Nome do campeonato'],['date','Data','date'],['city','Cidade'],['country','País'],['organizer','Organizador'],['mode','Modalidade','select',['Gi','No-Gi','Gi & No-Gi']],['fights','Lutas','number'],['entrants','Inscritos','number']],gallery:[['title','Título (opcional)'],['caption','Legenda (opcional)','textarea'],['image','Imagem de capa','image'],['video','V\u00eddeo','video'],['instagram','Link direto da publicação ou Reel do Instagram (opcional)']],contact:[['title','T\u00edtulo do Fale conosco'],['intro','Texto de apresenta\u00e7\u00e3o','textarea'],['phone','Telefone (DDI + n\u00famero)','tel'],['hours','Horários de atendimento','textarea'],['instagram','Instagram (nome de utilizador ou link do perfil)'],['email','E-mail','email'],['address','Endereço','textarea'],['whatsapp','WhatsApp (número internacional ou link)','tel']]};
let undoSnapshot=null, previewBack=false, data,revision=0,page='overview',dirty=false,sb,editType,editId,editRecord,saving=false;
const iconSet={eye:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12Z"></path><circle cx="12" cy="12" r="3"></circle></svg>',refresh:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 2v6h-6"></path><path d="M3 12a9 9 0 0 1 15.5-6.36L21 8"></path><path d="M3 22v-6h6"></path><path d="M21 12a9 9 0 0 1-15.5 6.36L3 16"></path></svg>',publish:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"></path><path d="m7-5-7 7-7-7"></path><path d="M5 21h14"></path></svg>',undo:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14 4 9l5-5"></path><path d="M20 20a8 8 0 0 0-8-8H4"></path></svg>',logout:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>',add:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14"></path><path d="M5 12h14"></path></svg>',trash:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"></path><path d="M8 6V4h8v2"></path><path d="M19 6l-1 14H6L5 6"></path></svg>',edit:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"></path><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"></path></svg>'};
const withIcon=(name,label)=>`<span class="ic" aria-hidden="true">${iconSet[name]||''}</span><span>${label}</span>`;
function enhanceStaticButtons(){const map=[['siteLink','eye','Ver site'],['reload','refresh','Recarregar'],['publish','publish','Publicar alterações'],['undo','undo','Desfazer exclusão'],['logout','logout','Sair']];map.forEach(([id,icon,label])=>{const el=$(id);if(el&&!el.dataset.enhanced){el.innerHTML=withIcon(icon,label);el.dataset.enhanced='1';}})}
function ask({title='Confirmar ação',message='Deseja continuar?',ok='Confirmar',cancel='Cancelar',tone='default',icon='✦',overline='Confirmação'}={}){const dlg=$('confirmDialog');$('confirmTitle').textContent=title;$('confirmMessage').textContent=message;$('confirmOk').innerHTML=withIcon(tone==='danger'?'trash':'publish',ok);$('confirmCancel').textContent=cancel;$('confirmOverline').textContent=overline;$('confirmIcon').textContent=icon;$('confirmOk').classList.toggle('danger',tone==='danger');$('confirmOk').classList.toggle('primary',tone!=='danger');return new Promise(resolve=>{let done=false;const finish=v=>{if(done)return;done=true;dlg.close();resolve(v)};$('confirmOk').onclick=()=>finish(true);$('confirmCancel').onclick=()=>finish(false);dlg.oncancel=e=>{e.preventDefault();finish(false)};dlg.showModal();});}

function status(message,error=false){$('status').textContent=message;$('status').classList.toggle('error',error)}
let adminUserId=null,draftWrite=Promise.resolve(),draftVersion=0,draftSaved=true;
let draftToken=null,staleDraft=null;
function draftStatus(message,error=false){
 const element=$('draftStatus');
 element.textContent=message;
 element.dataset.error=String(error);
}
function change(){
 dirty=true;
 draftSaved=false;
 status('Alterações no rascunho. Publique para atualizar o site.');
 $('publish').disabled=false;
 const snapshot=C.clone(data),base=revision,user=adminUserId,version=++draftVersion;
 draftStatus('A guardar rascunho…');
 $('retryDraft').hidden=true;
 draftWrite=draftWrite.then(()=>C.saveDraft(user,snapshot,base,draftToken)).then(token=>{
  draftToken=token;
  if(version!==draftVersion)return;
  draftSaved=true;
  draftStatus(C.configured?'Rascunho privado guardado na nuvem.':'Rascunho guardado neste navegador.');
 },error=>{
  if(version!==draftVersion)return;
  $('retryDraft').hidden=false;
  draftStatus(error?.message||'Falha ao guardar o rascunho. Tente guardar novamente antes de sair.',true);
 });
}
$('retryDraft').onclick=change;
function stats(source=data){let out=source.athletes.map(a=>({...a,medals:0,gold:0,points:0}));const map=new Map(out.map(a=>[a.id,a]));source.championships.forEach(c=>c.results.forEach(r=>{const a=map.get(r.athlete);if(a){a.medals++;a.gold+=r.medal==='Ouro'?1:0;a.points+=source.points[r.medal]||0;}}));return out.sort((a,b)=>(source.rankingMode==='manual'?((Number(a.rankPriority)||999999)-(Number(b.rankPriority)||999999)):source.rankingMode==='points'?b.points-a.points:b.medals-a.medals)||b.gold-a.gold||b.points-a.points||a.name.localeCompare(b.name));}
const mediaSvg=body=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
const mediaIcons={image:mediaSvg('<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="2"/><path d="m3 17 5-5 4 4 4-5 5 6"/>'),upload:mediaSvg('<path d="M12 16V4m-5 5 5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/>'),crop:mediaSvg('<path d="M6 2v14a2 2 0 0 0 2 2h14M2 6h14a2 2 0 0 1 2 2v14"/>'),trash:mediaSvg('<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/>')};
const mediaAccept='image/jpeg,image/png,image/webp,video/mp4,video/webm';
function mediaPreview(item){
 const instagram=C.instagramPost(item?.instagram);
 if(instagram&&!item.image&&!item.video){
  const cover=C.instagramCover(instagram);
  return `<a href="${esc(instagram)}" target="_blank" rel="noopener noreferrer">${cover?`<img src="${esc(cover)}" alt="Capa da publicação" referrerpolicy="no-referrer" onerror="this.hidden=true">`:''}Ver publicação no Instagram</a>`;
 }
 const video=C.video(item?.video);
 const sources=C.videoSources(video);
 if(video&&!sources.length)return '<small>Vídeo local indisponível neste navegador.</small>';
 return sources.length?`<video controls playsinline preload="metadata">${sources.map(source=>`<source src="${esc(source)}">`).join('')}</video>`:
  item?.image?`<img src="${C.image(item.image)}" alt="">`:'';
}
function addEventVideo(url){
 const source=C.video(url.trim());
 if(!source){$('editError').textContent='Informe um link HTTPS direto para MP4 ou WebM.';return;}
 editRecord.photos.push({video:source,title:''});
 $('eventVideoUrl').value='';
 $('editError').textContent='';
 renderPhotos();
}
function sizeEditor(value){
 return `<fieldset class="full size-editor"><legend>Tamanhos disponíveis</legend>
  <input type="hidden" name="variants" value="${esc(value)}">
  <div class="size-presets">
   <button type="button" data-size-preset="A0 A1 A2 A3 A4 A5">Kimono adulto</button>
   <button type="button" data-size-preset="M0 M1 M2 M3 M4">Kimono infantil</button>
   <button type="button" data-size-preset="PP P M G GG XGG">Vestuário</button>
  </div>
  <div class="size-entry"><input data-size-input maxlength="35" aria-label="Tamanho personalizado" placeholder="Adicionar um tamanho"><button type="button" data-size-add>Adicionar</button></div>
  <div class="size-chips" aria-label="Tamanhos cadastrados"></div>
  <small class="muted" data-size-status role="status"></small>
 </fieldset>`;
}
function bindSizeEditor(){
 const editor=$('fields').querySelector('.size-editor');
 const value=editor.querySelector('[name=variants]');
 const input=editor.querySelector('[data-size-input]');
 const chips=editor.querySelector('.size-chips');
 const status=editor.querySelector('[data-size-status]');
 let sizes=C.productSizes(value.value);
 function renderSizes(){
  value.value=sizes.join('\n');
  chips.innerHTML=sizes.map((size,index)=>`<button type="button" data-size-remove="${index}" aria-label="Remover tamanho ${esc(size)}">${esc(size)} <span aria-hidden="true">×</span></button>`).join('');
  status.textContent=sizes.length?sizes.length+' tamanhos disponíveis.':'Sem tamanhos cadastrados.';
 }
 function addSizes(values){sizes=C.productSizes([...sizes,...values]);renderSizes()}
 function addCustom(){
  if(!input.value.trim())return;
  addSizes([input.value]);
  input.value='';
  input.focus();
 }
 editor.addEventListener('click',event=>{
  const button=event.target.closest('button');
  if(!button)return;
  if(button.hasAttribute('data-size-add'))addCustom();
  if(button.dataset.sizePreset)addSizes(button.dataset.sizePreset.split(' '));
  if(button.hasAttribute('data-size-remove')){
   sizes.splice(Number(button.dataset.sizeRemove),1);
   renderSizes();
   input.focus();
  }
 });
 input.addEventListener('keydown',event=>{
  if(event.key==='Enter'){event.preventDefault();addCustom()}
 });
 renderSizes();
}
function field(f,value=''){const [key,label,type='text',opts]=f;if(type==='sizes')return sizeEditor(value);let input;if(type==='checkbox')input=`<input type="checkbox" name="${key}" ${value?'checked':''}>`;else if(type==='select')input=`<select name="${key}">${(key==='belt'&&value&&!opts.includes(value)?[...opts,value]:opts).map(o=>`<option ${o===value?'selected':''}>${esc(o)}</option>`).join('')}</select>`;else if(type==='textarea')input=`<textarea name="${key}">${esc(value)}</textarea>`;else if(type==='video')return `<div class="full media-control">
  <div class="media-heading"><span>V\u00eddeo</span></div>
  <label>Selecionar v\u00eddeo do computador<input type="file" id="galleryVideoUpload" accept="video/mp4,video/webm"></label>
  <small>MP4 ou WebM \u00b7 at\u00e9 20 MB por arquivo</small>
  <label>Link de vídeo MP4 ou WebM (opcional)<input type="text" inputmode="url" name="${key}" value="${esc((editRecord.videoFromFile||value.startsWith('data:video/'))?'':value)}"></label>
  ${(editRecord.videoFromFile||value.startsWith('data:video/'))?`<input type="hidden" name="uploadedVideo" value="${esc(value)}"><button type="button" id="removeUploadedVideo">Remover v\u00eddeo enviado</button>`:''}
 </div>`;else if(type==='image')return `<div class="full media-control"><div class="media-heading"><span>${esc(label)}</span><small>${['athletes','teachers'].includes(page)?'RETRATO 3:4':'FORMATO LIVRE'}</small></div><input name="${key}" type="hidden" value="${esc(value)}"><div class="media-upload" data-drop="${key}"><div class="media-thumb ${value?'has-photo':''}"><img src="${C.image(value)}" alt="Prévia da foto"><span class="media-empty">${mediaIcons.image}<small>Sem foto</small></span></div><div class="media-main"><input id="upload-${key}" class="media-file" type="file" data-upload="${key}" accept="image/jpeg,image/png,image/webp"><label for="upload-${key}" class="media-pick">${mediaIcons.upload}<span><b>Selecionar imagem</b><small>ou arraste e solte aqui</small></span></label><div class="media-actions"><button type="button" data-crop-existing="${key}" ${value?'':'disabled'}>${mediaIcons.crop} Ajustar foto</button><button type="button" data-clear-image="${key}" ${value?'':'disabled'}>${mediaIcons.trash} Remover</button></div><small class="media-status" data-upload-status="${key}">${value?'Imagem disponível':'JPEG, PNG ou WebP · até 5 MB'}</small></div></div></div>`;else input=`<input type="${type}" name="${key}" value="${esc(value)}" ${type==='number'?'min="0" max="1000000" step="1"':''}>`;return `<label class="${type==='image'||type==='textarea'||type==='checkbox'?'full':''}">${esc(label)}${input}</label>`;}
const glyphs={
 overview:mediaSvg('<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>'),
 athletes:mediaSvg('<circle cx="12" cy="8" r="3"/><path d="M5 21v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2"/>'),
 teachers:mediaSvg('<path d="m2 9 10-5 10 5-10 5zm5 2.5V17c3 2 7 2 10 0v-5.5M22 9v7"/>'),
 championships:mediaSvg('<path d="M7 4h10v6a5 5 0 0 1-10 0zm0 2H3v2a4 4 0 0 0 4 4m10-6h4v2a4 4 0 0 1-4 4m-5 3v5m-4 0h8"/>'),
 ranking:mediaSvg('<path d="M3 20h18M5 20v-6h4v6m2 0V5h4v15m2 0V10h4v10"/>'),
 gallery:mediaIcons.image,
 news:mediaSvg('<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 8h8m-8 4h8m-8 4h5"/>'),
 products:mediaSvg('<path d="M4 8h16l1 13H3L4 8zm4 0V6a4 4 0 0 1 8 0v2"/>'),
 contact:mediaSvg('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/>'),
 history:mediaSvg('<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>')
};
const navigationGroups=[
 ['', ['overview']],
 ['Equipa',['athletes','teachers','championships','ranking']],
 ['Conteúdo',['news','gallery','products','contact']],
 ['Publicação',['history']]
];
const menuToggle=$('menuToggle');
const side=menuToggle.closest('.side');
function setMenuOpen(open){
 side.classList.toggle('menu-open',open);
 menuToggle.setAttribute('aria-expanded',String(open));
}
menuToggle.addEventListener('click',()=>setMenuOpen(menuToggle.getAttribute('aria-expanded')!=='true'));
side.addEventListener('keydown',event=>{
 if(event.key==='Escape'&&menuToggle.getAttribute('aria-expanded')==='true'){
  setMenuOpen(false);
  menuToggle.focus();
 }
});
function nav(){
 $('nav').innerHTML=navigationGroups.map(([label,keys])=>`<div class="nav-group">${label?`<p>${label}</p>`:''}
  ${keys.map(key=>`<button type="button" data-page="${key}" class="${page===key?'active':''}" ${page===key?'aria-current="page"':''}>
    <span class="nav-icon" aria-hidden="true">${glyphs[key]}</span><span>${sections[key]}</span>
  </button>`).join('')}
 </div>`).join('');
 $('title').textContent=sections[page];
 $('crumb').textContent=sections[page];
 enhanceStaticButtons();
}

function render(){nav();const el=$('content'); if(page==='overview'){const medals=data.championships.reduce((n,c)=>n+c.results.length,0);el.innerHTML=`<div class="welcome admin-welcome"><div><h2>Visão da academia</h2><p>Acompanhe a equipa e faça a gestão do conteúdo do site.</p></div><span class="pill">Revisão ${revision}</span></div><div class="stats">${[['Alunos',data.athletes.length,'athletes'],['Professores',data.teachers.length,'teachers'],['Campeonatos',data.championships.length,'championships'],['Medalhas',medals,'ranking']].map(([k,n,p])=>`<button class="stat" data-go="${p}"><span class="metric-icon">${glyphs[p]}</span><small>${k}</small><b>${n}</b><span class="metric-link">Gerenciar ↗</span></button>`).join('')}</div><div class="dash-grid"><div class="panel"><div class="panel-heading"><div><span class="overline">DESEMPENHO</span><h2>Líderes do ranking</h2></div><button data-go="ranking">Ver ranking ↗</button></div>${stats().filter(a=>!a.rankHidden).slice(0,4).map((a,i)=>`<div class="leader-row"><span class="position ${i===0?'gold':''}">${String(i+1).padStart(2,'0')}</span><img src="${C.image(a.photo)}" alt=""><div><strong>${esc(a.name)}</strong><small>${esc(a.belt)} · ${a.medals} medalhas</small></div><b>${a.points} <small>pts</small></b></div>`).join('')||'<p class="empty">Nenhum atleta classificado.</p>'}</div><div class="panel"><span class="overline">CONTEÚDO</span><h2>Acesso rápido</h2><div class="quick-grid">${[['athletes','Novo aluno'],['championships','Novo campeonato'],['gallery','Adicionar à galeria'],['news','Nova notícia'],['products','Novo produto'],['contact','Editar contactos']].map(([k,l])=>`<button data-create="${k}"><span>${glyphs[k]}</span>${l}<small>＋</small></button>`).join('')}</div><div class="section"><small>${C.configured?'Conexão à nuvem configurada':'Ambiente local · sem autenticação real'}</small><p>${dirty?'Rascunho com alterações':'Nenhuma alteração pendente'}</p></div></div></div>`;return;}
if(page==='ranking'){el.innerHTML=`<div class="panel"><h2>Critério de classificação</h2><div class="fields section"><label>Ordenação<select id="rankMode"><option value="medals">Total de medalhas</option><option value="points">Pontuação</option><option value="manual">Posição manual do aluno</option></select></label>${['Ouro','Prata','Bronze'].map(k=>`<label>${k} · pontos<input data-points="${k}" type="number" min="0" max="10000" step="1" value="${data.points[k]}"></label>`).join('')}</div></div><div class="panel"><h2>Classificação atual</h2><div id="rankList"></div></div>`;$('rankMode').value=data.rankingMode;$('rankMode').onchange=e=>{data.rankingMode=e.target.value;change();rankList()};el.querySelectorAll('[data-points]').forEach(x=>x.onchange=()=>{data.points[x.dataset.points]=Math.round(Math.max(0,Math.min(10000,Number(x.value)||0)));x.value=data.points[x.dataset.points];change();rankList()});rankList();return;}
if(page==='history'){el.innerHTML='<div class="panel"><h2>Histórico de publicação</h2><p id="historyList" class="muted">'+(C.configured?'Consultando...':'O histórico de versões fica disponível após conectar a nuvem.')+'</p></div>';if(C.configured)loadHistory();return;}
if(page==='contact'){
 el.innerHTML=`<form id="settings" class="panel">
  <div class="fields">${def.contact.map(item=>field(item,data.contact[item[0]])).join('')}</div>
  <div class="section actions">
   <button class="primary">Salvar no rascunho</button>
   <a class="btn" id="contactWhatsAppPreview" target="_blank" rel="noopener noreferrer" hidden>Testar link do WhatsApp</a>
  </div>
 </form>`;
 const form=$('settings');
 const instagram=form.elements.instagram;
 const whatsapp=form.elements.whatsapp;
 const preview=$('contactWhatsAppPreview');
 function updateWhatsApp(){
  const url=C.whatsappLink(whatsapp.value);
  preview.hidden=!url;
  if(url)preview.href=url;
  else preview.removeAttribute('href');
 }
 whatsapp.oninput=()=>{whatsapp.setCustomValidity('');updateWhatsApp()};
 instagram.oninput=()=>instagram.setCustomValidity('');
 updateWhatsApp();
 form.onsubmit=event=>{
  event.preventDefault();
  const settings=Object.fromEntries(new FormData(form));
  if(settings.whatsapp.trim()){
   const number=C.whatsappNumber(settings.whatsapp);
   if(!number){
    whatsapp.setCustomValidity('Informe um número válido com indicativo do país ou um link do WhatsApp.');
    whatsapp.reportValidity();
    return;
   }
   settings.whatsapp='+'+number;
   whatsapp.value=settings.whatsapp;
  }else settings.whatsapp='';
  if(settings.instagram.trim()){
   const handle=C.instagramProfile(settings.instagram);
   if(!handle){
    instagram.setCustomValidity('Informe um nome de utilizador ou um link de perfil do Instagram.');
    instagram.reportValidity();
    return;
   }
   settings.instagram=handle;
   instagram.value=handle;
  }
  data.contact=settings;
  updateWhatsApp();
  change();
 };
 return;
}

const master=data.master;
el.innerHTML=`${page==='teachers'?`<section class="panel master-settings"><div><h2>Mestre da Academia</h2><p>${master.name?esc(master.name):'Perfil por preencher'}</p></div><button type="button" data-master>${withIcon('edit','Editar mestre')}</button></section>`:''}<div class="list-head"><div><h2>Registros</h2><small id="recordCount"></small>${page==='products'?'<p>Os pedidos usam o WhatsApp cadastrado em Fale conosco.</p>':page==='news'?'<p>O site abre no mês atual. Os visitantes podem consultar meses e anos anteriores.</p>':''}</div><div class="toolbar"><input id="search" placeholder="Pesquisar registros…" aria-label="Pesquisar"><button class="primary" data-add>${withIcon('add','Adicionar')}</button></div></div><div class="list" id="list"></div>`;$('search').oninput=list;list();}
function rankList(){const el=$('rankList');el.innerHTML=['Masculino','Feminino'].map(g=>`<section class="admin-rank-section"><h3>Ranking ${g.toLowerCase()}</h3><div class="admin-rank-grid">${[null,'Ouro','Prata','Bronze'].map(m=>`<div class="admin-rank-panel"><h4>${m?'Medalhas de '+m.toLowerCase():'Geral'}</h4>${C.ranking(data,g,m).map((a,i)=>`<div class="rankrow"><b>#${i+1}</b><strong>${esc(a.name)}</strong><span>${m?a.medalCounts[m]+' med.':a.totalMedals+' med.'}</span><span>${m?'':a.points+' pts'}</span></div>`).join('')||'<p class="empty">Sem classificação.</p>'}</div>`).join('')}</div></section>`).join('')+`<p class="muted">${data.athletes.filter(a=>a.gender==='Não definido').length} aluno(s) sem categoria definida.</p>`;}

function list(){$('recordCount').textContent=data[page].length+' registros';const q=($('search')?.value||'').toLowerCase();$('list').innerHTML=data[page].filter(a=>String(a.name||a.title||a.caption||'Mídia sem título').toLowerCase().includes(q)).map(a=>`<article class="item">${page==='gallery'?mediaPreview(a):a.photo?`<img src="${C.image(a.photo)}" alt="">`:''}<div class="desc"><strong>${esc(a.name||a.title||(page==='gallery'?'Mídia sem título':'Sem nome'))}</strong><small>${esc(page==='championships'?[a.date,a.results.length?`${a.results.length} medalha(s)`:''].filter(Boolean).join(' \u00b7 '):a.belt||a.caption||(page==='news'?a.date:page==='products'?[a.currency,a.price,a.hidden?'Oculto':''].filter(Boolean).join(' · '):''))}</small>${page==='athletes'?`<span class="record-tag">${(a.gender||'Não definido')+' · '+(a.rankHidden?'Fora do ranking':a.gender==='Não definido'?'Sem categoria':'No ranking')}</span>`:''}</div><div class="actions"><button data-edit="${esc(a.id)}">${withIcon('edit','Editar')}</button><button class="danger" data-delete="${esc(a.id)}">${withIcon('trash','Excluir')}</button></div></article>`).join('')||'<p class="empty">Nenhum registro encontrado.</p>';}
async function loadHistory(){const {data:rows,error}=await sb.from('site_history').select('revision,published_at').order('revision',{ascending:false}).limit(30);if(!$('historyList'))return;$('historyList').innerHTML=error?esc(error.message):rows.map(r=>`<div class="rankrow"><b>#${r.revision}</b><span>${esc(new Date(r.published_at).toLocaleString('pt-BR'))}</span></div>`).join('')||'Nenhuma publicação.';}
function moveInstagramLink(fields){
 const link=C.instagramPost(fields.video.value);
 if(!link)return true;
 const current=fields.instagram.value.trim();
 if(current&&C.instagramPost(current)!==link){
  $('editError').textContent='Há dois links diferentes do Instagram. Mantenha o link desejado no campo Instagram e limpe o campo de vídeo.';
  return false;
 }
 fields.instagram.value=link;
 fields.video.value='';
 $('editError').textContent='';
 return true;
}
function openEditor(id,type=page){editType=type;editId=id;editRecord=type==='master'?C.clone(data.master):id?C.clone(data[page].find(x=>x.id===id)):{id:uid(),results:[],photos:[]};previewBack=false;$('editorTitle').textContent=(id?'Editar · ':'Adicionar · ')+ (type==='master'?'Mestre da Academia':sections[page]);$('editor').classList.toggle('has-preview',['athletes','teachers','gallery','championships','news','products','master'].includes(type));$('fields').innerHTML=def[type].map(f=>field(f,editRecord[f[0]]??(f[2]==='number'?0:''))).join('');$('extra').innerHTML='';$('editError').textContent='';if(page==='gallery')$('extra').innerHTML='<p class="muted">Cole o link direto do Instagram para carregar a capa. Você também pode enviar uma imagem de capa personalizada.</p>';if(page==='products'||page==='news')setupAdditionalPhotos();if(page==='athletes'){studentResults=data.championships.flatMap(c=>c.results.filter(r=>r.athlete===editRecord.id).map(r=>({event:c.id,medal:r.medal})));$('extra').innerHTML='<div class="section"><h3>Histórico de medalhas</h3><div id="studentResults"></div><button type="button" id="addStudentResult">＋ Registrar medalha</button></div>';$('addStudentResult').onclick=()=>{if(!data.championships.length){$('editError').textContent='Cadastre um campeonato primeiro.';return;}studentResults.push({event:data.championships[0].id,medal:'Ouro'});renderStudentResults();updatePreview()};renderStudentResults();}if(page==='championships'){$('extra').innerHTML='<div class="section"><h3>Medalhas da equipe</h3><div id="results"></div><button type="button" id="addResult">+ Medalha</button></div><div class="section"><h3>Galeria do Campeonato</h3><div id="eventPhotos"></div><label>Selecionar foto ou v\u00eddeo do computador<input type="file" id="eventUpload" accept="'+mediaAccept+'"></label><label>Link de vídeo MP4 ou WebM (opcional)<input type="url" id="eventVideoUrl"></label><button type="button" id="addEventVideo">Adicionar v\u00eddeo por link</button></div>';$('addResult').onclick=()=>{if(!data.athletes.length){$('editError').textContent='Cadastre um aluno primeiro.';return;}editRecord.results.push({athlete:data.athletes[0].id,medal:'Ouro'});renderResults()};$('addEventVideo').onclick=()=>addEventVideo($('eventVideoUrl').value);
$('eventUpload').onchange=async e=>{
 const [file]=e.target.files;
 if(!file)return;
 e.target.value='';
 const record=editRecord;
 if(file.type.startsWith('video/')){
  await uploading(async()=>{
   const url=await uploadWithProgress(file);
   if(editRecord===record&&$('editor').open)addEventVideo(url);
  });
 }else{
  await openCrop(file,'event',url=>{record.photos.push({image:url,title:''});renderPhotos()});
 }
};renderResults();renderPhotos();}$('fields').querySelectorAll('[data-upload]').forEach(el=>el.onchange=async()=>{const file=el.files[0];if(!file)return;el.value='';await openCrop(file,editType,url=>setPhoto(el.dataset.upload,url))});$('fields').querySelectorAll('[data-drop]').forEach(zone=>{zone.ondragover=e=>{e.preventDefault();zone.classList.add('drag-active')};zone.ondragleave=e=>{if(!zone.contains(e.relatedTarget))zone.classList.remove('drag-active')};zone.ondrop=async e=>{e.preventDefault();zone.classList.remove('drag-active');const file=e.dataTransfer.files[0];if(file)await openCrop(file,editType,url=>setPhoto(zone.dataset.drop,url))}});$('fields').querySelectorAll('[data-crop-existing]').forEach(el=>el.onclick=()=>{const value=$('editForm').elements[el.dataset.cropExisting].value;if(!value){$('editError').textContent='Selecione uma imagem primeiro.';return;}openCrop(value,editType,url=>setPhoto(el.dataset.cropExisting,url))});$('fields').querySelectorAll('[data-clear-image]').forEach(el=>el.onclick=()=>setPhoto(el.dataset.clearImage,''));if(page==='gallery'){
 const fields=$('editForm').elements;
 moveInstagramLink(fields);
 fields.video.onchange=()=>{moveInstagramLink(fields);updatePreview()};
 let uploadedVideo=fields.uploadedVideo;
 const captureCover=document.createElement('button');
 captureCover.type='button';
 captureCover.id='captureGalleryCover';
 captureCover.textContent='Usar quadro do vídeo como capa';
 fields.video.closest('.media-control').append(captureCover);
 captureCover.onclick=async()=>{
  if(mediaUploadBusy||crop.open||!moveInstagramLink(fields))return;
  if(!C.instagramPost(fields.instagram.value)){
   $('editError').textContent='Adicione primeiro o link da publicação do Instagram.';
   return;
  }
  const [source]=C.videoSources(fields.video.value.trim()||uploadedVideo?.value);
  if(!source){$('editError').textContent='O link do Instagram já pode ser salvo. Para extrair um quadro, envie o vídeo original ou adicione uma imagem de capa.';return;}
  const record=editRecord;
  captureCover.disabled=true;
  try{
   const frame=await captureGalleryFrame(source);
   if(editRecord===record&&$('editor').open)await openCrop(frame,'instagram-cover',url=>setPhoto('image',url));
  }catch(error){
   if(editRecord===record&&$('editor').open)$('editError').textContent=error.message||'Não foi possível criar a capa.';
  }finally{captureCover.disabled=false;}
 };

 const removeVideo=document.createElement('button');
 removeVideo.type='button';
 removeVideo.id='removeUploadedVideo';
 removeVideo.textContent='Remover v\u00eddeo enviado';
 if(!$('removeUploadedVideo')){
  removeVideo.hidden=true;
  fields.video.closest('.media-control').append(removeVideo);
 }
 $('removeUploadedVideo').onclick=()=>{
  if(uploadedVideo)uploadedVideo.value='';
  $('removeUploadedVideo').hidden=true;
  updatePreview();
 };
 $('galleryVideoUpload').onchange=async e=>{
  const [file]=e.target.files;
  if(!file)return;
  e.target.value='';
  if(!['video/mp4','video/webm'].includes(file.type)){$('editError').textContent='Use MP4 ou WebM.';return;}
  const record=editRecord;
  await uploading(async()=>{
   const url=await uploadWithProgress(file);
   if(editRecord!==record||!$('editor').open)return;
   if(!uploadedVideo){
    uploadedVideo=document.createElement('input');
    uploadedVideo.type='hidden';
    uploadedVideo.name='uploadedVideo';
    $('editForm').append(uploadedVideo);
   }
   fields.video.value='';
   uploadedVideo.value=url;
   $('removeUploadedVideo').hidden=false;
   updatePreview();
  });
 };
}$('editForm').oninput=updatePreview;updatePreview();$('editor').showModal();if(editType==='products')bindSizeEditor();}
let studentResults=[];
function renderStudentResults(){const el=$('studentResults');if(!el)return;el.innerHTML=studentResults.map((r,i)=>`<div class="result"><select aria-label="Campeonato" data-student-event="${i}">${data.championships.map(c=>`<option value="${esc(c.id)}" ${c.id===r.event?'selected':''}>${esc(c.name)}</option>`).join('')}</select><select aria-label="Medalha" data-student-medal="${i}">${['Ouro','Prata','Bronze'].map(m=>`<option ${m===r.medal?'selected':''}>${m}</option>`).join('')}</select><button type="button" class="danger" data-student-remove="${i}" aria-label="Remover medalha">×</button></div>`).join('')||'<p class="muted">Nenhuma medalha cadastrada.</p>';el.querySelectorAll('[data-student-event]').forEach(x=>x.onchange=()=>{studentResults[+x.dataset.studentEvent].event=x.value;updatePreview()});el.querySelectorAll('[data-student-medal]').forEach(x=>x.onchange=()=>{studentResults[+x.dataset.studentMedal].medal=x.value;updatePreview()});el.querySelectorAll('[data-student-remove]').forEach(x=>x.onclick=()=>{studentResults.splice(+x.dataset.studentRemove,1);renderStudentResults();updatePreview()});}
function applyStudentResults(target,id){for(const c of target.championships){c.results=c.results.filter(r=>r.athlete!==id);for(const r of studentResults.filter(r=>r.event===c.id))c.results.push({athlete:id,medal:r.medal});}}
function previewSource(form){const source=C.clone(data);if(editType!=='athletes')return source;const record={...editRecord,name:String(form.get('name')||''),rankPriority:Number(form.get('rankPriority'))||0,rankHidden:form.has('rankHidden'),gender:String(form.get('gender')||'Não definido')};source.athletes=source.athletes.filter(a=>a.id!==record.id);source.athletes.push(record);applyStudentResults(source,record.id);return source;}

function setPhoto(key,url){const hidden=$('editForm').elements[key];hidden.value=url;if(editType==='gallery'&&url&&!C.instagramPost($('editForm').elements.instagram?.value)){const fields=$('editForm').elements;fields.video.value='';if(fields.uploadedVideo)fields.uploadedVideo.value='';const removeVideo=$('removeUploadedVideo');if(removeVideo)removeVideo.hidden=true;}const zone=hidden.closest('.media-control');zone.querySelector('img').src=C.image(url);zone.querySelector('.media-thumb').classList.toggle('has-photo',Boolean(url));zone.querySelector('[data-upload-status]').textContent=url?'Imagem atualizada · pronta para salvar':'JPEG, PNG ou WebP · até 5 MB';zone.querySelectorAll('[data-crop-existing],[data-clear-image]').forEach(b=>b.disabled=!url);$('editError').textContent='';updatePreview();}
function updatePreview(){const el=$('cardPreview');if(!el||!editRecord)return;const f=new FormData($('editForm')), v=k=>esc(f.get(k)||'—');const photo=C.image(f.get(editType==='gallery'?'image':'photo'));if(editType==='gallery'){const capture=$('captureGalleryCover');if(capture)capture.hidden=!C.videoSources(f.get('video')||f.get('uploadedVideo')).length;el.innerHTML=`<div class="preview-gallery">${mediaPreview({image:f.get('image'),video:f.get('video')||f.get('uploadedVideo'),instagram:f.get('instagram')})}${f.get('title')?`<h3>${esc(f.get('title'))}</h3>`:''}${f.get('caption')?`<p>${esc(f.get('caption'))}</p>`:''}</div>`;return;}if(editType==='championships'){el.innerHTML=`<div class="preview-gallery">${mediaPreview(editRecord.photos[0])}<h3>${v('name')}</h3><p>${v('date')} · ${v('city')}</p><p>${editRecord.results.length} medalhas · ${editRecord.photos.length} itens na galeria</p></div>`;return;}if(editType==='master'){
 el.innerHTML=`<div class="preview-gallery">${f.get('photo')?`<img src="${photo}" alt="">`:''}<h3>${v('name')}</h3><p>${v('belt')}</p><p>${v('bio')}</p></div>`;
 return;
}if(editType==='news'||editType==='products'){
 const news=editType==='news';
 el.innerHTML=`<div class="preview-gallery">${f.get('photo')?`<img src="${photo}" alt="">`:''}<h3>${v(news?'title':'name')}</h3><p>${news?v('date'):v('currency')+' '+v('price')}</p><p>${v(news?'body':'description')}</p></div>`;
 return;
}const teacher=editType==='teachers';const source=previewSource(f);const a=stats(source).find(a=>a.id===editRecord.id)||{medals:0,gold:0,points:0};const pos=Coimbra.ranking(source,String(f.get('gender')||'Não definido')).filter(a=>a.gender!=='Não definido').findIndex(a=>a.id===editRecord.id)+1;const rows=teacher?[['Especialidade',v('speciality')],['Turmas',previewBack?v('classes'):esc(String(f.get('classes')||'—').split('/')[0])],['Agenda',previewBack?v('schedule'):esc(String(f.get('schedule')||'—').split('·')[0])],...(previewBack?[['Modalidade',v('mode')]]:[])]:[['Categoria',v('gender')],['Medalhas',a.medals],['Ouros',a.gold],['Pontos',a.points]];if(!teacher&&previewBack){const comps=source.championships.filter(c=>c.results.some(r=>r.athlete===editRecord.id)).sort((a,b)=>b.date.localeCompare(a.date));rows.push(['Último campeonato',esc(comps[0]?.name||'—')],['Campeonatos',comps.length]);}el.innerHTML=`<article class="preview-card ${!teacher&&pos===1&&!f.has('rankHidden')?'leader-preview':''}"><div class="preview-head"><span>${teacher?'COACH CARD':'ATHLETE CARD'}</span><b>${teacher?'BC':f.has('rankHidden')?'—':pos?'#'+String(pos).padStart(2,'0'):'NOVO'}</b></div>${previewBack?'<h3>Perfil</h3>':`<img src="${photo}" alt=""><h3>${v('name')}</h3><p>${v('belt')} · ${v(teacher?'speciality':'category')}</p>`}<div class="preview-stats">${rows.map(([k,n])=>`<div><small>${k}</small><strong>${n}</strong></div>`).join('')}</div></article><button type="button" id="flipPreview">${previewBack?'Ver frente':'Ver verso'} ↻</button>`;$('flipPreview').onclick=()=>{previewBack=!previewBack;updatePreview()};}
async function captureGalleryFrame(source){
 const video=document.createElement('video');
 video.crossOrigin='anonymous';
 video.muted=true;
 video.preload='auto';
 let timer;
 try{
  await new Promise((resolve,reject)=>{
   timer=setTimeout(()=>reject(Error('Não foi possível carregar o vídeo para criar a capa.')),10000);
   video.addEventListener('error',()=>reject(Error('O vídeo não pôde ser lido. Envie uma imagem de capa.')),{once:true});
   video.addEventListener('loadedmetadata',()=>{
    if(Number.isFinite(video.duration)&&video.duration>0){
     video.addEventListener('seeked',resolve,{once:true});
     video.currentTime=Math.min(.5,video.duration/2);
    }else video.addEventListener('loadeddata',resolve,{once:true});
   },{once:true});
   video.src=source;
  });
  if(!video.videoWidth||!video.videoHeight)throw Error('Este ficheiro não contém imagem de vídeo.');
  const image=document.createElement('canvas');
  const scale=Math.min(1,1200/Math.max(video.videoWidth,video.videoHeight));
  image.width=Math.max(1,Math.round(video.videoWidth*scale));
  image.height=Math.max(1,Math.round(video.videoHeight*scale));
  image.getContext('2d').drawImage(video,0,0,image.width,image.height);
  const blob=await new Promise((resolve,reject)=>{
   image.toBlob(frame=>frame?resolve(frame):reject(Error('Não foi possível criar a capa do vídeo.')),'image/jpeg',.9);
  });
  return new File([blob],'capa-video.jpg',{type:'image/jpeg'});
 }finally{
  clearTimeout(timer);
  video.removeAttribute('src');
  video.load();
 }
}
let cropImage=null,cropCallback=null,cropAngle=0,cropBusy=false,cropDrag=null,cropObjectUrl=null;
const crop=$('cropDialog'), canvas=$('cropCanvas'), cx=canvas.getContext('2d');
function drawCrop(){if(!cropImage)return;const angle=cropAngle*Math.PI/180, swapped=Math.abs(cropAngle%180)===90;const iw=cropImage.naturalWidth,ih=cropImage.naturalHeight;const ratio=$('cropRatio').value==='original'?[swapped?ih:iw,swapped?iw:ih]:$('cropRatio').value.split(':').map(Number);const factor=Math.min(1,1200/Math.max(...ratio));if($('cropRatio').value==='original'){canvas.width=Math.max(1,Math.round(ratio[0]*factor));canvas.height=Math.max(1,Math.round(ratio[1]*factor));}else{canvas.width=720;canvas.height=Math.round(720*ratio[1]/ratio[0]);}const scale=Math.max(canvas.width/(swapped?ih:iw),canvas.height/(swapped?iw:ih))*Number($('cropZoom').value);const dw=(swapped?ih:iw)*scale,dh=(swapped?iw:ih)*scale;cx.fillStyle='#20242b';cx.fillRect(0,0,canvas.width,canvas.height);cx.save();cx.translate(canvas.width/2+(dw-canvas.width)/2*Number($('cropX').value)/100,canvas.height/2+(dh-canvas.height)/2*Number($('cropY').value)/100);cx.rotate(angle);cx.filter=`brightness(${$('cropBrightness').value}%) contrast(${$('cropContrast').value}%)`;cx.drawImage(cropImage,-iw*scale/2,-ih*scale/2,iw*scale,ih*scale);cx.restore();}
async function openCrop(file,kind,callback){if(crop.open||cropBusy)return;try{if(file instanceof File&&(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>5*1024*1024))throw Error('Envie JPEG, PNG ou WebP de até 5 MB.');if(cropObjectUrl)URL.revokeObjectURL(cropObjectUrl);cropObjectUrl=file instanceof File?URL.createObjectURL(file):null;const im=new Image();if(typeof file==='string'&&file.startsWith('https:'))im.crossOrigin='anonymous';im.src=cropObjectUrl||file;await im.decode();cropImage=im;cropCallback=callback;cropAngle=0;const portrait=['athletes','teachers'].includes(kind);$('cropRatio').disabled=portrait;$('cropRatio').value=portrait?'3:4':kind==='instagram-cover'?'1:1':'original';$('cropRatioHelp').textContent=portrait?'Formato fixo do card: 3:4.':'Proporção original ou recorte personalizado.';for(const [id,value] of [['cropZoom',1],['cropX',0],['cropY',0],['cropBrightness',100],['cropContrast',100]])$(id).value=value;$('cropError').textContent='';drawCrop();crop.showModal();}catch(e){$('editError').textContent=e.message||'Não foi possível abrir a imagem.';}}
for(const id of ['cropRatio','cropZoom','cropX','cropY','cropBrightness','cropContrast'])$(id).oninput=drawCrop;
$('rotateCrop').onclick=()=>{cropAngle=(cropAngle+90)%360;drawCrop()};$('resetCrop').onclick=()=>{cropAngle=0;for(const [id,v] of [['cropZoom',1],['cropX',0],['cropY',0],['cropBrightness',100],['cropContrast',100]])$(id).value=v;drawCrop()};
canvas.onpointerdown=e=>{cropDrag={x:e.clientX,y:e.clientY,px:Number($('cropX').value),py:Number($('cropY').value)};canvas.setPointerCapture(e.pointerId)};canvas.onpointermove=e=>{if(!cropDrag)return;$('cropX').value=Math.max(-100,Math.min(100,cropDrag.px+(e.clientX-cropDrag.x)/canvas.clientWidth*200));$('cropY').value=Math.max(-100,Math.min(100,cropDrag.py+(e.clientY-cropDrag.y)/canvas.clientHeight*200));drawCrop()};canvas.onpointerup=canvas.onpointercancel=()=>cropDrag=null;
$('cancelCrop').onclick=()=>{if(!cropBusy)crop.close()};crop.oncancel=e=>{if(cropBusy)e.preventDefault()};crop.onclose=()=>{if(cropObjectUrl)URL.revokeObjectURL(cropObjectUrl);cropObjectUrl=null;cropImage=null;cropCallback=null;};$('applyCrop').onclick=async()=>{if(cropBusy||!cropImage)return;cropBusy=true;$('applyCrop').disabled=$('cancelCrop').disabled=true;try{const blob=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('Não foi possível exportar a imagem.')),'image/png'));const url=await C.upload(new File([blob],'coimbra.png',{type:'image/png'}));await cropCallback(url);crop.close();updatePreview()}catch(e){$('cropError').textContent=e.message||'Falha ao salvar a imagem.'}finally{cropBusy=false;$('applyCrop').disabled=$('cancelCrop').disabled=false}};

function uploadWithProgress(file){
 return C.upload(file,{onProgress:(sent,total)=>{
  if(total)$('editError').textContent=`A enviar arquivo: ${Math.round(sent/total*100)}%.`;
 }});
}
let mediaUploadBusy=false;
async function uploading(fn){
 if(mediaUploadBusy)return;
 mediaUploadBusy=true;
 const submit=$('editForm').querySelector('[type=submit]');
 submit.disabled=true;
 $('close').disabled=$('cancel').disabled=true;
 $('editError').textContent='A enviar arquivo…';
 try{
  await fn();
  $('editError').textContent='';
 }catch(error){
  $('editError').textContent=error.message||'Falha no envio.';
 }finally{
  mediaUploadBusy=false;
  submit.disabled=false;
  $('close').disabled=$('cancel').disabled=false;
 }
}
$('editor').addEventListener('cancel',event=>{if(mediaUploadBusy)event.preventDefault()});
function renderResults(){$('results').innerHTML=editRecord.results.map((r,i)=>`<div class="result"><select aria-label="Atleta" data-result="${i}" data-key="athlete">${data.athletes.map(a=>`<option value="${esc(a.id)}" ${a.id===r.athlete?'selected':''}>${esc(a.name)}</option>`).join('')}</select><select aria-label="Medalha" data-result="${i}" data-key="medal">${['Ouro','Prata','Bronze'].map(m=>`<option ${r.medal===m?'selected':''}>${m}</option>`).join('')}</select><button type="button" data-remove-result="${i}">×</button></div>`).join('');$('results').querySelectorAll('[data-result]').forEach(e=>e.onchange=()=>editRecord.results[Number(e.dataset.result)][e.dataset.key]=e.value);$('results').querySelectorAll('[data-remove-result]').forEach(e=>e.onclick=()=>{editRecord.results.splice(Number(e.dataset.removeResult),1);renderResults();updatePreview()});updatePreview();}
function renderPhotos(){
 const host=$('eventPhotos');
 host.innerHTML=editRecord.photos.map((item,index)=>`<div class="photo-row">
  <label>${mediaPreview(item)}<input aria-label="Legenda" data-photo-title="${index}" value="${esc(item.title)}"></label>
  <div class="actions">
   ${C.video(item.video)?'':`<button type="button" data-edit-photo="${index}">${withIcon('edit','Ajustar foto')}</button>`}
   <label class="replace-media">Substituir arquivo<input data-replace-media="${index}" type="file" accept="${mediaAccept}"></label>
   <button class="danger" type="button" data-remove-photo="${index}">${withIcon('trash','Remover')}</button>
  </div></div>`).join('');
 host.querySelectorAll('[data-photo-title]').forEach(input=>input.oninput=()=>{
  editRecord.photos[Number(input.dataset.photoTitle)].title=input.value;
 });
 host.querySelectorAll('[data-edit-photo]').forEach(button=>button.onclick=()=>{
  const item=editRecord.photos[Number(button.dataset.editPhoto)];
  openCrop(item.image,'event',url=>{item.image=url;renderPhotos()});
 });
 host.querySelectorAll('[data-replace-media]').forEach(input=>input.onchange=async()=>{
  const [file]=input.files;
  if(!file)return;
  input.value='';
  const record=editRecord,item=record.photos[Number(input.dataset.replaceMedia)];
  const replace=(key,url)=>{
   if(editRecord!==record||!$('editor').open||!record.photos.includes(item))return;
   delete item.image;
   delete item.video;
   item[key]=url;
   renderPhotos();
  };
  if(file.type.startsWith('video/'))await uploading(async()=>replace('video',await uploadWithProgress(file)));
  else await openCrop(file,'event',url=>replace('image',url));
 });
 host.querySelectorAll('[data-remove-photo]').forEach(button=>button.onclick=()=>{
  editRecord.photos.splice(Number(button.dataset.removePhoto),1);
  renderPhotos();
 });
 updatePreview();
}
function setupAdditionalPhotos(){
 const record=editRecord;
 record.photos=Array.isArray(record.photos)?record.photos.filter(item=>typeof item?.image==='string'&&item.image):[];
 $('extra').innerHTML=`<div class="section media-control">
  <div class="media-heading"><span>Fotos adicionais</span></div>
  <p class="muted">A foto principal é usada como capa. As fotos adicionais aparecem junto ao conteúdo.</p>
  <label>Adicionar foto<input id="additionalPhotoUpload" type="file" accept="image/jpeg,image/png,image/webp"></label>
  <div id="additionalPhotos"></div>
 </div>`;
 const host=$('additionalPhotos');
 function render(){
  host.innerHTML=record.photos.map((item,index)=>`<div class="photo-row">
   <div><img src="${C.image(item.image)}" alt="Foto adicional ${index+1}"></div>
   <button type="button" class="danger" data-remove-additional-photo="${index}">${withIcon('trash','Remover')}</button>
  </div>`).join('');
 }
 host.onclick=event=>{
  const button=event.target.closest('[data-remove-additional-photo]');
  if(!button)return;
  record.photos.splice(Number(button.dataset.removeAdditionalPhoto),1);
  render();
 };
 $('additionalPhotoUpload').onchange=async event=>{
  const input=event.target;
  const [file]=input.files;
  input.value='';
  if(!file)return;
  await openCrop(file,editType,url=>{
   if(editRecord!==record||!$('editor').open)return;
   record.photos.push({image:url});
   render();
  });
 };
 render();
}
$('editForm').onsubmit=e=>{e.preventDefault();if(editType==='gallery'&&!moveInstagramLink(e.target.elements))return;const form=new FormData(e.target),record={...editRecord};if(editType!=='championships'){delete record.results;if(editType!=='products'&&editType!=='news')delete record.photos;}for(const [k,,type] of def[editType])record[k]=type==='checkbox'?form.has(k):type==='number'?Number(form.get(k))||0:String(form.get(k)||'').trim();if(editType==='gallery'&&record.instagram){const url=C.instagramPost(record.instagram);if(!url){$('editError').textContent='Cole o link de uma publicação ou Reel do Instagram. O link do perfil pertence à secção Fale conosco.';return;}record.instagram=url;}
if(editType==='gallery'){const uploaded=String(form.get('uploadedVideo')||'');record.videoFromFile=Boolean(uploaded&&!record.video);record.video=record.video||uploaded;}if(editType==='gallery'&&record.video&&!C.video(record.video)){$('editError').textContent='Informe um link HTTPS direto para MP4 ou WebM.';return;}if(editType==='news'&&(!record.title||!record.date||!record.body)){$('editError').textContent='Preencha o título, a data e o texto da notícia.';return;}
if(editType==='products'){
 const price=String(record.price).replace(',','.');
 if(!record.name||!record.terms||!/^\d{1,6}(?:\.\d{1,2})?$/.test(price)||Number(price)<=0){$('editError').textContent='Preencha o nome, um preço positivo e as condições do produto.';return;}
 record.price=Number(price);
 record.variants=C.productSizes([...C.productSizes(record.variants),e.target.querySelector('[data-size-input]')?.value]).join('\n');
}
if(editType==='championships'){record.results=editRecord.results;record.photos=editRecord.photos;}if(editType==='master'){data.master=record;}
else if(editId){data[editType]=data[editType].map(x=>x.id===editId?record:x)}else data[editType].push(record);if(editType==='athletes')applyStudentResults(data,record.id);$('editor').close();change();render();};$('close').onclick=$('cancel').onclick=()=>$('editor').close();
$('nav').onclick=e=>{const b=e.target.closest('[data-page]');if(b){page=b.dataset.page;setMenuOpen(false);render();$('title').focus()}};$('content').onclick=async e=>{if(e.target.closest('[data-master]')){openEditor(null,'master');return;}const go=e.target.closest('[data-go]'),create=e.target.closest('[data-create]'),add=e.target.closest('[data-add]'),edit=e.target.closest('[data-edit]'),del=e.target.closest('[data-delete]');if(go||create){page=(go||create).dataset[go?'go':'create'];render();if(create&&page!=='contact')openEditor();return;}if(add)openEditor();if(edit)openEditor(edit.dataset.edit);if(del){const id=del.dataset.delete;const row=data[page].find(a=>a.id===id);const count=page==='athletes'?data.championships.reduce((n,c)=>n+c.results.filter(r=>r.athlete===id).length,0):page==='championships'?row.results.length:0;const impact=page==='athletes'?` O aluno sairá do ranking e ${count} resultado(s) vinculado(s) serão removidos dos campeonatos.`:page==='championships'?` ${count} medalha(s) serão removidas e o ranking será recalculado.`:'';const ok=await ask({title:'Excluir registro',message:`${row.name||row.title||'A mídia sem título'} será removido do rascunho.${impact} A alteração só ficará pública após publicar.`,ok:'Excluir',cancel:'Cancelar',tone:'danger',icon:'✕',overline:'Ação crítica'});if(ok){undoSnapshot=C.clone(data);if(page==='athletes')data.championships.forEach(c=>c.results=c.results.filter(r=>r.athlete!==id));data[page]=data[page].filter(a=>a.id!==id);change();render();$('undo').hidden=false;status('Registro excluído do rascunho · ranking recalculado.');}}};
$('undo').onclick=async()=>{if(!undoSnapshot)return;const ok=await ask({title:'Restaurar rascunho',message:'O estado anterior à última exclusão será restaurado. Alterações feitas depois dela serão descartadas.',ok:'Restaurar',cancel:'Manter atual',icon:'↺',overline:'Recuperação'});if(!ok)return;data=undoSnapshot;undoSnapshot=null;$('undo').hidden=true;change();render();};
async function load(){
 const row=await C.read();
 data=C.clone(row.data);
 revision=row.revision;
 dirty=false;
 draftSaved=true;
 undoSnapshot=null;
 draftToken=null;
 staleDraft=null;
 $('content').inert=false;
 $('retryDraft').hidden=true;
 draftStatus('');
 try{
  const draft=await C.readDraft(adminUserId);
  draftToken=draft?.token??null;
  if(draft?.revision===revision){
   data=draft.data;
   dirty=true;
   draftStatus('Rascunho recuperado. Publique para atualizar o site.');
  }else if(draft){
   staleDraft=draft;
   $('content').inert=true;
   draftStatus('Existe um rascunho de uma revisão anterior. Use Recarregar para decidir se deseja descartá-lo.',true);
  }
 }catch{
  $('content').inert=true;
  draftStatus('Falha ao consultar o rascunho. Verifique a conexão e clique em Recarregar para liberar a edição.',true);
 }
 $('undo').hidden=true;
 $('publish').disabled=!dirty;
 render();
 status('Revisão '+revision+' · dados carregados.');
}
$('reload').onclick=async()=>{
 if(dirty||staleDraft){
  const ok=await ask({title:'Descartar rascunho?',message:'Esta ação descarta as alterações não publicadas desta sessão.',ok:'Descartar',cancel:'Voltar'});
  if(!ok)return;
 }
 const wasInert=$('content').inert;
 $('content').inert=true;
 $('reload').disabled=true;
 $('publish').disabled=true;
 $('undo').disabled=true;
 $('logout').disabled=true;
 $('retryDraft').disabled=true;
 try{
  await draftWrite;
  if(dirty||staleDraft)await C.clearDraft(adminUserId,staleDraft?.revision??revision,draftToken);
  await load();
 }catch(e){
  $('content').inert=wasInert;
  status(e.message,true);
 }finally{
  $('reload').disabled=false;
  $('publish').disabled=!dirty;
  $('undo').disabled=false;
  $('logout').disabled=false;
  $('retryDraft').disabled=false;
 }
};
$('publish').onclick=async()=>{
 if(saving||!dirty)return;
 const ok=await ask({title:C.configured?'Publicar alterações':'Publicar neste navegador',message:C.configured?'As alterações vão aparecer no site público.':'Os dados serão salvos neste navegador.',ok:C.configured?'Publicar agora':'Salvar agora',cancel:'Cancelar',overline:'Publicação'});
 if(!ok||saving)return;
 saving=true;
 $('publish').disabled=true;
 $('content').inert=true;
 $('nav').inert=true;
 $('reload').disabled=true;
 $('undo').disabled=true;
 $('logout').disabled=true;
 $('retryDraft').disabled=true;
 const base=revision;
 try{
  await draftWrite;
  if(C.configured&&!draftSaved)throw Error('Guarde o rascunho com sucesso antes de publicar.');
  revision=await C.save(data,base);
  dirty=false;
  draftSaved=true;
  undoSnapshot=null;
  $('undo').hidden=true;
  render();
  status((C.configured?'Publicado na nuvem':'Salvo neste navegador')+' · revisão '+revision);
  draftStatus('');
  try{
   await C.clearDraft(adminUserId,base,draftToken);
   draftToken=null;
  }catch{draftStatus('Publicação concluída. O rascunho anterior não pôde ser removido.',true)}
 }catch(e){
  status(e.message||'Não foi possível publicar.',true);
  $('publish').disabled=false;
 }finally{
  saving=false;
  $('content').inert=false;
  $('nav').inert=false;
  $('reload').disabled=false;
  $('undo').disabled=false;
  $('logout').disabled=false;
  $('retryDraft').disabled=false;
 }
};
addEventListener('beforeunload',e=>{if(dirty&&!draftSaved){e.preventDefault();e.returnValue=''}});
async function verifyMediaStorage(){
 const button=$('checkMediaStorage'),result=$('mediaStorageStatus');
 button.disabled=true;
 result.textContent='A verificar Storage?';
 try{
  await C.checkMediaStorage();
  result.textContent='Bucket pronto para fotos e vídeos. Faça um envio de teste para confirmar as permissões.';
 }catch(error){
  result.textContent=error.message;
 }finally{
  button.disabled=false;
 }
}
$('checkMediaStorage').onclick=verifyMediaStorage;
async function access(){
 $('app').hidden=true;
 if(C.configured){
  const {data:session}=await sb.auth.getSession();
  if(!session.session){adminUserId=null;$('login').hidden=false;return;}
  const {data:allowed,error}=await sb.rpc('is_coimbra_admin');
  if(error||!allowed){
   await sb.auth.signOut();
   adminUserId=null;
   $('login').hidden=false;
   $('loginError').textContent='Conta sem autorização administrativa.';
   return;
  }
  adminUserId=session.session.user.id;
 }else if(!['localhost','127.0.0.1','[::1]'].includes(location.hostname)&&location.protocol!=='file:'){
  $('setupNotice').hidden=false;
  return;
 }
 $('login').hidden=true;
 $('mode').textContent=C.configured?'Nuvem':'Pré-visualização local';
 $('logout').hidden=!C.configured;
 $('mediaStoragePanel').hidden=!C.configured;
 await load();
 $('app').hidden=false;
}
$('loginForm').onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target);$('loginError').textContent='Entrando…';try{const {error}=await sb.auth.signInWithPassword({email:f.get('email'),password:f.get('password')});if(error)throw error;e.target.reset();$('loginError').textContent='';await access()}catch(e){$('loginError').textContent=e.message||'Falha no login.'}};$('logout').onclick=async()=>{
 await draftWrite;
 if(dirty&&!draftSaved){
  const ok=await ask({title:'Sair da sessão?',message:'O rascunho não foi guardado. As alterações podem perder-se ao sair.',ok:'Sair',cancel:'Cancelar'});
  if(!ok)return;
 }
 const {error}=await sb.auth.signOut();
 if(error){status(error.message,true);return;}
 dirty=false;
 await access();
};try{sb=await C.client();await access()}catch(e){$('login').hidden=false;$('loginError').textContent=e.message||'Não foi possível iniciar o sistema.';}
})();
