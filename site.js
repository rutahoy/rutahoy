(()=>{
 'use strict';
 if(document.body.classList.contains('landing-v2')){
  const menuBtn=document.getElementById('menuBtn');
  const nav=document.getElementById('nav');
  const closeMenu=()=>{
   nav.classList.remove('open');
   menuBtn.setAttribute('aria-expanded','false');
   menuBtn.setAttribute('aria-label','Abrir menú');
   menuBtn.querySelector('.menu-lines').textContent='☰';
  };
  menuBtn.addEventListener('click',()=>{
   const open=!nav.classList.contains('open');
   nav.classList.toggle('open',open);
   menuBtn.setAttribute('aria-expanded',String(open));
   menuBtn.setAttribute('aria-label',open?'Cerrar menú':'Abrir menú');
   menuBtn.querySelector('.menu-lines').textContent=open?'✕':'☰';
  });
  nav.addEventListener('click',event=>{if(event.target.closest('a'))closeMenu()});
  document.addEventListener('click',event=>{if(!event.target.closest('#cabecera'))closeMenu()});
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&nav.classList.contains('open')){closeMenu();menuBtn.focus()}});
  window.matchMedia('(min-width: 901px)').addEventListener('change',closeMenu);
  document.getElementById('year').textContent=new Date().getFullYear();
  const preview=document.getElementById('preview');
  const big=document.getElementById('big');
  document.querySelectorAll('[data-shot]').forEach(button=>button.addEventListener('click',()=>{
   const original=button.querySelector('img');
   big.src=original.src;
   big.alt=original.alt;
   document.getElementById('previewTitle').textContent=button.dataset.shot==='admin'?'Administración':'Vista del repartidor';
   preview.showModal();
  }));
  preview.querySelector('[data-close]').addEventListener('click',()=>preview.close());
  preview.addEventListener('click',event=>{if(event.target===preview)preview.close()});
  preview.addEventListener('close',()=>big.removeAttribute('src'));
  return;
 }
 const id=s=>document.getElementById(s);
 const all=s=>[...document.querySelectorAll(s)];
 const on=(el,type,handler)=>el.addEventListener(type,handler);
 const mq=q=>window.matchMedia(q);
 const narrow=mq('(max-width:850px)');
 const reduced=mq('(prefers-reduced-motion: reduce)');
 const moveTo=el=>el.scrollIntoView({block:'start',behavior:reduced.matches?'instant':'smooth'});
 // Eventos sin datos personales. Se entregan a una capa de analítica solo si ya existe.
 const isLanding=!!id('promoVideo');
 const params=new URLSearchParams(location.search);
 const attribution=Object.fromEntries(['utm_source','utm_medium','utm_campaign'].filter(k=>/^[a-z0-9_-]{1,80}$/i.test(params.get(k)||'')).map(k=>[k,params.get(k)]));
 function track(event,detail={}){
  if(!isLanding)return;
  const payload={event,...attribution,...detail};
  document.dispatchEvent(new CustomEvent('rutahoy:analytics',{detail:payload}));
  if(Array.isArray(window.dataLayer))window.dataLayer.push(payload);
 }
 track('landing_view');
 id('year').textContent=new Date().getFullYear();
 const menuBtn=id('menuBtn'),nav=id('nav'),subBtn=id('solutionBtn'),choices=id('solutionList');
 function solutions(show){
  choices.hidden=!show;
  subBtn.setAttribute('aria-expanded',String(show));
 }
 function menu(show){
  nav.classList.toggle('open',show);
  menuBtn.setAttribute('aria-expanded',String(show));
  menuBtn.setAttribute('aria-label',show?'Cerrar menú':'Abrir menú');
  if(!show)solutions(false);
 }
 on(menuBtn,'click',()=>{const open=!nav.classList.contains('open');menu(open);if(open)nav.querySelector('a').focus({preventScroll:true})});
 on(subBtn,'click',()=>solutions(choices.hidden));
 on(narrow,'change',()=>menu(false));
 on(document,'click',e=>{
  if(!e.target.closest('.solutions'))solutions(false);
  if(!e.target.closest('#cabecera')||e.target.closest('a, [data-demo]'))menu(false);
 });
 on(document,'focusin',e=>{if(!id('cabecera').contains(e.target))menu(false);if(!e.target.closest('.solutions'))solutions(false)});
 on(document,'keydown',e=>{
  if(e.key!=='Escape')return;
  if(!choices.hidden){solutions(false);subBtn.focus()}
  else if(nav.classList.contains('open')){menu(false);menuBtn.focus()}
 });
 function setAddress(hash){
  if(location.hash===hash)return;
  try{history.pushState(null,'',hash)}catch{location.hash=hash}
 }
 // En el archivo portátil se navega por fragmentos. La versión del sitio conserva las URL independientes.
 const portableSections=all('[data-page]');
 const startTitle=document.title;
 const standaloneArticle=!id('promoVideo');
 const home=portableSections.find(p=>p.dataset.page==='home');
 let activePage='home';
 function showPage(route){
  if(!home)return;
  const next=portableSections.find(p=>p.dataset.page===route.replace(/^#/,''))||home;
  if(activePage===next.dataset.page)return;
  activePage=next.dataset.page;
  for(const p of portableSections){
   p.hidden=p!==next;
   if(p.hidden)for(const v of p.querySelectorAll('video'))v.pause();
  }
  document.title=next===home?startTitle:next.querySelector('h1').textContent+' · RutaHoy';
  const reading=next!==home;
  if(reading){
   const title=next.querySelector('h1');title.tabIndex=-1;title.focus({preventScroll:true});
   window.scrollTo({top:0,behavior:'instant'});
  }else if(route!=='#administracion'&&route!=='#repartidores'){
   const dest=id(route.slice(1))||id('inicio');dest.scrollIntoView({behavior:'instant',block:'start'});
  }
 }
 if(home){
  on(window,'hashchange',()=>showPage(location.hash));
  on(document,'click',e=>{
   const link=e.target.closest('a[href^="#"]');
   if(!link||e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
   const hash=link.getAttribute('href');
   const isPage=portableSections.some(p=>('#'+p.dataset.page)===hash);
   if(activePage==='home'&&!isPage)return;
   if(hash==='#contenido')return;
   e.preventDefault();setAddress(hash);showPage(hash);
  });
  showPage(location.hash);
 }
 // Cada diálogo contiene un único panel. Un clic sobre el fondo lo cierra.
 all('dialog').forEach(d=>on(d,'click',e=>{if(e.target===d)d.close()}));
 all('[data-close]').forEach(b=>on(b,'click',()=>b.closest('dialog').close()));
 // Los datos solo se incorporan a un enlace de WhatsApp al confirmar.
 const form=id('leadForm'),feedback=id('feedback');
 let demoIntent='general';
 all('[data-demo]').forEach(b=>on(b,'click',()=>{
  demoIntent=b.dataset.intent||'general';
  track('demo_request_click',{intent:demoIntent});
  feedback.textContent='';
  id('contactDialog').showModal();
 }));
 all('a[href^="https://wa.me/"]').forEach(a=>on(a,'click',()=>track('whatsapp_click',{placement:a.closest('form')?'form':'page'})));
 on(form,'input',()=>{feedback.textContent=''});
 on(form,'submit',e=>{
  e.preventDefault();
  if(!form.reportValidity())return;
  const data=new FormData(form),value=name=>String(data.get(name)||'').trim();
  const lines=['Hola, me interesa conocer RutaHoy y coordinar una demo para mi distribuidora.','','Nombre: '+value('nombre'),'Empresa: '+value('empresa'),'Vehículos aproximados: '+value('vehiculos')];
  if(demoIntent==='piloto')lines.push('Me interesa el piloto de 30 días.');
  if(demoIntent==='analisis')lines.push('Me interesa analizar uno de nuestros repartos.');
  const a=document.createElement('a');
  a.href='https://wa.me/541160347665?text='+encodeURIComponent(lines.join('\n'));
  a.target='_blank';a.rel='noopener noreferrer';a.textContent='Volver a abrir WhatsApp';
  feedback.textContent='Tu mensaje está preparado. Revisalo en WhatsApp y tocá Enviar para solicitar la demo. Luego coordinamos día y horario. ';
  feedback.appendChild(a);a.click();
  track('demo_whatsapp_handoff',{intent:demoIntent});
 });
 if(standaloneArticle)return;
 // Las dos vistas utilizan las capturas originales, sin redibujarlas.
 const tabs=all('[role="tab"]');
 function selectRole(role,focus=false){
  tabs.forEach(btn=>{
   const active=btn.dataset.role===role;
   btn.tabIndex=active?0:-1;
   btn.setAttribute('aria-selected',String(active));
   id(btn.getAttribute('aria-controls')).hidden=!active;
   if(active&&focus)btn.focus({preventScroll:true});
  });
 }
 all('[data-role]').forEach(btn=>on(btn,'click',e=>{
  e.preventDefault();
  const link=btn.tagName==='A';
  if(link)showPage('#equipo');
  const role=btn.dataset.role;
  selectRole(role,link);
  setAddress(role==='admin'?'#administracion':'#repartidores');
  if(link)moveTo(id('equipo'));
 }));
 tabs.forEach(btn=>on(btn,'keydown',e=>{
  if(!['ArrowRight','ArrowLeft','Home','End'].includes(e.key))return;
  e.preventDefault();
  const target=e.key==='Home'?tabs[0]:e.key==='End'?tabs[1]:tabs.find(t=>t!==btn);
  target.focus({preventScroll:true});target.click();
 }));
 function handleHash(){
  if(!['#administracion','#repartidores'].includes(location.hash))return;
  selectRole(location.hash==='#administracion'?'admin':'mobile');
  requestAnimationFrame(()=>id('equipo').scrollIntoView({block:'start',behavior:'instant'}));
 }
 on(window,'hashchange',handleHash);handleHash();
 const zoom=id('preview'),big=id('big');
 all('[data-shot],[data-preview]').forEach(b=>on(b,'click',()=>{
  const view=b.dataset.shot||b.dataset.preview;
  const original=document.querySelector('[data-shot="'+view+'"] img');
  big.alt=original.alt;big.src=original.src;big.classList.remove('zoomed');
  id('previewTitle').textContent=(view==='admin'?'Administración':'Repartidores')+' · Prototipo';
  zoom.showModal();big.parentElement.scrollTo(0,0);
 }));
 function zoomShot(){big.classList.toggle('zoomed');big.setAttribute('aria-pressed',String(big.classList.contains('zoomed')))}
 big.tabIndex=0;big.setAttribute('role','button');big.setAttribute('aria-label','Cambiar el tamaño de la captura');
 on(big,'click',zoomShot);on(big,'keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();zoomShot()}});
 on(zoom,'close',()=>{big.removeAttribute('src');big.setAttribute('aria-pressed','false')});
 // Un solo reproductor. El MP4 se asigna al entrar en pantalla o al pedirlo.
 const versions=['rutahoy/rutahoy.mp4','rutahoy/rutahoy-movil.mp4'];
 const compactVideo=mq('(max-width:680px)');
 const player=id('player'),film=id('promoVideo'),scene=id('demostracion'),timeline=id('seek');
 const playButton=id('videoControl'),coverButton=document.querySelector('.film-toggle');
 const cinema=id('bigVideo'),chapters=all('[data-start]');
 let inView=false,manualPause=false,explicit=false,clip=-1,requestedTime=null,localURL='',failed=false;
 const elapsed=t=>'0:'+String(Math.floor(t||0)).padStart(2,'0');
 function paint(){
  const playing=!film.paused&&!film.ended;
  player.classList.toggle('playing',playing);
  for(const btn of [playButton,coverButton])btn.setAttribute('aria-label',playing?'Pausar video':'Reproducir video');
  const t=requestedTime??film.currentTime??0;
  timeline.value=String(t);timeline.style.setProperty('--pct',(t/17*100)+'%');
  timeline.setAttribute('aria-valuetext',elapsed(t)+' de 0:17');
  id('elapsed').textContent=elapsed(t);
  const current=chapters.filter(b=>Number(b.dataset.start)<=t).pop();
  for(const b of chapters)if(b===current)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');
 }
 function mediaURL(s){
  if(!s.startsWith('data:'))return s;
  const binary=atob(s.slice(s.indexOf(',')+1));
  const bytes=new Uint8Array(binary.length);
  for(let j=0;j<binary.length;j++)bytes[j]=binary.charCodeAt(j);
  localURL=URL.createObjectURL(new Blob([bytes],{type:'video/mp4'}));
  return localURL;
 }
 function attach(){
  const index=compactVideo.matches?1:0;
  if(index===clip)return;
  if(clip>=0&&requestedTime===null)requestedTime=film.currentTime;
  if(localURL){URL.revokeObjectURL(localURL);localURL=''}
  clip=index;failed=false;player.classList.remove('loaded');
  film.src=mediaURL(versions[clip]);film.load();
 }
 function seek(){
  if(requestedTime!==null&&film.readyState>=1){
   film.currentTime=Math.min(16.96,requestedTime);requestedTime=null;
  }
 }
 function sync(){
  const auto=!reduced.matches&&!navigator.connection?.saveData;
  const go=(inView||cinema.open)&&!document.hidden&&!manualPause&&(explicit||auto)&&!failed;
  if(go){attach();seek();film.play().catch(()=>paint())}
  else film.pause();
  paint();
 }
 function goTo(t){
  requestedTime=Number(t);explicit=true;manualPause=false;inView=true;
  if(failed)clip=-1;
  attach();seek();sync();
 }
 function toggle(){
  if(film.paused)goTo(requestedTime??film.currentTime);
  else{manualPause=true;sync()}
 }
 film.muted=true;
 on(film,'loadedmetadata',seek);
 on(film,'loadeddata',()=>{player.classList.add('loaded');paint()});
 for(const type of ['play','pause','playing','timeupdate','seeked','ended'])on(film,type,paint);
 on(film,'play',()=>track('video_play'));
 on(film,'error',()=>{
  failed=true;player.classList.remove('loaded');
  let a=id('videoLink');
  if(!a){a=document.createElement('a');a.id='videoLink';a.className='link';a.textContent='Abrir video MP4';a.target='_blank';a.rel='noopener';scene.querySelector('figcaption').replaceChildren(a)}
  a.href=film.src;paint();
 });
 on(playButton,'click',toggle);on(coverButton,'click',toggle);
 on(timeline,'input',()=>{
  requestedTime=Number(timeline.value);attach();seek();paint();
 });
 on(id('showVideo'),'click',e=>{
  e.preventDefault();setAddress('#que-hace');goTo(0);
  moveTo(narrow.matches?scene:id('que-hace'));playButton.focus({preventScroll:true});
 });
 for(const b of chapters)on(b,'click',()=>{
  goTo(b.dataset.start);
  if(narrow.matches)moveTo(scene);
 });
 on(id('fullscreen'),'click',()=>{
  if(cinema.open){cinema.close();return}
  id('videoSlot').appendChild(player);cinema.showModal();
  id('fullscreen').setAttribute('aria-label','Volver al tamaño normal');sync();
 });
 on(cinema,'close',()=>{
  scene.insertBefore(player,scene.firstChild);
  id('fullscreen').setAttribute('aria-label','Ampliar video');
  id('fullscreen').focus({preventScroll:true});sync();
 });
 on(compactVideo,'change',()=>{if(clip>=0)attach();sync()});
 on(reduced,'change',sync);on(document,'visibilitychange',sync);
 if('IntersectionObserver'in window){
  new IntersectionObserver(([e])=>{inView=e.isIntersecting&&e.intersectionRatio>=.12;sync()},{threshold:[0,.12]}).observe(scene);
 }else{
  const track=()=>{const r=scene.getBoundingClientRect();inView=r.top<innerHeight&&r.bottom>0;sync()};
  on(window,'scroll',track);on(window,'resize',track);track();
 }
 paint();
})();
