/* =====================================================================
   8. INTERFACE
   ===================================================================== */
function toast(t,good){const e=document.createElement('div');e.className='toast'+(good?' good':'');e.textContent=t;$('toasts').append(e);while($('toasts').children.length>3)$('toasts').firstChild.remove();setTimeout(()=>e.remove(),3400)}
/* Ne touche au DOM que si le contenu a changé */
const last=new WeakMap();
function put(el,html){if(last.get(el)===html)return;last.set(el,html);const id=el.contains(document.activeElement)&&document.activeElement.id;el.innerHTML=html;if(id)$(id)?.focus()}
const costHTML=(g,f=0)=>`${g?`<span class="cost ${S.gold<g?'no':''}">${ic('coin')}${fmt(g)}</span>`:''}${f?`<span class="cost ${S.food<f?'no':''}">${ic('food')}${fmt(f)}</span>`:''}`;
const foodIcon=f=>ic(f==='baies'?'food':f);
const timerHTML=(o)=>`<div class="bar"><i data-p="${o.end}" data-d="${o.dur}"></i><span data-t="${o.end}"></span></div>`;
function live(){const now=Date.now();for(const e of document.querySelectorAll('[data-t]'))e.textContent=Math.max(0,Math.ceil((e.dataset.t-now)/1e3))+' s';for(const e of document.querySelectorAll('[data-p]'))e.style.width=clamp(1-(e.dataset.p-now)/e.dataset.d,0,1)*100+'%'}

let tab='enc', buildOpen=false, zone='foret';
function refresh(){
  if(!S||slot<0)return;
  const gc=goldCap(),fc=foodCap(),l=HQ(),nx=HQ_UP[l-1];
  put($('plate'),`<span class="niv"><svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-star"/></svg><b>${l}</b></span><span><b>${esc(S.name)}</b><i class="xp"><i style="width:${nx?clamp(S.hearts/nx.h,0,1)*100:100}%"></i></i><small>${'★'.repeat(S.et)}<span style="opacity:.3">${'★'.repeat(5-S.et)}</span></small></span>`);
  put($('chant'),`${ic('hammer')}<b>${BUILDERS-works()} / ${BUILDERS}</b>`);
  const pill=(id,v,k,sub)=>{const e=$(id);e.children[0].style.width=clamp(k,0,1)*100+'%';put(e.children[2],`${fmt(v)}<small>${sub}</small>`)};
  pill('p-gold',S.gold,S.gold/gc,'max '+fmt(gc));pill('p-food',S.food,S.food/fc,'max '+fmt(fc));pill('p-heart',S.hearts,nx?S.hearts/nx.h:1,nx?`${fmt(nx.h)} : niv. ${l+1}`:'niveau max');
  const f=feteNow();$('d-gift').textContent=giftReady()?'!':'';$('d-menu').textContent=menuNews()?'!':'';
  const rip=!pl&&!sel&&!buildOpen?ripe().length:0,ud=undoOk(),busy=buildOpen||!!sel||!!pl,qr=QUESTS.filter(q=>!S.q.includes(q.id)).slice(0,3).filter(q=>{const[v,m]=q.v(S);return v>=m}).length;
  $('side').classList.toggle('hide',busy);$('allb').classList.toggle('hide',rip<3);if(rip>2)put($('allb'),`${ic('coin')}Tout récolter (${rip})`);$('undo').classList.toggle('hide',!ud||!!S.tu);
  $('quests').classList.toggle('hide',!opt.obj);$('qpill').classList.toggle('hide',!!opt.obj||busy||!!S.tu);$('qpill').classList.toggle('ok',qr>0);put($('qpill').lastElementChild,qr?`${qr} à récupérer`:'Objectifs');
  put($('qlist'),QUESTS.filter(q=>!S.q.includes(q.id)).slice(0,3).map(q=>{const[v,m]=q.v(S),ok=v>=m;return`<button class="q ${ok?'ok':''}" data-act="quest" data-a="${q.id}"><span>${q.n}<small>${ok?'À récupérer':(m>1?`${fmt(Math.min(v,m))} / ${m} · `:'')+HOWTO[q.id]}</small></span>${q.g?`<span class="cost" style="flex:none">${ic('coin')}${q.g}</span>`:`<span class="cost" style="flex:none">${ic('heart')}${q.h}</span>`}</button>`}).join('')||'<p class="q">Bravo, tous les objectifs sont atteints !</p>');
  $('qfold').textContent=$('quests').classList.contains('open')?'Un seul':'Voir les 3';
  $('event').classList.toggle('hide',!ev);if(ev)put($('event'),`${ev.n} <b data-t="${ev.end}"></b>`);
  $('d-mis').textContent=patients().length||(!S.tu&&!S.m.length&&SPS.some(k=>!S.al[k]&&!missionLock(k))?'!':'');
  $('d-build').textContent=S.tu||works()>=BUILDERS?'':newTypes().length||'';$('d-al').textContent=Math.max(0,alCount(S)-S.vu)||'';
  $('dock').classList.toggle('hide',buildOpen||!!sel||!!pl);$('build').classList.toggle('hide',!buildOpen||!!pl);$('sel').classList.toggle('hide',!sel||!!pl);$('place').classList.toggle('hide',!pl);
  if(buildOpen&&!pl)renderBuild();
  if(sel&&!pl)renderSel();
  if(pl)renderPlace();
  if(modalRender)put($('mbody'),modalRender());
  live();
}
function renderBuild(){
  put($('tabs'),[['enc','Enclos'],['bat','Bâtiments'],['dec','Décorations']].map(([k,n])=>`<button class="btn ${tab===k?'coral':'plain'}" id="tab-${k}" data-act="tab" data-a="${k}">${n}</button>`).join(''));
  const open=t=>!buildLock(t);   // ce qui est disponible passe devant
  put($('tray'),TYPES.filter(t=>B[t].cat===tab&&(!B[t].sea||S.inv[t]>0)).sort((a,b)=>open(b)-open(a)).map(t=>{const d=B[t],why=buildLock(t);return`<button class="card ${why?'lock':''}" id="c-${t}" data-act="pick" data-a="${t}"><img src="${thumb(t)}" alt=""><b>${d.n}</b>${why?`<small>${why}</small>`:`${d.craft?`<span class="cost">En réserve : ${S.inv[t]}</span>`:costHTML(buildCost(t))}<small>${isDec(t)?(d.joy?`Attrait +${d.joy} %`:'Pour guider'):`${S.b.filter(b=>b.t===t).length} / ${d.max[HQ()-1]}`}</small>`}</button>`}).join(''));
}
/* Fiche d'un bâtiment : act = gros boutons du bas, st et extra = fenêtre Infos */
function selData(b){
  const d=B[b.t],u=upCost(b),r=rate(b),now=Date.now(),st=[],act=[];let extra='';
  if(b.t==='hq')st.push(`${ic('coin')}${r} / min à l'accueil`,`${ic('hammer')}${works()} / ${BUILDERS} chantiers`,`Attrait du parc : +${joy()} % d'or (max ${JOY_MAX} %)`,`Équipe : ${teamMax()} place${teamMax()>1?'s':''}`);
  if(b.job){extra+=`${timerHTML(b.job)}<span class="stat">${jobInfo(b.job.k).n}</span>`;act.push(`<button class="btn sun" data-act="speed" data-a="j${b.id}">${ic('clock')}Accélérer</button>`)}
  if(b.t==='jardin'&&b.l)act.push(`<button class="btn coral" data-act="kitchen" data-a="${b.id}">${ic('gamelle')}Cuisiner</button>`);
  if(b.t==='atelier'&&b.l){st.push(`Fabrique jusqu'au niveau ${b.l}`);act.push(`<button class="btn coral" data-act="workshop">${ic('hammer')}Fabriquer</button>`)}
  if(b.t==='garage'&&b.l){st.push(`Équipe : ${S.team.map(k=>HERO[k].n).join(', ')}`,`Équipement : ${GEAR[S.gear].n}`,`Spécialistes : niv. ${b.l} max`);act.push(`<button class="btn coral" data-act="garage">${ic('jeep')}Mon équipe</button>`)}
  if(b.t==='accueil'&&b.l){st.push(`${ic('coin')}${fmt(r)} / min`,`${vis.filter(v=>!v.masc).length} visiteurs`);act.push(`<button class="btn coral" data-act="vip">${ic('star')}Demande VIP</button>`)}
  if(isShop(b.t)&&b.l)st.push(`${ic('coin')}${fmt(r)} / min, plus chaque vente`,`Caisse : ${fmt(capOf(b))} max`,`${vis.filter(v=>v.want===b.t).length} visiteurs en ont envie`,`${S.st.ventes} ventes en tout`);
  if(b.t==='jardin'&&b.l)st.push(`${ic('food')}${r} / min`,`Panier : ${fmt(capOf(b))} max`);
  if(b.t==='silo'&&b.l)st.push(`${ic('coin')}+${fmt(SILO_G[b.l-1])} de stockage`,`${ic('food')}+${fmt(SILO_F[b.l-1])} de stockage`);
  if(b.t==='clinique'&&b.l){st.push(`${ic('bed')}${patients().length} / ${beds()} lits occupés`);extra=patients().map(a=>`<button class="mini" id="pt${a.id}" data-act="care" data-a="${a.id}"><img src="${animalURL(a.sp,a.ra)}" alt="">${a.h?'Guéri : installer '+esc(a.n):'Soigner : '+AN[a.sp].n}</button>`).join('');const pa=patients()[0];act.push(pa?`<button class="btn coral" data-act="care" data-a="${pa.id}">${ic('heart')}${pa.h?'Installer':'Soigner'}</button>`:`<button class="btn coral" data-act="missions">${ic('jeep')}Missions</button>`)}
  if(isEnc(b.t)&&b.l){
    const list=inside(b),hungry=list.length&&b.fed<now;
    st.push(`${ic('paw')}${list.length} / ${slots(b)} animaux`,`${ic('coin')}${fmt(r)} / min`);const bo=bonds(b);
    if(list.length)st.push(`Bonheur ${mood(b)} / 100${hungry?' (ils ont faim)':''}`,`Propreté ${Math.round(propre(b)*100)} %`);if(bo.length)st.push('Affinités : '+bo.join(', '));
    const nw=nestWhy(b);if(nw)st.push(nw==='ok'?`${ic('heart')}Bébé en route : ${Math.floor(b.nb/NEST*100)} %`:`${ic('heart')}Bébé possible, mais ${nw}`);
    extra=list.map(a=>`<button class="mini" id="an${a.id}" data-act="animal" data-a="${a.id}"><img src="${animalURL(a.sp,a.ra,a.cos,a.ne)}" alt="">${esc(a.n)}${a.ne?' (bébé)':''} <small>${needs(a,b).filter(x=>x[1]).length}/3 besoins</small></button>`).join('');
    if(list.length)act.push(`<button class="btn ${hungry?'coral':'sea'}" id="feed" data-act="feed">${ic('gamelle')}Nourrir<span class="cost">${ic('food')}${mealCost(b)}</span></button>`,`<button class="btn sea" id="cln" data-act="clean">${ic('balai')}Nettoyer</button>`);else act.push(b.t==='legende'?`<button class="btn coral" data-act="legendes">${ic('star')}Les légendes</button>`:`<button class="btn coral" data-act="missions" data-a="${b.t}">${ic('jeep')}Sauver un animal</button>`);
  }
  if(isEnc(b.t)&&b.l)act.push(`<button class="btn plain" id="toy" data-act="toys">${ic('jouet')}Jouets ${b.j.length} / 4</button>`);
  if(isEnc(b.t)&&b.l)act.push(`<button class="btn plain" id="skn" data-act="skins">${ic('pinceau')}Décor</button>`);
  if(d.joy)st.push(`Attrait du parc +${d.joy} %`);
  if(b.up){extra+=timerHTML(b.up);act.unshift(`<button class="btn sun" data-act="speed" data-a="b${b.id}">${ic('clock')}Accélérer</button>`)}
  else if(u){const why=upgradeWhy(b);act.unshift(`<button class="btn ${why?'off':''}" id="upg" data-act="upgrade">${ic('up')}Niveau ${b.l+1} ${costHTML(u.g,u.f)}</button>`);if(b.t==='hq'||S.hearts<u.h)st.push(`${ic('heart')}${fmt(S.hearts)} / ${u.h} pour le niveau ${b.l+1}`)}
  act.push(`<button class="btn plain" id="mv" data-act="move">${ic('move')}Déplacer</button>`,`<button class="btn plain" id="rot" data-act="rotate">${ic('pivot')}Pivoter</button>`);
  if(!isDec(b.t)&&b.t!=="hq"&&b.l)act.push(`<button class="btn plain" id="sell" data-act="sell">${ic("x")}Démonter</button>`);
  if(isDec(b.t))act.push(`<button class="btn plain" id="rm" data-act="remove">${ic(d.craft?'down':'coin')}${d.craft?'En réserve':`Ranger +${Math.floor(d.cost/2)}`}</button>`);
  return{act,st,extra};
}
let infoId=0;
function infosHTML(){
  const b=byId(infoId);if(!b)return'<p class="center">Ce bâtiment n’est plus là.</p>';const{st,extra}=selData(b),d=B[b.t];
  return`<div class="fiche"><img src="${thumb(b.t,Math.max(1,b.l),b.sk)}" alt=""><div><p>${d.d||'Une jolie touche pour tes visiteurs.'}</p><div class="row">${st.map(s=>`<span class="stat">${s}</span>`).join('')}</div>${extra?`<div class="row">${extra}</div>`:''}</div></div>`;
}
/* Bâtiment touché : son nom, puis une rangée de gros boutons */
function renderSel(){
  const b=byId(sel);if(!b){sel=null;return}const{act}=selData(b),d=B[b.t],hungry=isEnc(b.t)&&b.l&&inside(b).length;
  put($('info'),`<h2>${d.n}${isDec(b.t)?'':` <span class="lvl">${b.l?`niv. ${b.l}`:'chantier'}</span>`}${hungry?` <span class="lvl hap">${ic('heart')}${mood(b)} %</span>`:''} <button class="lvl" data-act="unsel" aria-label="Fermer">✕</button></h2><div class="acts"><button class="btn sea" id="inf" data-act="infos">${ic('info')}Infos</button>${act.join('')}</div>`);
}
function renderPlace(){
  put($('place'),pl.paint?`<p>Touche ou glisse sur l'herbe : ${B[pl.t].n} (${B[pl.t].craft?`${S.inv[pl.t]||0} en réserve`:`${ic('coin')}${B[pl.t].cost} par case`})</p><div class="row">${undoOk()?`<button class="btn plain" data-act="undo">${ic('undo')}Annuler</button>`:''}<button class="btn" id="pend" data-act="place-end">${ic('ok')}Terminé</button></div>`
   :`<p>${pl.ok?`Glisse ${B[pl.t].n} où tu veux, puis valide`:'Cet endroit est déjà pris'}</p><div class="row"><button class="btn plain" data-act="place-end">${ic('x')}${pl.n?'Terminé':'Annuler'}</button><button class="btn ${pl.ok?'':'off'}" id="pok" data-act="place-ok">${ic('ok')}${pl.id?'Poser ici':'Construire'}</button></div>`);
}

/* ---------- Fenêtres ---------- */
let modalKind='',modalRender=null,modalClose=null,modalFrom=null;
function openModal(title,html,o={}){
  if(!modalKind)modalFrom=document.activeElement;else if(modalClose){const f=modalClose;modalClose=null;f()}
  modalKind=o.kind||'info';modalRender=typeof html==='function'?html:null;modalClose=o.onClose||null;
  $('mtitle').textContent=title;const m=$('mbody');last.delete(m);put(m,modalRender?modalRender():html);m.scrollTop=0;
  document.querySelector('.sheet').style.setProperty('--w',o.w||'780px');$('modal').classList.remove('hide');live();
  (m.querySelector('[autofocus]')||m.querySelector('button:not(.off)')||document.querySelector('.sheet .x')).focus({preventScroll:true});
}
function closeModal(){
  if(!modalKind)return;const f=modalClose;modalKind='';modalRender=modalClose=null;$('modal').classList.add('hide');last.delete($('mbody'));$('mbody').innerHTML='';if(f)f();
  if(modalFrom?.isConnected)modalFrom.focus({preventScroll:true});
  if(partyQueue&&!modalKind){const p=partyQueue;partyQueue=null;p()}refresh();
}

function missionsHTML(){
  const pos={foret:[120,60],marais:[350,52],banquise:[580,62],ferme:[120,146],savane:[350,140],jungle:[580,148],lagon:[120,232],ocean:[350,228],volcan:[580,234],montagne:[120,318],voliere:[350,314],nocturne:[580,320]},col={montagne:['#a9b7c9','#7886a0'],voliere:['#a5dcf0','#63aecb'],nocturne:['#6d78b8','#454f8a'],ferme:['#b9d96c','#86a83f'],ocean:['#3f86d0','#28609c'],volcan:['#7d6864','#52413f'],marais:['#a3b85c','#6f8640'],foret:['#c98d5a','#8f5d38'],savane:['#f0c465','#cf9434'],lagon:['#5fd0c8','#2e9f9f'],banquise:['#f4fbff','#b2d6ea'],jungle:['#7cc552','#4a8f34']};
  const map=`<svg id="map" viewBox="0 0 700 362" role="group" aria-label="Carte des zones"><rect width="700" height="362" fill="#3aafc4"/><g stroke="#ffffff50" stroke-width="3" fill="none" stroke-linecap="round"><path d="M30 40q9-7 18 0M620 60q9-7 18 0M250 40q9-7 18 0M640 130q9-7 18 0M230 250q9-7 18 0M420 250q9-7 18 0M30 140q9-7 18 0"/></g><path d="M120 60Q230 30 350 52T580 62Q660 110 580 148T350 140 120 146Q40 190 120 232T350 228 580 234Q660 280 580 320T350 314 120 318" fill="none" stroke="#fff6e0" stroke-width="5" stroke-dasharray="2 13" stroke-linecap="round"/>${ENC.filter(k=>k!=='legende').map(k=>{const[x,y]=pos[k],[a,b]=col[k],on=k===zone,sp=SPS.find(s=>AN[s].b===k),lock=HQ()<AN[sp].hq;return`<g data-act="zone" data-a="${k}" id="z-${k}" tabindex="0" role="button" aria-label="${ZONES[k].n}"><path transform="translate(${x} ${y}) scale(1 .8)" d="M-82 6C-86-24-40-48 0-42S84-30 82 4 40 40-4 40-78 34-82 6z" fill="#f9e2a4" stroke="${on?'#fff':'#ffffff00'}" stroke-width="6"/><path transform="translate(${x} ${y}) scale(1 .8)" d="M-68 2C-70-20-34-37 2-33S70-24 68 1 34 28-4 28-65 24-68 2z" fill="${b}"/><path transform="translate(${x} ${y-6}) scale(1 .8)" d="M-68 2C-70-20-34-37 2-33S70-24 68 1 34 28-4 28-65 24-68 2z" fill="${a}"/><image href="${animalURL(sp)}" x="${x-29}" y="${y-52}" width="58" height="58" ${lock?'style="filter:brightness(0) opacity(.3)"':''}/><rect x="${x-113}" y="${y+4}" width="226" height="32" rx="16" fill="${on?'#ff7350':'#4a2c1a'}"/><text x="${x}" y="${y+28}" text-anchor="middle" fill="#fff" font-size="24" font-weight="800">${ZONES[k].n}</text></g>`}).join('')}</svg>`;
  const run=S.m.map(m=>`<div class="box row"><img src="${animalURL(m.sp)}" alt="" width="44" height="44">En route : ${AN[m.sp].n}${timerHTML(m)}<button class="btn sun" data-act="speed" data-a="m${m.id}">${ic('clock')}Accélérer</button></div>`).join('');
  const pat=patients().length?`<div class="box row">${patients().map(a=>`<button class="mini" id="mp${a.id}" data-act="care" data-a="${a.id}"><img src="${animalURL(a.sp)}" alt="">${a.h?'Installer':'Soigner'} : ${AN[a.sp].n}</button>`).join('')}</div>`:'';
  const rk=ZONES[zone].risk,team=lvlOf('garage')?`<div class="box row"><b>${ZONES[zone].n} : zone ${RISK[rk].toLowerCase()}</b><span class="stat">Équipe : ${S.team.map(k=>HERO[k].n).join(', ')}</span><span class="stat">${ic(GEAR[S.gear].ic)}${GEAR[S.gear].n}</span><button class="btn plain" data-act="garage">Modifier</button></div>`:`<div class="box"><b>${ZONES[zone].n} : zone ${RISK[rk].toLowerCase()}.</b> Construis le Garage pour partir avec une équipe et de l'équipement.</div>`;
  const nt=night()>.5?`<div class="box row"><b>Mission de nuit</b><span class="stat">Conduis toi-même : +15 % de chances de race rare</span></div>`:'';
  return`<div class="split"><div>${map}</div><div>`+run+pat+nt+team+SPS.filter(k=>AN[k].b===zone).map(k=>{const a=AN[k],why=missionLock(k),hid=HQ()<a.hq;return`<div class="an ${hid?'lock':''}"><img src="${animalURL(k)}" alt=""><div><b>${a.n}</b> <span class="rar r${a.r}">${RAR[a.r]}</span><p>${a.why}</p><span class="stat">${ic('coin')}${R_GOLD[a.r]} / min</span> <span class="stat">${ic('heart')}+${R_HEART[a.r]}</span></div><div class="row">${why?`<span class="stat">${why}</span>`:`<button class="btn coral" id="dr-${k}" data-act="drive" data-a="${k}">${ic('jeep')}${RIDE[rideOf(k)]} ${costHTML(0,mCost(k))}</button><button class="btn plain" id="se-${k}" data-act="send" data-a="${k}">${ic('clock')}Envoyer (${mTime(k)} s)</button>`}</div></div>`}).join('')+'</div></div>';
}
/* Récompense quand toutes les espèces d'un biome sont connues */
const bioDone=z=>SPS.filter(k=>AN[k].b===z).every(k=>S.al[k]);
const bioGold=z=>400*Math.max(...SPS.filter(k=>AN[k].b===z).map(k=>AN[k].hq));
function openAlbum(){
  const all=SPS.reduce((n,k)=>n+AN[k].races.length,0);
  S.vu=alCount(S);refresh();
  openModal(`Carnet de sauvetage : ${SPS.filter(k=>S.al[k]).length} / ${SPS.length} espèces`,`<div class="choices" style="margin-bottom:12px"><span class="stat">${ic('paw')}${racesOf(S)} / ${all} races</span><span class="stat">${ic('jeep')}${S.st.missions} missions</span><span class="stat">${ic('heart')}${S.st.rescued} sauvetages</span><span class="stat">${S.st.fed} repas, ${S.st.treats} friandises</span></div>`+ENC.map(z=>`<div class="row"><h3>${BIO[z]}</h3>${S.bio.includes(z)?`<span class="stat">${ic('ok')}Biome complété</span>`:bioDone(z)?`<button class="btn sun" data-act="bio" data-a="${z}">${ic('star')}Ma récompense</button>`:`<span class="stat">${SPS.filter(k=>AN[k].b===z&&S.al[k]).length} / ${SPS.filter(k=>AN[k].b===z).length} : ${fmt(bioGold(z))} or, 15 cœurs et un trophée</span>`}</div><div class="grid">${SPS.filter(k=>AN[k].b===z).map(k=>`<button class="sp ${S.al[k]?'':'un'}" data-act="species" data-a="${k}"><img src="${animalURL(k)}" alt="">${S.al[k]?AN[k].n:'???'}<br><span class="rar r${AN[k].r}">${RAR[AN[k].r]}</span><br><small>${(S.al[k]||[]).filter(Boolean).length} / ${AN[k].races.length} races</small></button>`).join('')}</div>`).join(''),{kind:'album'});
}
/* Confirmation intégrée (les boîtes natives sont bloquées dans certains cadres) */
let onYes=null;
function ask(title,text,yes,fn){onYes=fn;openModal(title,`<div class="center"><p>${esc(text)}</p><div class="choices"><button class="btn plain" data-act="close">Non, annuler</button><button class="btn coral" data-act="yes">${esc(yes)}</button></div></div>`,{w:'460px'})}

/* ---------- Fiche d'une espèce (Carnet) ---------- */
function speciesHTML(k){
  const a=AN[k],d=DIET[a.diet],got=S.al[k];
  return`<div class="center"><div class="grid">${a.races.map((r,i)=>`<div class="sp ${got[i]?'':'un'}"><img src="${animalURL(k,i)}" alt="">${got[i]?r.n:'À découvrir'}<br><small>${got[i]?`Sauvé ${got[i]} fois`:'???'}${got[i]&&r.g?`<br>Or +${r.g} %`:''}${got[i]&&r.j?`<br>Bonheur +${r.j}`:''}</small></div>`).join('')}</div>
  <div class="choices"><span class="rar r${a.r}">${RAR[a.r]}</span><span class="stat">Biome ${BIO[a.b]}</span><span class="stat">${d.n}, adore : ${TREATS[d.t].n}</span><span class="stat">${ic('coin')}${R_GOLD[a.r]} / min</span></div>
  <p><b>Le savais-tu ?</b> ${a.fact}</p><p>${got.reduce((x,y)=>x+y,0)>1?`<b>Son secret :</b> ${FACT2[k]}`:'Accueille cette espèce une deuxième fois pour découvrir son secret.'}</p><p><b>Ce qu'il lui faut :</b> ${needs({sp:k,e:0},null).map(x=>x[0]).join(' · ')}</p><p>Meilleurs amis : <b>${a.amis.map(x=>AN[x].n).join(', ')}</b>. Ensemble, ils rendent leur enclos plus heureux.</p><button class="btn" data-act="album">Retour au Carnet</button></div>`;
}
/* ---------- Fiche d'un animal du parc ---------- */
function animalHTML(id){
  const a=S.a.find(x=>x.id===id);if(!a)return'<p class="center">Cet animal est parti découvrir le monde.</p>';
  const s=AN[a.sp],r=raceOf(a),d=DIET[s.diet],now=Date.now(),mv=S.b.filter(b=>b.t===s.b&&b.l&&b.id!==a.e);
  return`<div class="center"><img src="${animalURL(a.sp,a.ra,a.cos,a.ne)}" alt="" width="180" height="180" id="aimg"><p><b>${r.n}</b> <span class="rar r${s.r}">${RAR[s.r]}</span></p><div class="choices"><span class="stat">${ic('heart')}Amitié ${a.am} %</span>${a.ne?`<span class="stat">Bébé, grandit dans <b data-t="${a.ne+GROW}"></b></span>`:''}<span class="stat">${d.n}</span>${r.g?`<span class="stat">Or +${r.g} %</span>`:''}${r.j?`<span class="stat">Bonheur +${r.j}</span>`:''}<span class="stat">Ami : ${s.amis.map(x=>AN[x].n).join(', ')}</span></div>
  <div class="choices"><button class="btn" data-act="pet" data-a="${id}">${ic('heart')}Caresser</button><button class="btn plain" data-act="species" data-a="${a.sp}">${ic('book')}Voir la fiche</button></div></div>
  <div class="box"><h3>Ses besoins</h3><div class="row">${needs(a).map(([n,ok])=>`<span class="stat" ${ok?'style="background:#cfe9b2"':''}>${ok?ic('ok'):''}${n}</span>`).join('')}${needs(a)[2][1]?'':`<button class="btn plain" data-act="toys" data-a="${a.e}">Lui offrir son jouet</button>`}</div></div>
  <div class="box"><h3>Son prénom</h3><div class="row"><input type="text" id="arn" maxlength="14" value="${esc(a.n)}" aria-label="Prénom de l'animal" style="flex:1 1 160px;width:auto"><button class="btn" data-act="aname" data-a="${id}">Renommer</button></div></div>
  <div class="box"><h3>Friandise</h3>${a.bo>now?`<p>Il se régale : revenus x${String(a.bk).replace('.',',')} pendant encore <b data-t="${a.bo}"></b></p>`:`<div class="row">${Object.keys(TREATS).map(k=>`<button class="btn ${S.tr[k]?d.t===k?'coral':'plain':'off'}" id="tr-${k}" data-act="treat" data-a="${id}:${k}">${ic(TREATS[k].ic)}${TREATS[k].n} (${S.tr[k]})</button>`).join('')}</div>`}</div>
  <div class="box"><h3>Accessoire</h3>${S.cos.length?`<div class="row"><button class="btn ${a.cos?'plain':'coral'}" data-act="dress" data-a="${id}:">Aucun</button>${S.cos.map(k=>`<button class="btn ${a.cos===k?'coral':'plain'}" id="co-${k}" data-act="dress" data-a="${id}:${k}">${COS[k].n}</button>`).join('')}</div>`:`<p>Fabrique des accessoires à l'Atelier pour l'habiller.</p>`}</div>
  <div class="box"><h3>Son enclos</h3><div class="row">${mv.map((b,i)=>{const full=inside(b).length>=slots(b);return`<button class="btn ${full?'off':'plain'}" data-act="moveto" data-a="${id}:${b.id}">${ic('move')}${B[b.t].n} n° ${S.b.filter(x=>x.t===b.t).indexOf(b)+1} (${inside(b).length} / ${slots(b)})</button>`}).join('')||`<p>Pas d'autre enclos ${BIO[s.b]} pour le moment.</p>`}${s.b==='legende'||a.ne?'':`<button class="btn plain" data-act="wild" data-a="${id}">Rendre à la nature</button>`}</div></div>`;
}
/* ---------- Cuisine ---------- */
let kitId=0;
const treatFans=t=>SPS.filter(k=>DIET[AN[k].diet].t===t).map(k=>AN[k].n).slice(0,4).join(', ');
function kitchenHTML(){
  const b=byId(kitId);if(!b)return'';
  return`${b.job?`<div class="box row">${jobInfo(b.job.k).n}${timerHTML(b.job)}<button class="btn sun" data-act="speed" data-a="j${b.id}">${ic('clock')}Accélérer</button></div>`:''}${Object.keys(TREATS).map(k=>{const t=TREATS[k];return`<div class="an"><div style="padding:10px">${ic(t.ic).replace('class="ic"','class="ic" style="width:56px;height:56px"')}</div><div><b>${t.n}</b> <span class="stat">En réserve : ${S.tr[k]}</span><p>Régal de : ${treatFans(k)}...</p></div><div class="row"><button class="btn ${b.job||S.food<t.f?'off':'coral'}" id="k-${k}" data-act="job" data-a="${b.id}|tr:${k}">Préparer ${t.q+Math.floor(b.l/2)} ${costHTML(0,t.f)}</button></div></div>`}).join('')}<p class="center" style="margin-top:12px">Touche un animal sur la carte pour lui offrir une friandise. Sa préférée double ses revenus.</p>`;
}
/* ---------- Atelier ---------- */
let wTab='dec';
function cosURL(k){return animalURL('panda',0,k)}
function workshopHTML(){
  const b=first('atelier');if(!b)return'';
  const card=(k,img,own,extra='')=>{const j=jobInfo(k),lock=b.l<j.l;return`<div class="sp" style="display:flex;flex-direction:column;gap:5px;cursor:default"><img src="${img}" alt="" style="object-fit:contain">${j.n}${extra}${own||`<button class="btn ${b.job||lock||S.gold<j.g?'off':'coral'}" style="margin-top:auto;padding:6px" id="w-${k.replace(':','-')}" data-act="job" data-a="${b.id}|${k}">${lock?`Atelier niv. ${j.l}`:costHTML(j.g)}</button>`}</div>`};
  const list={dec:()=>TYPES.filter(t=>B[t].craft).map(t=>card('dec:'+t,thumb(t),'',`<small>Attrait +${B[t].joy} % · réserve : ${S.inv[t]||0}</small>`)),
    sk:()=>[1,2].map(i=>card('sk:'+i,thumb('foret',2,i),S.sk.includes(i)?'<span class="stat">Possédé</span>':'',`<small>Bonheur +${SKINS[i].j}</small>`)),
    th:()=>Object.keys(THEMES).map(k=>{const c=THEMES[k].c,sw=`data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><path d="M40 14l36 22-36 22L4 36z" fill="${c[1]}"/><path d="M4 36l36 22v8L4 44zM76 36L40 58v8l36-22z" fill="${c[3]}"/><circle cx="40" cy="24" r="15" fill="${THEMES[k].t[1]}"/><circle cx="35" cy="20" r="8" fill="${THEMES[k].t[2]}"/><path d="M38 34h4v9h-4z" fill="#8a5a34"/></svg>`)}`;const own=S.own.includes(k)?`<button class="btn ${S.th===k?'':'plain'}" style="margin-top:auto" data-act="theme" data-a="${k}">${S.th===k?'Actif':'Appliquer'}</button>`:'';return k==='ete'?`<div class="sp" style="display:flex;flex-direction:column;gap:5px"><img src="${sw}" alt="">Thème Été${own}</div>`:card('th:'+k,sw,own)}),
    cos:()=>Object.keys(COS).map(k=>card('cos:'+k,cosURL(k),S.cos.includes(k)?'<span class="stat">Possédé</span>':''))};
  return`<div class="row" style="justify-content:center">${[['dec','Décors'],['sk','Skins'],['th','Saisons'],['cos','Accessoires']].map(([k,n])=>`<button class="btn ${wTab===k?'coral':'plain'}" id="wt-${k}" data-act="wtab" data-a="${k}">${n}</button>`).join('')}</div>${b.job?`<div class="box row">${jobInfo(b.job.k).n}${timerHTML(b.job)}<button class="btn sun" data-act="speed" data-a="j${b.id}">${ic('clock')}Accélérer</button></div>`:''}<div class="grid" style="margin-top:12px;grid-template-columns:repeat(auto-fill,minmax(136px,1fr))">${list[wTab]().join('')}</div>`;
}
/* ---------- Garage ---------- */
function heroCost(k){const l=S.hero[k];return k==='soin'?SOIN_UP[l]:k==='masc'?MASC_UP[l]:HERO_UP[l-1]}
function garageHTML(){
  const gl=lvlOf('garage'),up=(k,l)=>l>=5?'<span class="stat">Niveau max</span>':l>=gl+(k==='masc'?0:0)?`<span class="stat">Garage niv. ${l+1} requis</span>`:`<button class="btn ${S.gold<heroCost(k)?'off':''}" id="hu-${k}" data-act="hero-up" data-a="${k}">${ic('up')}${l?`Niv. ${l+1}`:k==='soin'?'Engager':'Adopter'} ${costHTML(heroCost(k))}</button>`;
  return`<p class="center">Choisis jusqu'à ${teamMax()} spécialiste${teamMax()>1?'s':''} pour les missions.</p>${Object.keys(HERO).map(k=>{const l=S.hero[k],on=S.team.includes(k);return`<div class="an"><img src="${heroURL(k)}" alt="" style="border-radius:18px"><div><b>${HERO[k].n}</b> <span class="lvl">niv. ${l}</span><p>${HERO[k].d(l)}</p></div><div class="row"><button class="btn ${on?'coral':'plain'}" id="tm-${k}" data-act="team" data-a="${k}">${on?ic('ok')+'Dans l’équipe':'Choisir'}</button>${up(k,l)}</div></div>`}).join('')}
  <div class="an"><img src="${animalURL(S.av,0,'echarpe')}" alt=""><div><b>Mascotte ramasseuse</b> ${S.hero.masc?`<span class="lvl">niv. ${S.hero.masc}</span>`:''}<p>${S.hero.masc?`Ramasse une récolte toutes les ${MASC_T[S.hero.masc-1]} secondes.`:'Elle se promène dans le parc et ramasse les récoltes pour toi.'}</p></div><div class="row">${up('masc',S.hero.masc)}</div></div>
  <div class="an"><img src="${heroURL('soin')}" alt="" style="border-radius:18px"><div><b>Soigneur du parc</b> ${S.hero.soin?`<span class="lvl">niv. ${S.hero.soin}</span>`:''}<p>${S.hero.soin?`Nourrit ou nettoie un enclos toutes les ${SOIN_T[S.hero.soin-1]} secondes, même pendant ton absence.`:'Il nourrit et nettoie les enclos tout seul. Il se sert dans ta réserve de nourriture.'}</p></div><div class="row">${up('soin',S.hero.soin)}</div></div>
  <div class="box"><h3>Équipement</h3><div class="row">${Object.keys(GEAR).map(k=>{const g=GEAR[k];return`<button class="btn ${S.gear===k?'coral':gl<g.l?'off':'plain'}" id="ge-${k}" data-act="gear" data-a="${k}">${ic(g.ic)}${g.n} : ${gl<g.l?`Garage niv. ${g.l}`:g.d}</button>`}).join('')}</div></div><p class="center" style="margin-top:14px"><button class="btn coral" data-act="missions">${ic('jeep')}Partir en mission</button></p>`;
}
/* ---------- Accueil VIP ---------- */
function vipHTML(){
  const v=S.vip;if(!v)return`<div class="center"><p>Le prochain visiteur VIP est en route.</p><p>Il arrive dans <b data-t="${S.vipAt}"></b></p></div>`;
  const n=VIPS[v.k].c(v),ok=n>=v.m;
  return`<div class="center"><img src="${thumb('accueil',lvlOf('accueil'))}" alt="" style="height:130px"><p>Un visiteur VIP te demande :</p><h3 style="font-size:23px">${VIPS[v.k].n(v)}</h3><div class="bar" style="max-width:360px;margin-inline:auto"><i style="width:${clamp(n/v.m,0,1)*100}%"></i><span>${Math.min(n,v.m)} / ${v.m}</span></div><p>Son coffre : <b>${fmt(v.g)}</b> ${ic('coin')} et <b>${v.h}</b> ${ic('heart')}</p><div class="choices"><button class="btn plain" data-act="vip-skip">Autre demande</button><button class="btn ${ok?'coral':'off'}" id="vipok" data-act="vip-ok">${ok?'Ouvrir le coffre':'Pas encore prêt'}</button></div></div>`;
}
/* ---------- Famille, sauvegarde, aide ---------- */
function openFamily(){
  const t=familyTotals(),ps=[0,1,2,3].map(i=>[i,i===slot?S:readSlot(i)]).filter(x=>x[1]);
  openModal('Profils de la famille',`<div class="grid">${ps.map(([i,s])=>`<div class="sp" style="cursor:default"><img src="${animalURL(s.av)}" alt="">${esc(s.name)}<br><small>Niv. ${hqL(s)} · ${s.st.rescued} sauvetage${s.st.rescued>1?'s':''}</small>${i===slot?'<br><span class="stat">En jeu</span>':`<button class="btn coral" style="width:100%;margin-top:6px" data-act="switch" data-a="${i}">Jouer</button><button class="btn plain" style="width:100%;margin-top:8px" data-act="visit-slot" data-a="${i}">Visiter</button>`}</div>`).join('')}</div>
  <div class="box"><h3>Objectifs de famille</h3><p>Tous les profils participent, et chacun reçoit la récompense.</p>${FAMILY.map(f=>{const v=Math.min(t[f.k],f.m),done=S.fam.includes(f.id);return`<div class="row" style="margin-top:9px"><span style="flex:1 1 210px">${f.n}</span><div class="bar"><i style="width:${v/f.m*100}%"></i><span>${v} / ${f.m}</span></div>${done?`<span class="stat">${ic('ok')}Reçu</span>`:`<button class="btn ${v>=f.m?'sun':'off'}" data-act="fam" data-a="${f.id}">+${fmt(f.g)} ${ic('coin')}</button>`}</div>`}).join('')}</div>
  <div class="box row"><h3 style="flex:1">Mes amis</h3><button class="btn coral" data-act="amis">${ic('fam')}Voir mes amis (${S.ami.length})</button></div>
  <div class="box"><h3>Inviter quelqu'un à visiter mon parc</h3><p>Envoie un lien : ta famille voit ton parc sur son téléphone et peut t'offrir un cadeau. Le lien montre le nom du parc et les prénoms des animaux.</p><button class="btn sea" data-act="invite" style="margin-top:8px">${ic('share')}Envoyer mon parc</button></div>
  <div class="box"><h3>Mon Zooland</h3><div class="row"><input type="text" id="ren" maxlength="20" value="${esc(S.name)}" style="flex:1 1 180px;width:auto" aria-label="Nom du parc"><button class="btn" data-act="rename">Renommer</button><button class="btn sea" data-act="quit">Retour à l'accueil</button></div></div>`,{kind:'family'});
}
const exportCode=()=>JSON.stringify(S);
const importCode=t=>{try{return normalize(JSON.parse(t))}catch(e){return null}};
function openSave(){
  save();openModal('Sauvegarde',`<p class="center">Ta partie s'enregistre toute seule dans ce navigateur.${storageOK?'':' <b>Attention : ce navigateur bloque la sauvegarde, exporte ta partie.</b>'}</p>${saveTop()}<div class="box"><h3>Exporter</h3><p>Pour continuer sur un autre appareil ou garder une copie.</p><p>Dernière copie : ${new Date(S.ex).toLocaleDateString('fr-FR')}</p><div class="row" style="margin-top:8px">${navigator.canShare?`<button class="btn coral" data-act="send-save">${ic('share')}Envoyer ma copie</button>`:''}<button class="btn" data-act="download">Télécharger le fichier JSON</button><button class="btn plain" data-act="copy">Copier le texte</button></div></div><div class="box"><h3>Importer</h3><p>La partie importée remplace celle du profil « ${esc(S.name)} ».</p><input type="file" id="file" accept=".json,application/json" aria-label="Fichier de sauvegarde" style="margin:8px 0;max-width:100%"><textarea id="code" spellcheck="false" placeholder="Ou colle ici le texte copié" aria-label="Texte de sauvegarde"></textarea><button class="btn plain" data-act="import" style="margin-top:8px">Importer</button></div>`,{kind:'save',w:'600px'});
  $('file').addEventListener('change',async e=>{const f=e.target.files[0];if(f&&f.size<2e6){$('code').value=await f.text();ACT.import()}});
}
function openHelp(){
  openModal('Comment jouer',[['build','hammer','Construire','Ouvre le menu, choisis, fais glisser puis valide. Plusieurs chantiers peuvent avancer en même temps. Une flèche verte flotte au-dessus de ce que tu peux améliorer.'],['missions','jeep','Sauver','Choisis une zone et un animal. Conduis la jeep toi-même, ou envoie l’équipe pendant que tu fais autre chose.'],['','heart','Soigner','À la Clinique : nettoie, soigne et réconforte. Tu gagnes des cœurs et tu choisis son prénom.'],['','coin','Récolter','Touche les bulles au-dessus des bâtiments. Une bulle gamelle ou balai veut dire que l’enclos a besoin de toi.'],['','paw','Chouchouter','Touche un animal pour le caresser, le renommer, l’habiller ou lui offrir une friandise. Deux adultes de la même espèce, heureux et avec une place libre, peuvent avoir un bébé.'],['','star','Progresser','Améliore le Pavillon : il débloque biomes, animaux et places dans l’équipe. Réunis des amis dans le même enclos pour plus de bonheur.']].map(([,i,t,d])=>`<div class="an" style="grid-template-columns:60px 1fr"><div style="background:#7c4724;border-radius:16px;padding:8px">${ic(i).replace('class="ic"','class="ic" style="width:44px;height:44px;color:#fff"')}</div><div><b>${t}</b><p>${d}</p></div></div>`).join('')+'<p class="center" style="margin-top:14px">Sur la carte : glisse pour te déplacer, pince ou utilise la molette pour zoomer.</p>',{w:'620px'});
}
