/* =====================================================================
   SALLE DE JEUX ET TROPHÉES
   ===================================================================== */
const JEUX={memo:{n:'Les paires',d:'Retrouve les animaux deux par deux.',i:'paw',u:'coups',best:Math.min},baies:{n:'Pluie de baies',d:'Attrape les baies avec le panier, évite les cailloux.',i:'food',u:'baies',best:Math.max},quiz:{n:'Qui suis-je ?',d:'Devine l’animal à son ombre.',i:'help',u:'bonnes réponses',best:Math.max},simon:{n:'La chorale',d:'Écoute les animaux chanter, puis refais leur chanson.',i:'heart',u:'notes',best:Math.max}};
const PRIX_JOUR=5;                    // au-delà, on joue pour le plaisir
const jeuxReste=()=>S.jx.d===today()?Math.max(0,PRIX_JOUR-S.jx.n):PRIX_JOUR;
let jeu=null;
const jeuxHTML=()=>`<p class="center">${jeuxReste()?`Encore ${jeuxReste()} ${jeuxReste()>1?'parties':'partie'} avec récompense aujourd'hui.`:"Tu as gagné toutes les récompenses du jour. Tu peux continuer pour battre tes records !"}</p><div class="grid quatre">${Object.keys(JEUX).map(k=>{const j=JEUX[k];return`<div class="sp" style="cursor:default;display:flex;flex-direction:column;align-items:center;gap:5px">${bigIc(j.i)}<b>${j.n}</b><small>${j.d}</small><small><b>${S.jx[k]?`Record : ${S.jx[k]} ${j.u}`:'Pas encore de record'}</b></small><button class="btn coral" style="margin-top:auto;width:100%" data-act="jeu" data-a="${k}">Jouer</button></div>`}).join('')}</div>`;
function jeuFin(k,score,et){
  jeu=null;const old=S.jx[k],rec=score>0&&(!old||JEUX[k].best(old,score)===score&&score!==old),paye=jeuxReste()>0&&et>0;if(rec)S.jx[k]=score;S.st.jeux++;let g=0;
  if(paye){if(S.jx.d!==today()){S.jx.d=today();S.jx.n=0}S.jx.n++;g=gain('gold',goldCap()*.02*et);gain('hearts',et)}
  save();sfx.fanfare();openModal(rec?'Nouveau record !':'Partie terminée',`<div class="center"><div>${[0,1,2].map(i=>`<svg class="ic" style="width:46px;height:46px;${i<et?'':'filter:grayscale(1) opacity(.35)'}"><use href="#i-star"/></svg>`).join('')}</div><p><b>${score} ${JEUX[k].u}</b></p>${paye?`<p>+${fmt(g)} ${ic('coin')} +${et} ${ic('heart')}</p>`:''}<div class="choices"><button class="btn plain" data-act="jeux">Autre jeu</button><button class="btn coral" data-act="jeu" data-a="${k}">Rejouer</button></div></div>`,{w:'460px'});
}
const jeuOpen=(k,html,w)=>openModal(JEUX[k].n,html,{kind:'jeu',w,onClose(){jeu=null}});
const jeuSP=()=>SPS.filter(k=>AN[k].b!=='legende');
/* Les paires */
function memo(){
  const n=S.age===2?8:6,l=shuffle(shuffle(jeuSP()).slice(0,n).flatMap(k=>[k,k]));
  jeuOpen('memo',`<p class="center" id="jmsg">Touche deux cartes. Coups : 0</p><div class="memo" style="--n:${n}">${l.map((k,i)=>`<button class="mc" data-act="mc" data-a="${i}" aria-label="Carte ${i+1}"><img src="${animalURL(k)}" alt=""></button>`).join('')}</div>`,'780px');
  jeu={k:'memo',l,n,o:[],ok:0,c:0};
}
function memoTouche(i){
  const j=jeu;if(j?.k!=='memo'||j.o.length>1)return;const bs=document.querySelectorAll('.mc'),b=bs[i];if(!b||b.classList.contains('on'))return;b.classList.add('on');b.setAttribute('aria-label',AN[j.l[i]].n);sfx.click();j.o.push(+i);if(j.o.length<2)return;
  j.c++;$('jmsg').textContent=`Touche deux cartes. Coups : ${j.c}`;const[a,c]=j.o;
  if(j.l[a]===j.l[c]){j.o=[];j.ok++;sfx.heart();bs[a].classList.add('ok');bs[c].classList.add('ok');if(j.ok===j.n)setTimeout(()=>{if(jeu===j)jeuFin('memo',j.c,j.c<=j.n*1.600?3:j.c<=j.n*2.300?2:1)},700)}
  else setTimeout(()=>{if(jeu!==j)return;for(const q of j.o){bs[q].classList.remove('on');bs[q].setAttribute('aria-label',`Carte ${q+1}`)}j.o=[]},S.age?800:1200);
}
/* Pluie de baies : le panier suit le doigt */
function baies(){
  jeuOpen('baies','<p class="center" id="jmsg">Glisse le doigt pour déplacer le panier.</p><canvas class="stage" id="jc2" tabindex="0" aria-label="Déplace le panier avec le doigt ou les flèches"></canvas>','760px');
  const cv=$('jc2'),c=cv.getContext('2d'),w=640,h=260;cv.width=w*2;cv.height=h*2;c.scale(2,2);const j=jeu={k:'baies',x:320,tx:320,o:[],n:0,t:0,nx:.4,hit:0};
  const to=e=>{const r=cv.getBoundingClientRect();j.tx=clamp((e.clientX-r.left)/r.width*w,34,w-34)};cv.addEventListener('pointerdown',e=>{try{cv.setPointerCapture(e.pointerId)}catch(_){}to(e)});cv.addEventListener('pointermove',to);cv.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')j.tx=Math.max(34,j.tx-60);else if(e.key==='ArrowRight')j.tx=Math.min(w-34,j.tx+60);else return;e.preventDefault()});
  const sc=1.250/artOf(S.av,0).s;let pv=performance.now();const loop=ts=>{if(jeu!==j||!cv.isConnected)return;const dt=Math.min(.05,Math.max(0,(ts-pv)/1e3));pv=ts;j.t+=dt;j.hit-=dt;j.x+=(j.tx-j.x)*Math.min(1,dt*16);j.nx-=dt;
    if(j.nx<0&&j.t<29){j.nx=rnd(.42,.72)*age().g*(1-j.t/75);const q=Math.random();j.o.push({x:rnd(30,w-30),y:-16,v:rnd(105,150)*age().v*(1+j.t/60),q:q<.2?'c':q<.28?'e':'b',r:rnd(-2,2)})}
    const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#9fe0f2');g.addColorStop(1,'#d8f3c9');c.fillStyle=g;c.fillRect(0,0,w,h);for(let i=0;i<4;i++)ell(c,(i*190+j.t*8)%(w+120)-60,34+i%2*26,44,14,'#ffffff90');c.fillStyle='#7cc552';c.fillRect(0,h-26,w,26);for(let i=0;i<14;i++)ell(c,20+i*48,h-26,30,9,'#8fd862');
    drawAnimal(c,S.av,j.x,h-10,sc,T,{});c.fillStyle='#c98343';poly(c,[[j.x-32,h-44],[j.x+32,h-44],[j.x+24,h-16],[j.x-24,h-16]],j.hit>0?'#d9694f':'#c98343','#7c4724',2.500);ell(c,j.x,h-44,32,7,'#8f5526');for(let i=0;i<Math.min(6,Math.ceil(j.n/3));i++)ell(c,j.x-20+i*8,h-46,6,6,'#e8364f');
    for(const o of j.o){o.y+=o.v*dt;if(o.q==='b')ICON.food(c,o.x,o.y,13);else if(o.q==='e')starShape(c,o.x,o.y,15);else{ell(c,o.x,o.y,14,11,'#8d8a86',o.r);ell(c,o.x-3,o.y-3,6,4,'#b5b2ad',o.r)}
      if(!o.f&&o.y>h-54&&o.y<h-22&&Math.abs(o.x-j.x)<36){o.f=1;if(o.q==='c'){j.n=Math.max(0,j.n-2);j.hit=.4;sfx.no();vib(40)}else{j.n+=o.q==='e'?3:1;sfx.coin()}}}
    j.o=j.o.filter(o=>!o.f&&o.y<h+20);$('jmsg').textContent=`Baies : ${j.n} · encore ${Math.max(0,Math.ceil(30-j.t))} s`;
    if(j.t>=30){jeuFin('baies',j.n,j.n>=30?3:j.n>=16?2:j.n?1:0);return}requestAnimationFrame(loop)};requestAnimationFrame(loop);
}
/* Qui suis-je ? huit ombres, et on apprend quelque chose à chaque réponse */
function quiz(){jeu={k:'quiz',l:shuffle(jeuSP()).slice(0,8),i:0,n:0};quizQ()}
function quizQ(){
  const j=jeu,k=j.l[j.i],m=SPS.filter(x=>x!==k&&AN[x].b!=='legende'),pro=m.filter(x=>AN[x].b===AN[k].b),o=shuffle([k,...shuffle(S.age===2&&pro.length>2?pro:m).slice(0,S.age?3:2)]);j.r=0;
  openModal(JEUX.quiz.n,`<div class="quiz"><img id="qi" class="ombre" src="${animalURL(k)}" alt=""><div><p id="jmsg">Question ${j.i+1} sur 8. Il aime : ${foodIcon(AN[k].like)}</p><div class="choices" id="qa">${o.map(x=>`<button class="btn plain" data-act="qa" data-a="${x}">${AN[x].n}</button>`).join('')}</div></div></div>`,{kind:'jeu',w:'640px'});jeu=j;modalClose=()=>{if(jeu===j&&!j.nx)jeu=null};
}
function quizR(x){
  const j=jeu;if(j?.k!=='quiz'||j.r)return;j.r=1;const k=j.l[j.i],ok=x===k;if(ok){j.n++;sfx.heart()}else sfx.no();$('qi').classList.remove('ombre');for(const b of document.querySelectorAll('#qa button')){b.classList.remove('plain');if(b.dataset.a!==k)b.classList.add('off')}
  $('jmsg').innerHTML=`<b>${ok?'Bravo !':`C'était : ${AN[k].n}.`}</b> ${AN[k].fact}`;const n=document.createElement('button');n.className='btn coral';n.dataset.act='qn';n.textContent=j.i<7?'Suivant':'Résultat';$('qa').append(n);
}
/* La chorale : une note de plus à chaque tour, et le droit de se tromper une fois */
const NOTES=[523,659,784,1047];
function simon(){
  const l=shuffle(jeuSP()).slice(0,4);
  jeuOpen('simon',`<p class="center" id="jmsg">Écoute bien...</p><div class="chorale">${l.map((k,i)=>`<button class="sm s${i}" data-act="sm" data-a="${i}" aria-label="${AN[k].n}"><img src="${animalURL(k)}" alt=""></button>`).join('')}</div>`,'700px');
  const j=jeu={k:'simon',s:[pick([0,1,2,3])],i:0,best:0,vie:1,tour:0};setTimeout(()=>simonJoue(j),700);
}
function simonNote(i){const b=document.querySelectorAll('.sm')[i];if(!b)return;tone(NOTES[i],NOTES[i],0,.34,'triangle',.13);tone(NOTES[i]/2,NOTES[i]/2,0,.3,'sine',.07);b.classList.add('on');clearTimeout(b.t);b.t=setTimeout(()=>b.classList.remove('on'),300)}
function simonJoue(j){
  if(jeu!==j)return;j.tour=0;j.i=0;$('jmsg').textContent=`Écoute bien... ${j.s.length} ${j.s.length>1?'notes':'note'}`;const pas=Math.max(360,(S.age?620:760)-j.s.length*18);
  j.s.forEach((n,q)=>setTimeout(()=>{if(jeu===j)simonNote(n)},q*pas));setTimeout(()=>{if(jeu!==j)return;j.tour=1;$('jmsg').textContent='À toi de chanter !'},j.s.length*pas+80);
}
function simonTouche(i){
  const j=jeu;if(j?.k!=='simon'||!j.tour)return;simonNote(i);
  if(j.s[j.i]!==i){j.tour=0;if(j.vie){j.vie=0;$('jmsg').textContent='Presque ! On réécoute ensemble.';setTimeout(()=>simonJoue(j),1100)}else{sfx.no();setTimeout(()=>{if(jeu===j)jeuFin('simon',j.best,j.best>=8?3:j.best>=5?2:j.best?1:0)},600)}return}
  if(++j.i<j.s.length)return;j.tour=0;j.best=j.s.length;if(j.best>=20){setTimeout(()=>{if(jeu===j)jeuFin('simon',20,3)},500);return}$('jmsg').textContent=pick(['Bravo !','Super !','Quelle voix !']);j.s.push(pick([0,1,2,3]));setTimeout(()=>simonJoue(j),900);
}
/* ---------- Trophées ---------- */
const TROPHEES=[
  ['ami1','Premier ami','Sauver un animal',S=>[S.st.rescued,1]],['ami10','Grand cœur','Sauver 10 animaux',S=>[S.st.rescued,10]],['ami40','Héros des animaux','Sauver 40 animaux',S=>[S.st.rescued,40]],
  ['cal','Roi des câlins','Faire 50 caresses',S=>[S.st.hugs,50]],['gou','Chef cuisinier','Offrir 20 friandises',S=>[S.st.treats,20]],['net','Tout propre','Nettoyer 30 fois',S=>[S.st.clean,30]],
  ['beb','Baby-sitter','Voir naître 5 bébés',S=>[S.st.births,5]],['esp','Explorateur','Connaître 15 espèces',S=>[Object.keys(S.al).length,15]],['esp2','Professeur','Connaître 40 espèces',S=>[Object.keys(S.al).length,40]],
  ['ven','Commerçant','Faire 50 ventes en boutique',S=>[S.st.ventes,50]],['vip','Accueil parfait','Réussir 10 demandes VIP',S=>[S.st.vip,10]],['pho','Photographe','Prendre 10 photos',S=>[S.st.photos,10]],
  ['dec','Jardinier','Poser 25 décorations',S=>[S.b.filter(b=>B[b.t].joy).length,25]],['nat','Ami de la nature','Rendre 5 animaux à la nature',S=>[S.nat,5]],['jeu','Champion','Jouer 15 parties à la salle de jeux',S=>[S.st.jeux,15]],
  ['pap','Chasseur de couleurs','Trouver 6 papillons différents',S=>[Object.keys(S.pap).length,6]],['mod','Styliste','Habiller 10 animaux',S=>[S.a.filter(a=>a.cos).length,10]],
  ['gen','Généreux','Offrir 5 cadeaux à des amis',S=>[S.st.visits,5]],['niv5','Bâtisseur','Pavillon au niveau 5',S=>[hqL(S),5]],['niv10','Légende du zoo','Pavillon au niveau 10',S=>[hqL(S),10]]];
const troPret=()=>TROPHEES.some(t=>{if(S.tro.includes(t[0]))return false;const[v,m]=t[3](S);return v>=m});
const trophHTML=()=>`<p class="center"><b>${S.tro.length} / ${TROPHEES.length}</b> trophées gagnés</p><div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(150px,1fr))">${TROPHEES.map(([id,n,d,f])=>{const own=S.tro.includes(id),[v,m]=f(S),ok=v>=m;return`<div class="sp tro ${own?'own':''}"><svg viewBox="0 0 48 44" aria-hidden="true"><path d="M12 5h24v11a12 12 0 01-24 0z" fill="${own||ok?'#ffc93c':'#cdbfa8'}"/><path d="M12 8H5c0 8 3 12 9 12M36 8h7c0 8-3 12-9 12" fill="none" stroke="${own||ok?'#d8960c':'#b3a48c'}" stroke-width="3"/><path d="M21 27h6v7h7v5H14v-5h7z" fill="${own||ok?'#d8960c':'#b3a48c'}"/><path d="M17 8v8" stroke="#fff" stroke-width="3" opacity=".6"/></svg><b>${n}</b><small>${d}</small>${own?`<span class="stat">${ic('ok')}Gagné</span>`:ok?`<button class="btn coral" data-act="tro" data-a="${id}">Recevoir</button>`:barHTML(v,m)}</div>`}).join('')}</div>`;
Object.assign(ACT,{
  jeux(){openModal('Salle de jeux',jeuxHTML,{kind:'jeux',w:"860px"})},jeu(k){({memo,baies,quiz,simon})[k]?.()},sm(i){simonTouche(+i)},mc(i){memoTouche(i)},qa(x){quizR(x)},
  qn(){const j=jeu;if(!j)return;if(++j.i<8){j.nx=1;quizQ();j.nx=0}else jeuFin('quiz',j.n,j.n>=7?3:j.n>=4?2:j.n?1:0)},
  trophees(){openModal('Mes trophées',trophHTML,{kind:'trophees',w:'740px'})},
  tro(id){const t=TROPHEES.find(t=>t[0]===id);if(!t||S.tro.includes(id))return;const[v,m]=t[3](S);if(v<m)return;S.tro.push(id);const g=gain('gold',goldCap()*.05);gain('hearts',8);sfx.fanfare();toast(`Trophée « ${t[1]} » : +${fmt(g)} or, +8 cœurs !`,1);save();refresh()}
});
