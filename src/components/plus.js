/* =====================================================================
   ÉCRANS : jouets, étoiles, défis, légendes, amis, tutoriel d'installation
   ===================================================================== */
const barHTML=(v,m)=>`<div class="bar"><i style="width:${clamp(v/m,0,1)*100}%"></i><span>${fmt(Math.min(v,m))} / ${fmt(m)}</span></div>`;
/* Le point rouge du Menu : quelque chose à récupérer */
const menuNews=()=>{const f=feteNow();return!!(f&&f.shop.some(([k,n])=>(S.sea[f.k]||0)>=n&&!ownFete(k)))||starNow()>S.et||weekReady()||legReady()||troPret()};
let toyId=0;
function toysHTML(){
  const b=byId(toyId);if(!b)return'';const l=inside(b);
  return`<p class="center">Chaque espèce a son jouet préféré. Le bon jouet rend l'enclos plus heureux.</p><div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(140px,1fr))">${Object.keys(TOYS).map(k=>{const t=TOYS[k],own=b.j.includes(k),fans=l.filter(a=>WISH[a.sp][1]===k);return`<div class="sp" style="cursor:default;display:flex;flex-direction:column;gap:5px"><img src="${toyURL(k)}" alt="" style="object-fit:contain"><b>${t.n}</b><small>${fans.length?'Rêve de '+esc(fans.map(a=>a.n).join(', ')):'Personne ne le demande ici'}</small>${own?'<span class="stat">Installé</span>':`<button class="btn ${S.gold<t.g?'off':fans.length?'coral':'plain'}" style="margin-top:auto" id="ty-${k}" data-act="toy" data-a="${k}">${costHTML(t.g)}</button>`}</div>`}).join('')}</div>`;
}
const toyURL=k=>urlCache['t'+k]||(urlCache['t'+k]=(()=>{const cv=mk(140,120),c=cv.getContext('2d'),q={b:[2.250,1.900],p:[1.050,2.450],a:[1.350,.750],t:[.700,1.950]}[k],[x,y]=P(...q);c.translate(70,k==='a'?100:80);c.scale(1.7,1.7);c.translate(-x,-y);drawToys(c,{j:k},0,0);return cv.toDataURL()})());
/* ---------- Étoiles ---------- */
function etoilesHTML(){
  const n=starNow(),r=STAR_G[S.et],star=on=>`<svg class="ic" style="width:42px;height:42px;${on?'':'filter:grayscale(1) opacity(.35)'}"><use href="#i-star"/></svg>`;
  return`<div class="center"><div>${[0,1,2,3,4].map(i=>star(i<n)).join('')}</div>${r?n>S.et?`<button class="btn coral" data-act="star-ok">${ic('star')}Recevoir ma ${S.et+1}${S.et?'e':'re'} étoile : +${fmt(r[0])} or, +${r[1]} cœurs</button>`:`<p>Remplis un critère de plus pour ta ${S.et+1}${S.et?'e':'re'} étoile.</p>`:'<p><b>Parc cinq étoiles !</b> Tu as toutes les récompenses.</p>'}</div>
  ${STARS.map(s=>{const[v,m]=s.v(S),ok=v>=m;return`<div class="box row"><span style="flex:1 1 220px"><b>${ok?ic('star'):''} ${s.n}</b><br><small>${s.d}</small></span>${barHTML(v,m)}</div>`}).join('')}${S.nb?`<p class="center" style="margin-top:12px">Bonus nature : +${S.nb} % d'or, grâce à ${S.nat} ${S.nat>1?'animaux rendus':'animal rendu'} à la nature.</p>`:''}`;
}
/* ---------- Défis de la semaine ---------- */
const wkGold=()=>Math.round(goldCap()*.08);
function defisHTML(){
  const l=weekList(),all=l.every(d=>d.done);
  return`<p class="center">Trois petits défis, du lundi au dimanche. Si tu n'as pas le temps, tu ne perds rien.</p>${l.map(d=>`<div class="box row"><b style="flex:1 1 200px">${d.n}</b>${d.done?`<span class="stat">${ic('ok')}Réussi</span>`:barHTML(d.v,d.m)+`<button class="btn ${d.v>=d.m?'coral':'off'}" data-act="defi" data-a="${d.i}">+${fmt(wkGold())} ${ic('coin')} +8 ${ic('heart')}</button>`}</div>`).join('')}
  <div class="box row"><b style="flex:1 1 200px">Les trois réussis : grand cadeau</b>${S.wk.d.includes(3)?`<span class="stat">${ic('ok')}Reçu, bravo !</span>`:`<button class="btn ${all?'sun':'off'}" data-act="defi" data-a="3">${ic('gift')}+${fmt(wkGold()*2)} ${ic('coin')} +20 ${ic('heart')} et des friandises</button>`}</div>`;
}
/* ---------- Légendes ---------- */
function legendesHTML(){
  return Object.keys(LEG).map(k=>{
    const L=LEG[k],i=S.leg[k]||0,open=HQ()>=L.hq,done=i>3,room=S.b.some(b=>b.t==='legende'&&b.l&&inside(b).length<slots(b));let body,btn='';
    if(!open)body=`<p>Une histoire mystérieuse... au Pavillon niveau ${L.hq}.</p>`;
    else if(done)body=`<p>${L.fin}</p>`;
    else if(i>2){body=`<p>${L.fin}</p><p><b>${room?'Une place l’attend.':'Il lui faut une place dans un Jardin des légendes (Construire, onglet Enclos).'}</b></p>`;btn=room?`<button class="btn coral" data-act="leg-in" data-a="${k}">${ic('star')}L'accueillir</button>`:`<button class="btn plain" data-act="leg-build">Construire</button>`}
    else{const[t,g,f]=L.ch[i],[v,m]=f(S);body=`<p>${t}</p><p><b>${g}</b></p>${barHTML(v,m)}`;btn=v>=m?`<button class="btn coral" data-act="leg-next" data-a="${k}">La suite !</button>`:''}
    return`<div class="an ${done?'':'lock'}"><img src="${animalURL(k)}" alt=""><div><b>${done||i>2?AN[k].n:'???'}</b> ${open&&!done?`<span class="lvl">${i>2?'fin':`chapitre ${i+1} / 3`}</span>`:''}${body}</div><div class="row">${btn}</div></div>`}).join('');
}
/* ---------- Amis : leur parc est gardé dans la liste, il s'ouvre même sans connexion ---------- */
const dayAgo=t=>{const d=Math.floor((Date.now()-t)/864e5);return d<1?"aujourd'hui":d<2?'hier':`il y a ${d} jours`};
function amisHTML(){
  const top=amisTop();
  return`${top||''}<div class="box row"><p style="flex:1 1 260px"><b>${top?'Sans code':'Pour devenir amis'}</b>, envoyez-vous le lien de vos parcs. Ouvre le lien reçu, puis touche « Ajouter à mes amis ».</p><button class="btn coral" data-act="invite">${ic('share')}Envoyer mon parc</button></div>
  ${S.ami.map((f,i)=>`<div class="an"><img src="${animalURL(f.v)}" alt=""><div><b>${esc(f.n)}</b> <span class="lvl">niv. ${f.l}</span><p>${f.k} ${f.k>1?'animaux':'animal'} · ${f.et} ${f.et>1?'étoiles':'étoile'} · parc reçu ${dayAgo(f.at)}</p></div><div class="row">${enLigne()?`<button class="btn ${f.ho===today()?'off':'coral'}" data-act="ami-coeur" data-a="${f.c}" aria-label="Laisser un cœur">${ic('heart')}</button>`:''}<button class="btn sea" data-act="ami-go" data-a="${i}">Visiter</button><button class="btn plain" data-act="ami-del" data-a="${i}">Retirer</button></div></div>`).join('')||'<p class="center" style="margin-top:12px">Ta liste est vide pour le moment. Tu peux y mettre 12 amis.</p>'}
  <p class="center small" style="margin-top:12px">${top?'Le parc d’un ami qui joue en ligne se met à jour tout seul. Les autres se mettent à jour avec un nouveau lien.':'Tu vois le parc de ton ami comme il était quand il a envoyé son lien. Un nouveau lien le met à jour.'}</p>`;
}
/* ---------- Installer : quatre images par téléphone ---------- */
let instOS=isIOS?'ios':'and';
function phoneSVG(k){
  const T=(x,y,t,s=9,f='#4a2c1a',w=700)=>`<text x="${x}" y="${y}" font-size="${s}" font-weight="${w}" fill="${f}">${t}</text>`,ring=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#ff5a3c" stroke-width="4"/>`;
  const scene=`<rect x="14" y="14" width="152" height="92" fill="#8bd362"/><path d="M14 74q40-26 76-6t76-10v48H14z" fill="#5fb536"/><circle cx="60" cy="58" r="13" fill="#ffc93c"/><circle cx="118" cy="66" r="11" fill="#fff"/>`,
    share=(x,y)=>`<path d="M${x-5} ${y-1}h-3v11h16v-11h-3M${x} ${y+5}v-13m-4 4l4-4 4 4" fill="none" stroke="#1c6dd0" stroke-width="2"/>`,
    list=(rows,hit)=>`<rect x="24" y="34" width="132" height="72" rx="8" fill="#fff"/>${rows.map((r,i)=>`<g>${i===hit?`<rect x="26" y="${38+i*22}" width="128" height="21" rx="6" fill="#ffe9a8"/>`:''}${T(33,52+i*22,r,9.5)}</g>`).join('')}`,
    pop=(a,b)=>`<rect x="24" y="30" width="132" height="66" rx="9" fill="#fff"/><image href="icons/icon-192.png" x="32" y="40" width="26" height="26"/>${T(64,57,'Zooland',11)}<rect x="96" y="72" width="54" height="18" rx="9" fill="#1c6dd0"/><text x="123" y="84.500" font-size="9" font-weight="800" fill="#fff" text-anchor="middle">${b}</text>${T(56,84,a,8,'#8a6244')}${ring(123,81,17)}`,
    home=`<rect x="14" y="14" width="152" height="92" fill="#6fc7dc"/>${[0,1,2,3,4,5,6,7].map(i=>`<rect x="${26+i%4*34}" y="${24+Math.floor(i/4)*38}" width="24" height="24" rx="6" fill="#ffffff70"/>`).join('')}<image href="icons/icon-192.png" x="94" y="62" width="24" height="24"/>${ring(106,74,18)}`;
  const s={i1:`${scene}<rect x="14" y="88" width="152" height="18" fill="#f4f4f6"/>${share(90,96)}${ring(90,96,14)}`,i2:scene+list(['Copier',"Sur l'écran d'accueil",'Imprimer'],1),i3:scene+pop('Annuler','Ajouter'),i4:home,
    a1:`${scene}<rect x="14" y="14" width="152" height="18" fill="#f4f4f6"/>${T(22,26,'zooland',8,'#777')}<circle cx="154" cy="18" r="1.800"/><circle cx="154" cy="23" r="1.800"/><circle cx="154" cy="28" r="1.800"/>${ring(154,24,12)}`,a2:scene+list(['Nouvel onglet',"Installer l'application",'Paramètres'],1),a3:scene+pop('Annuler','Installer'),a4:home}[k];
  return`<svg viewBox="0 0 180 120" role="img" aria-hidden="true"><rect x="4" y="4" width="172" height="112" rx="16" fill="#4a2c1a"/><clipPath id="ph${k}"><rect x="14" y="14" width="152" height="92" rx="4"/></clipPath><g clip-path="url(#ph${k})">${s}</g></svg>`;
}
const INST={ios:[['i1','Dans Safari, touche le bouton Partager (le carré avec une flèche). S’il n’est pas là, touche d’abord les trois points.'],['i2','Fais descendre la liste et touche « Sur l’écran d’accueil ».'],['i3','Touche « Ajouter » en haut.'],['i4','Zooland est sur ton écran. Ouvre-le par cette icône !']],
  and:[['a1','Dans Chrome, touche les trois points en haut à droite.'],['a2','Touche « Installer l’application » ou « Ajouter à l’écran d’accueil ».'],['a3','Confirme avec « Installer ».'],['a4','Zooland est sur ton écran. Ouvre-le par cette icône !']]};
const instHTML=()=>`<div class="choices">${[['ios','iPhone et iPad'],['and','Android']].map(([k,n])=>`<button class="btn ${instOS===k?'coral':'plain'}" data-act="inst-os" data-a="${k}">${n}</button>`).join('')}${installEv?`<button class="btn sun" data-act="inst-now">${ic('down')}Installer maintenant</button>`:''}</div><ol class="inst">${INST[instOS].map(([k,t],i)=>`<li>${phoneSVG(k)}<p><b>${i+1}.</b> ${t}</p></li>`).join('')}</ol><p class="center small">Le jeu s'ouvre alors en plein écran, même sans connexion.${instOS==='ios'?" Sur iPhone, l'appli installée démarre à vide : si tu as déjà une partie, emporte-la avec Menu, Sauvegarde.":''}</p>`;

/* Réglages d'affichage */
function applyOpt(){document.body.classList.toggle('gau',!!opt.gau);document.body.style.setProperty('--zt',[1,1.120,1.250][opt.txt])}
Object.assign(ACT,{
  all(){collectAll()},undo(){undo()},aide(){startAide()},'talk-end'(){talkEnd=0;$('talk').classList.add('hide')},
  qmini(){setOpt('obj',opt.obj?0:1);refresh()},
  toys(id){toyId=id?+id:sel;if(!byId(toyId))return;openModal('Les jouets',toysHTML,{kind:'toys',w:'680px'})},
  toy(k){const b=byId(toyId),t=TOYS[k];if(!b||!t||b.j.includes(k))return;if(S.gold<t.g){toast(`Il faut ${fmt(t.g)} pièces d'or.`);sfx.no();return}S.gold-=t.g;b.j+=k;sfx.fanfare();const n=inside(b).filter(a=>WISH[a.sp][1]===k);for(const a of n){const p=pets.get(a.id);if(p)p.joy=2.500}toast(n.length?`${n[0].n} est fou de joie !`:`${t.n} installé !`,1);save();refresh()},
  etoiles(){openModal('Mes étoiles',etoilesHTML,{kind:'etoiles',w:'640px'})},
  'star-ok'(){const r=STAR_G[S.et];if(!r||starNow()<=S.et)return;S.et++;gain('gold',r[0]);gain('hearts',r[1]);sfx.fanfare();toast(`Étoile n° ${S.et} ! +${fmt(r[0])} or, +${r[1]} cœurs`,1);save();refresh()},
  defis(){openModal('Défis de la semaine',defisHTML,{kind:'defis',w:'640px'})},
  defi(i){i=+i;const l=weekList();if(S.wk.d.includes(i))return;if(i===3?!l.every(d=>d.done):!l[i]||l[i].v<l[i].m){sfx.no();toast('Encore un petit effort !');return}S.wk.d.push(i);const g=gain('gold',wkGold()*(i===3?2:1));gain('hearts',i===3?20:8);if(i===3)for(const k in S.tr)S.tr[k]+=2;sfx.fanfare();toast(`Défi réussi : +${fmt(g)} or !`,1);save();refresh()},
  legendes(){openModal('Les légendes',legendesHTML,{kind:'legendes',w:'680px'})},
  'leg-next'(k){const i=S.leg[k]||0;if(!legOpen(k)||i>2)return;const[v,m]=LEG[k].ch[i][2](S);if(v<m)return;S.leg[k]=i+1;sfx.fanfare();if(LEG[k].ch[i+1])say(LEG[k].ch[i+1][0]);save();refresh()},
  'leg-build'(){tab='enc';closeModal();ACT.build()},
  'leg-in'(k){if((S.leg[k]||0)!==3||!S.b.some(b=>b.t==='legende'&&b.l&&inside(b).length<slots(b)))return;S.leg[k]=4;const a=newA(S.nid++,k,0,{h:1,n:freshName()});S.a.push(a);S.al[k]=[1];closeModal();sel=null;settle(a);save();sfx.fanfare();refresh();
    openModal('Une légende est arrivée !',`<div class="center"><img src="${animalURL(k)}" alt="" width="190" height="190"><p><b>${AN[k].n}</b> s'installe dans le Jardin des légendes.</p><p>${AN[k].fact}</p><button class="btn coral" data-act="close">Bienvenue !</button></div>`,{w:'500px'})},
  amis(){openModal('Mes amis',amisHTML,{kind:'amis',w:'640px'});amisFrais()},
  async 'ami-go'(i){let f=S.ami[+i];if(!f)return;const back=slot,me=S;if(enLigne()){const r=await api('voir',{codes:[f.c]});if(S!==me)return;if(r.ok&&r.amis[0]){f=amiNet(r.amis[0],f);const k=me.ami.findIndex(x=>x.c===f.c);if(k>=0)me.ami[k]=f}}
    try{const d=await unpack(f.d);startVisit(parkState(d),back,{d:f.d,c:f.c})}catch(e){toast("Ce parc n'est plus lisible. Demande un nouveau lien.")}},
  'ami-del'(i){const f=S.ami[+i];if(f)ask('Retirer cet ami ?',`${f.n} ne sera plus dans ta liste. Tu pourras l'ajouter à nouveau avec son lien.`,'Retirer',()=>{S.ami=S.ami.filter(x=>x!==f);save();ACT.amis()})},
  'ami-add'(){const v=visit;if(!v?.c)return;const i=v.back>=0?v.back:+(store.get('last')??-1),me=i>=0?readSlot(i):null;if(!me){toast('Crée d’abord ton Zooland, puis ouvre à nouveau le lien.');return}
    if(me.code===v.c){toast("C'est ton propre parc !");return}const o=me.ami.findIndex(f=>f.c===v.c),f={c:v.c,n:S.name,v:S.av,l:hqL(S),k:S.a.length,et:S.et,at:Date.now(),d:v.d,ho:me.ami[o]?.ho||''};if(o>=0)me.ami[o]=f;else if(me.ami.length>=12){toast('Ta liste est pleine : 12 amis au plus.');return}else me.ami.push(f);
    store.set('slot'+i,JSON.stringify(me));sfx.fanfare();toast(o>=0?`Le parc de ${S.name} est à jour dans ta liste.`:`${S.name} est dans tes amis ! Retrouve-le dans Menu, Amis.`,1);visitBar(true)},
  'inst-os'(k){instOS=k;refreshInst()},async 'inst-now'(){const e=installEv;if(!e)return;installEv=null;$('install').classList.add('hide');closeModal();e.prompt()},
  install(){openModal("Zooland sur l'écran d'accueil",instHTML(),{kind:'tutoinst',w:'760px'})},
  'n-age'(i){newAge=+i;$('ages').innerHTML=ageHTML(newAge,'n-age')},'o-age'(i){S.age=+i;save();refresh()},
  'o-amb'(){setOpt('amb',opt.amb?0:1);refresh()},'o-voix'(){setOpt('voix',opt.voix?0:1);if(opt.voix)say('Bonjour ! Je te lirai les consignes.');else SAY?.cancel();refresh()},'o-gau'(){setOpt('gau',opt.gau?0:1);applyOpt();refresh()},'o-txt'(i){setOpt('txt',+i);applyOpt();refresh()}
});
function refreshInst(){last.delete($('mbody'));put($('mbody'),instHTML())}
