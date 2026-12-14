(() => {
  'use strict';
  const resources = window.TEACHING_RESOURCES || [];
  const byId = new Map(resources.map(resource => [resource.id, resource]));
  const $ = selector => document.querySelector(selector);
  const normal = value => String(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const escape = value => String(value).replace(/[&<>"']/g, character => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character]));
  const shortTitles = {
    plan2026:'Diseña tu curso · Plan 2026', ia:'IA generativa en tu práctica docente', didacticas:'Estrategias didácticas',
    evaluacion:'Evaluación y retroalimentación', inclusion:'Accesibilidad e inclusión', instrumentos:'Instrumentos de evaluación',
    planes:'Planes de clase', experiencias:'Experiencias digitales de aprendizaje', plan2019:'Diseña tu curso · Plan 2019',
    posgrado:'Diseña tu curso de posgrado', tvc:'Tec Virtual Campus', presencia:'Presencia docente', motivacion:'Estrategias cognitivo-afectivas',
    biblioteca:'Recursos didácticos y disciplinares', inmersivos:'Aprendizaje inmersivo', integridad:'Integridad académica',
    videolab:'VideoLab Tec', edutools:'EduTools Tec', ceddie:'CEDDIE Nacional', tooltec:'ToolTec', innovacion:'Técnicas de innovación',
    atenea:'Atenea · Rúbricas de subcompetencias', mps:'Conecta con Socios Formadores'
  };
  const categoryLabels = {guias:'Guía de diseño',colecciones:'Colección TeachingHub',ecosistema:'Ecosistema Tec'};
  const artCaptions = {book:'DA FORMA A TUS IDEAS',spark:'EXPLORA LO POSIBLE',grid:'DISEÑA EXPERIENCIAS',check:'HACER VISIBLE EL APRENDIZAJE',heart:'TODAS LAS FORMAS DE APRENDER',compass:'ABRE NUEVOS CAMINOS'};
  const extraSearch = {plan2026:'canvas organizar curso diseño profesional',plan2019:'canvas',posgrado:'canvas',instrumentos:'rubrica rubricas lista cotejo portafolio',ia:'chatgpt inteligencia artificial prompts',evaluacion:'evaluar feedback retroalimentar',inclusion:'accesible inclusivo accesibilidad DUA',juegos:'gamificacion juego ludica',experiencias:'digital tecnologia'};
  const state = {category:'all',topic:'all',query:'',limit:6,saved:new Set()};
  try { const saved = JSON.parse(localStorage.getItem('teachinghub-demo-saved') || '[]'); if(Array.isArray(saved)) state.saved = new Set(saved.filter(id=>byId.has(id))); } catch {}
  function persistLibrary() {
    try {
      localStorage.setItem('teachinghub-demo-saved', JSON.stringify([...state.saved]));
      return true;
    } catch {
      return false;
    }
  }
  let toastTimer;
  function toast(text) { const node=$('#toast'); node.textContent=text; node.classList.add('show'); clearTimeout(toastTimer); toastTimer=setTimeout(()=>node.classList.remove('show'),3200); }
  function matchesQuery(resource) {
    const haystack = normal([resource.title,resource.description,...resource.tags,extraSearch[resource.id]||''].join(' '));
    return normal(state.query).trim().split(/\s+/).filter(Boolean).every(word=>word.length<=2 ? haystack.split(/[^a-z0-9]+/).includes(word) : haystack.includes(word));
  }
  function matchingResources() {
    return resources.filter(resource => (state.category==='all' || (state.category==='saved' ? state.saved.has(resource.id) : resource.category===state.category)) && (state.topic==='all'||resource.tags.some(tag=>normal(tag)===state.topic)) && matchesQuery(resource));
  }
  function card(resource) {
    const saved = state.saved.has(resource.id),title=shortTitles[resource.id]||resource.title;
    return `<article class="resource-card" data-id="${resource.id}"><div class="resource-art ${resource.color}" aria-hidden="true"><div class="art-orbit"></div><div class="art-core"><svg><use href="#i-${resource.icon}"/></svg><b></b><b></b></div>${resource.id==='plan2026'?'<span class="art-tag">PLAN 2026</span>':''}<span class="art-caption">${artCaptions[resource.icon]||'INSPIRA TU PRÁCTICA'}</span></div><button class="save-resource" data-save="${resource.id}" aria-pressed="${saved}" aria-label="${saved?'Quitar de mi biblioteca:':'Guardar en mi biblioteca:'} ${escape(title)}"><svg aria-hidden="true"><use href="#i-bookmark"/></svg></button><div class="resource-body"><p class="resource-type">${categoryLabels[resource.category]}</p><h3><a href="${escape(resource.url)}" target="_blank" rel="noopener noreferrer" title="${escape(resource.title)}">${escape(title)}</a></h3><p class="resource-description">${escape(resource.description)}</p><div class="resource-foot" aria-hidden="true"><span>${resource.category==='guias'?'Explorar guía':resource.category==='ecosistema'?'Visitar sitio':'Explorar colección'}</span><span class="foot-type">${resource.category==='ecosistema'?'Sitio externo':'TeachingHub'}</span></div></div></article>`;
  }
  function render() {
    const filtered = matchingResources();
    $('#resourceGrid').innerHTML = filtered.slice(0,state.limit).map(card).join('');
    $('#resultsCount').textContent=`${filtered.length} ${filtered.length===1?'recurso':'recursos'}`;
    $('#emptyState').hidden=filtered.length>0;
    $('#loadMore').hidden=filtered.length<=state.limit;
    $('#remainingCount').textContent=String(Math.max(0,filtered.length-state.limit));
    $('#libraryNote').hidden=state.category!=='saved';
    $('#emptyTitle').textContent=state.category==='saved'&&!state.saved.size?'Tu biblioteca empieza con una idea':'Aún no encontramos ese recurso';
    $('#emptyDescription').textContent=state.category==='saved'&&!state.saved.size?'Guarda los recursos que te interesen con el icono de marcador.':state.query?`No hay coincidencias para “${state.query}” con estos filtros. Prueba otra palabra o explora todos los temas.`:'Prueba otra combinación o explora todos los temas.';
    document.querySelectorAll('[data-category]').forEach(button=>{ const active=button.dataset.category===state.category;button.classList.toggle('active',active);button.setAttribute('aria-pressed',String(active)); });
    document.querySelectorAll('[data-topic]').forEach(button=>{const active=button.dataset.topic===state.topic;button.classList.toggle('selected',active);button.setAttribute('aria-pressed',String(active));});
    document.querySelectorAll('.saved-count').forEach(count=>count.textContent=state.saved.size);
  }
  function goToCatalog() { $('#exploreTitle').focus({preventScroll:true}); $('#explorar').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'}); }
  function reset(category='all',topic='all',query='') {Object.assign(state,{category,topic,query,limit:6});$('#catalogQuery').value=query;$('#heroQuery').value=query;render();}
  document.addEventListener('click',event=>{
    const save = event.target.closest('[data-save]');
    if(save){
      const id=save.dataset.save; if(!byId.has(id))return;
      const wasSaved=state.saved.has(id);if(wasSaved)state.saved.delete(id);else state.saved.add(id);
      const persisted = persistLibrary();
      if(state.category==='saved'){const index=[...document.querySelectorAll('[data-save]')].indexOf(save);render();const buttons=document.querySelectorAll('[data-save]');(buttons[Math.min(index,buttons.length-1)]||$('#exploreTitle')).focus({preventScroll:true});}else{save.setAttribute('aria-pressed',String(!wasSaved));save.setAttribute('aria-label',`${wasSaved?'Guardar en mi biblioteca:':'Quitar de mi biblioteca:'} ${shortTitles[id]||byId.get(id).title}`);document.querySelectorAll('.saved-count').forEach(count=>count.textContent=state.saved.size);}
      toast(persisted?(wasSaved?'Recurso eliminado de tu biblioteca':'Guardado en tu biblioteca'):'Guardado solo durante esta visita; el navegador no permite conservarlo.');
    }
    const category=event.target.closest('[data-category]');if(category){state.category=category.dataset.category;state.limit=6;render();}
    const topic=event.target.closest('[data-topic]');if(topic){state.topic=topic.dataset.topic;state.limit=6;render();}
    const intent=event.target.closest('[data-intent]');if(intent){reset('all',intent.dataset.intent);goToCatalog();}
    if(event.target.closest('[data-library]')){reset('saved');goToCatalog();}
    if(event.target.closest('[data-ecosystem]')){reset('ecosistema');goToCatalog();}
  });
  $('#heroSearch').addEventListener('submit',event=>{event.preventDefault();reset('all','all',$('#heroQuery').value.trim());goToCatalog();});
  $('#catalogQuery').addEventListener('input',event=>{state.query=event.target.value.trim();state.limit=6;render();});
  $('#resetFilters').addEventListener('click',()=>reset());
  $('#loadMore').addEventListener('click',()=>{const previous=state.limit;state.limit+=6;render();const next=$('#resourceGrid').children[previous]?.querySelector('h3 a');if(next)next.focus({preventScroll:true});});
  const menu=$('#menuToggle');menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Cerrar menú':'Abrir menú');$('#mobileNav').hidden=!open;});
  $('#mobileNav').addEventListener('click',event=>{if(event.target.closest('a')){menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Abrir menú');$('#mobileNav').hidden=true;}});
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!$('#mobileNav').hidden){$('#mobileNav').hidden=true;menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Abrir menú');menu.focus();}});
  const video=$('#videoDialog');
  $('#openVideo').addEventListener('click',()=>{const iframe=document.createElement('iframe');iframe.src='https://www.youtube-nocookie.com/embed/SFgnKSbT85k';iframe.title='Presentación de TeachingHub';iframe.allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';iframe.allowFullscreen=true;$('#videoContainer').append(iframe);video.showModal();});
  $('[data-close-video]').addEventListener('click',()=>video.close());video.addEventListener('close',()=>{$('#videoContainer').replaceChildren();$('#openVideo').focus();});
  $('#aboutProposal').addEventListener('click',()=>$('#proposalDialog').showModal());$('#closeProposal').addEventListener('click',()=>$('#proposalDialog').close());
  render();

  // Two explicit selections determine the content. All paths are defined in routes.js.
  const routes = window.TEACHING_ROUTES;
  const dialog = $('#routeDialog');
  const routeChoices = $('#routeChoices');
  const routeQuestion = $('#routeQuestion');
  const saveRoute = $('#saveRoute');
  let objective, task;

  function icon(name) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('aria-hidden', 'true');
    const use = document.createElementNS(svg.namespaceURI, 'use');
    use.setAttribute('href', '#i-' + name);
    svg.append(use);
    return svg;
  }

  function optionButton(option, action, symbol) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'route-choice';
    button.append(icon(symbol), document.createTextNode(option.title));
    button.addEventListener('click', action);
    return button;
  }

  function displayResources() {
    const links = $('#routeLinks');
    links.replaceChildren();
    for (const id of task.resources) {
      const resource = byId.get(id);
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.href = resource.url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.append(icon(resource.icon), document.createTextNode(shortTitles[id] || resource.title));
      item.append(link);
      links.append(item);
    }
    const saved = task.resources.every(id => state.saved.has(id));
    saveRoute.replaceChildren(icon('bookmark'), saved ? 'Ver mi biblioteca' : 'Guardar estos recursos');
    $('#routeSaved').textContent = saved ? 'Estos recursos ya están en tu biblioteca.' : '';
  }

  function showStep(route = null, choice = null) {
    objective = route;
    task = choice;
    dialog.dataset.step = task ? 'result' : objective ? 'task' : 'goal';
    $('#routeProgress').textContent = task ? objective.title : objective ? 'Paso 2 de 2 · ' + objective.title : 'Paso 1 de 2';
    routeQuestion.textContent = task ? task.title : objective ? objective.question : '¿Qué quieres lograr?';
    $('#routeHint').textContent = task ? task.tip : objective ? 'Elige una tarea para ver los recursos sugeridos.' : 'Elige un objetivo. En el siguiente paso podrás precisar qué necesitas.';
    $('#routeResult').hidden = !task;
    $('#routeActions').hidden = !objective;
    $('#routeReset').hidden = !task;
    routeChoices.hidden = Boolean(task);
    routeChoices.replaceChildren();
    if (task) {
      displayResources();
    } else if (objective) {
      for (const option of objective.choices) {
        routeChoices.append(optionButton(option, () => showStep(objective, option), objective.icon));
      }
    } else {
      for (const goal of routes) {
        routeChoices.append(optionButton(goal, () => showStep(goal), goal.icon));
      }
    }
    if (!dialog.open) dialog.showModal();
    dialog.querySelector('.route-content').scrollTop = 0;
    routeQuestion.focus({preventScroll:true});
  }

  for (const goal of routes) {
    const shortcut = optionButton(goal, () => showStep(goal), goal.icon);
    shortcut.setAttribute('aria-haspopup', 'dialog');
    $('#routeShortcuts').append(shortcut);
  }
  document.querySelectorAll('[data-route-start]').forEach(button => button.addEventListener('click', () => showStep()));
  // Keep the floating shortcut clear of the search action and the full route picker.
  const launcher = $('.route-launcher');
  const routeSection = $('#rutas');
  const searchAction = $('#heroSearch button');
  function placeLauncher() {
    const section = routeSection.getBoundingClientRect();
    const search = searchAction.getBoundingClientRect();
    const pickerVisible = section.top < innerHeight - 30 && section.bottom > 0;
    const overSearch = search.bottom > innerHeight - 85 && search.top < innerHeight;
    launcher.hidden = pickerVisible;
    launcher.classList.toggle('above-search', overSearch);
  }
  window.addEventListener('scroll', placeLauncher, {passive:true});
  window.addEventListener('resize', placeLauncher);
  new ResizeObserver(placeLauncher).observe(document.body);
  placeLauncher();
  $('#closeRoute').addEventListener('click', () => dialog.close());
  $('#routeBack').addEventListener('click', () => showStep(task ? objective : null));
  $('#routeReset').addEventListener('click', () => showStep());
  saveRoute.addEventListener('click', () => {
    if (task.resources.every(id => state.saved.has(id))) {
      dialog.close();
      reset('saved');
      goToCatalog();
      return;
    }
    task.resources.forEach(id => state.saved.add(id));
    const persisted = persistLibrary();
    render();
    displayResources();
    $('#routeSaved').textContent = persisted
      ? 'Recursos guardados en tu biblioteca.'
      : 'Los recursos estarán en tu biblioteca durante esta visita.';
  });

  // Original canvas illustration: miniature learning resources orbit a 3D sphere.
  const canvas=$('#universe'),ctx=canvas.getContext('2d');if(!ctx)return;
  const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
  let paused=reducedMotion.matches,visible=true,frame=0,lastTime=0,rotation=.45;
  const cards=Array.from({length:46},(_,index)=>{const y=1-2*(index+.5)/46,r=Math.sqrt(1-y*y),theta=index*Math.PI*(3-Math.sqrt(5));return{x:Math.cos(theta)*r,y,z:Math.sin(theta)*r,index};});
  const palettes=[['#b8e4f8','#4b8dab','#e8f7ff'],['#c7c1ef','#796ba5','#eeeaff'],['#c1e8df','#578b7d','#ecfff6'],['#90adc9','#345d85','#dceeff'],['#e6edf6','#6c7f9d','#fff']];
  function roundRect(x,y,width,height,radius,fill){ctx.beginPath();ctx.roundRect(x,y,width,height,radius);ctx.fillStyle=fill;ctx.fill();}
  function tile(index,w,h){
    const [base,ink,paper]=palettes[index%palettes.length],mode=index%7;
    roundRect(-w/2,-h/2,w,h,3,base);
    ctx.strokeStyle='#ffffff75';ctx.lineWidth=.6;ctx.stroke();
    ctx.fillStyle=ink;ctx.strokeStyle=ink;ctx.lineWidth=1.3;
    if(mode===0){
      roundRect(-w*.32,-h*.36,w*.64,h*.65,2,paper);ctx.fillStyle=ink;ctx.font=`500 ${w*.18}px Lexend,Arial`;ctx.textAlign='center';ctx.fillText('2026',0,-h*.06);ctx.fillRect(-w*.21,h*.08,w*.42,2);ctx.globalAlpha*=.5;ctx.fillRect(-w*.21,h*.16,w*.3,1.5);
    } else if(mode===1){
      ctx.font=`400 ${w*.45}px Lexend,Arial`;ctx.textAlign='center';ctx.fillText('IA',0,h*.1);ctx.globalAlpha*=.5;ctx.beginPath();ctx.ellipse(0,0,w*.4,h*.2,-.45,0,Math.PI*2);ctx.stroke();
    } else if(mode===2){
      for(let j=0;j<3;j++)for(let k=0;k<3;k++){ctx.beginPath();ctx.arc((j-1)*w*.23,(k-1)*h*.2,Math.min(w,h)*.075,0,Math.PI*2);ctx.fillStyle=(j+k)%2?ink:paper;ctx.fill();}
    } else if(mode===3){
      ctx.beginPath();ctx.moveTo(0,-h*.3);ctx.lineTo(w*.32,-h*.1);ctx.lineTo(w*.32,h*.24);ctx.lineTo(0,h*.42);ctx.lineTo(-w*.32,h*.24);ctx.lineTo(-w*.32,-h*.1);ctx.closePath();ctx.stroke();ctx.beginPath();ctx.moveTo(-w*.32,-h*.1);ctx.lineTo(0,h*.1);ctx.lineTo(w*.32,-h*.1);ctx.moveTo(0,h*.1);ctx.lineTo(0,h*.42);ctx.stroke();
    } else if(mode===4){
      for(let j=0;j<4;j++){roundRect(-w*.32,-h*.31+j*h*.19,w*.12,w*.12,1,paper);ctx.fillStyle=ink;ctx.fillRect(-w*.1,-h*.27+j*h*.19,w*.4,2);}
    } else if(mode===5){
      ctx.beginPath();ctx.arc(-w*.12,0,w*.26,0,Math.PI*2);ctx.fillStyle=ink;ctx.fill();ctx.beginPath();ctx.arc(w*.12,0,w*.26,0,Math.PI*2);ctx.fillStyle=paper;ctx.fill();
    } else {
      ctx.save();ctx.rotate(Math.PI/4);roundRect(-w*.24,-w*.24,w*.48,w*.48,3,ink);ctx.restore();ctx.fillStyle=paper;ctx.beginPath();ctx.arc(0,0,w*.11,0,Math.PI*2);ctx.fill();
    }
    ctx.globalAlpha*=.8;ctx.fillStyle=ink;ctx.fillRect(-w*.30,h*.40,w*.24,1.2);
  }
  function draw(){
    const width=canvas.clientWidth,height=canvas.clientHeight,dpr=Math.min(window.devicePixelRatio||1,2);
    if(canvas.width!==Math.round(width*dpr)||canvas.height!==Math.round(height*dpr)){canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);}
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,width,height);
    const cx=width/2,cy=height/2,radius=Math.min(width*.39,height*.38);
    ctx.save();ctx.translate(cx,cy);ctx.strokeStyle='#5b8eb329';ctx.lineWidth=.6;
    [-.3,.18,.7].forEach(angle=>{ctx.beginPath();ctx.ellipse(0,0,radius*1.13,radius*.27,angle,0,Math.PI*2);ctx.stroke();});ctx.restore();
    const projected=cards.map(card=>{const x=card.x*Math.cos(rotation)+card.z*Math.sin(rotation),z0=-card.x*Math.sin(rotation)+card.z*Math.cos(rotation),y=card.y*Math.cos(-.18)-z0*Math.sin(-.18),z=card.y*Math.sin(-.18)+z0*Math.cos(-.18);return{...card,x,y,z};}).sort((a,b)=>a.z-b.z);
    projected.forEach(card=>{const scale=1/(1-card.z*.25),size=radius*.18*scale,ratio=card.index%3===0?1.1:1.28;ctx.save();ctx.translate(cx+card.x*radius*scale,cy+card.y*radius*scale);ctx.rotate((card.x*.2)+(card.index%5-2)*.07);ctx.scale(Math.max(.45,.8+card.z*.2),1);ctx.globalAlpha=.37+(card.z+1)*.315;if(card.z>.2){ctx.shadowColor='#05091644';ctx.shadowBlur=12;ctx.shadowOffsetY=7;}tile(card.index,size,size*ratio);ctx.restore();});
  }
  function animate(time){if(!paused&&visible&&!document.hidden){if(lastTime)rotation+=(Math.min(time-lastTime,60)/1000)*.085;draw();}lastTime=time;frame=requestAnimationFrame(animate);}
  function updateMotion(){const button=$('#motionToggle');button.setAttribute('aria-label',paused?'Reanudar animación':'Pausar animación');button.setAttribute('aria-pressed',String(paused));button.innerHTML=`<svg><use href="#i-${paused?'play':'pause'}"/></svg>`;draw();}
  $('#motionToggle').addEventListener('click',()=>{paused=!paused;updateMotion();});
  reducedMotion.addEventListener('change',()=>{paused=reducedMotion.matches;updateMotion();});
  new ResizeObserver(draw).observe(canvas);
  new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;},{threshold:0}).observe(canvas);
  document.fonts.ready.then(draw);updateMotion();frame=requestAnimationFrame(animate);
  window.addEventListener('pagehide',()=>cancelAnimationFrame(frame));
})();
