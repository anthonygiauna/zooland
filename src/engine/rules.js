/* =====================================================================
   7. RÈGLES DU JEU
   ===================================================================== */
function gain(kind,n){ // ajoute sans dépasser la capacité ; renvoie la quantité vraiment gagnée
  n=Math.floor(n);if(kind==='hearts'){S.hearts+=n;bump('p-heart');return n}
  const cap=kind==='gold'?goldCap():foodCap(),k=Math.max(0,Math.min(n,cap-S[kind]));S[kind]+=k;bump(kind==='gold'?'p-gold':'p-food');return Math.floor(k);
}
function bump(id){const e=$(id);e.classList.remove('bump');void e.offsetWidth;e.classList.add('bump')}
function produce(b,now){
  if(!['hq','jardin','accueil'].includes(b.t)&&!isEnc(b.t)&&!isShop(b.t))return;
  const dt=Math.max(0,now-b.last);b.last=now;if(!b.l||!dt)return;
  let n;
  if(isEnc(b.t)){const ok=clamp(b.fed-(now-dt),0,dt);n=(ok?rate(b,true)*ok:0)+(dt>ok?rate(b,false)*(dt-ok):0);if(ev?.k==='ecole')n*=2}
  else n=rate(b)*dt*(b.t==='jardin'&&ev?.k==='pluie'?3:1);
  b.st=Math.max(b.st,Math.min(capOf(b),b.st+n/6e4));
}
/* Nettoyage d'un enclos */
function clean(b,auto){
  if(propre(b)>.85){toast('Cet enclos est déjà tout propre !');return}
  b.cl=Date.now();S.st.clean++;const[x,y]=bubblePos(b);if(auto){floatText(x,y,'Tout propre !','#d5f1ff');return}gain('hearts',1);puff(x,y+50,['#d5f1ff','#fff','#8fd6ea']);floatText(x,y,'Tout propre !','#d5f1ff');fly('heart',x,y,'p-heart',2);sfx.brush();sfx.heart();refresh();
}
/* Cuisine et Atelier : lance puis termine une fabrication */
function startJob(b,k){
  const j=jobInfo(k);if(!b||b.job||!j)return;
  const why=b.l<j.l?`${B[b.t].n} niv. ${j.l} requis`:S.gold<j.g?`Il faut ${fmt(j.g)} pièces d'or`:j.f&&S.food<j.f?`Il faut ${j.f} de nourriture`:'';
  if(why){toast(why);sfx.no();return}
  S.gold-=j.g;S.food-=j.f||0;b.job={k,dur:j.t*1e3,end:Date.now()+j.t*1e3};sfx.build();save();refresh();
}
function endJob(b){
  const[a,k]=b.job.k.split(':'),j=jobInfo(b.job.k);b.job=null;sfx.done();
  if(a==='tr'){const q=TREATS[k].q+Math.floor(b.l/2);S.tr[k]+=q;toast(`${j.n} : +${q} en réserve !`,1)}
  if(a==='dec'){S.inv[k]=(S.inv[k]||0)+1;toast(`${j.n} : à poser depuis Construire, Décorations.`,1)}
  if(a==='cos'&&!S.cos.includes(k)){S.cos.push(k);toast(`${j.n} : touche un animal pour l'habiller !`,1)}
  if(a==='sk'&&!S.sk.includes(+k)){S.sk.push(+k);toast(`${j.n} : touche un enclos pour l'appliquer !`,1)}
  if(a==='th'&&!S.own.includes(k)){S.own.push(k);S.th=k;groundCv=paintGround();toast(`${j.n} : toute l'île change de saison !`,1)}
  save();
}
function treat(a,k){
  const d=DIET[AN[a.sp].diet];if(!(S.tr[k]>0)){toast("Prépare cette friandise à la Ferme.");sfx.no();return}
  if(a.bo>Date.now()){toast(`${a.n} se régale encore de la dernière.`);return}
  const best=d.t===k;S.tr[k]--;const e=byId(a.e);if(e)produce(e,Date.now());a.bo=Date.now()+BOOST*(best?1.500:1);a.bk=best?2:1.500;S.st.treats++;gain('hearts',best?2:1);
  const p=pets.get(a.id);if(p)p.joy=1.500;sfx.food();sfx.cry(a.sp);toast(best?`${a.n} adore ! Ses revenus sont doublés.`:`${a.n} apprécie : revenus +50 %.`,1);save();refresh();
}
function collect(b,quiet){
  const food=b.t==='jardin',n=Math.floor(b.st),[x,y]=bubblePos(b);if(n<1)return false;
  const got=gain(food?'food':'gold',n);
  if(!got){if(quiet)return false;toast(food?'Réserve de nourriture pleine ! Un Entrepôt aiderait.':'Coffre plein ! Un Entrepôt aiderait.');sfx.no();return true}
  b.st-=got;pops.set(b.id,T);if(food)S.st.harvest++;else if(isEnc(b.t))S.st.collect++;
  floatText(x,y,'+'+got,food?'#c9ff9a':'#ffe27a');fly(food?'food':'coin',x,y,food?'p-food':'p-gold',quiet?2:Math.min(8,3+got/20));if(quiet)return got;food?sfx.food():sfx.coin();refresh();return true;
}
/* Caresse : elle compte toutes les 2 minutes et fait grandir l'amitié */
function hug(a){
  const now=Date.now(),p=pets.get(a.id);if(p){p.joy=1.500;p.act='';p.w=1}sfx.cry(a.sp,a.ne?1.500:1);S.st.hugs++;
  if(now-a.pt<12e4)return false;a.pt=now;a.am=Math.min(100,a.am+10);gain('hearts',1);sfx.heart();vib(15);save();return true;
}
/* Naissances et croissance, appelé à chaque battement */
function nursery(b,dt,now){
  for(const a of inside(b))if(a.ne&&now>a.ne+GROW){a.ne=0;toast(`${a.n} est devenu grand !`,1);sfx.done()}
  if(nestWhy(b)!=='ok'){b.nb=Math.max(0,b.nb-dt*.25);return}
  b.nb+=dt;if(b.nb<NEST||modalKind||pl||S.tu)return;b.nb=0;
  const[a,m]=couple(b),n=AN[a.sp].races.length,ra=Math.random()<.2?Math.floor(Math.random()*n):pick([a.ra,m.ra]),k=newA(S.nid++,a.sp,ra,{h:1,e:b.id,ne:now,n:freshName()});
  S.a.push(k);S.st.births++;const al=S.al[a.sp]||(S.al[a.sp]=AN[a.sp].races.map(()=>0));al[ra]++;gain('hearts',6);save();sfx.fanfare();vib([20,60,20]);
  for(const x of[a,m]){const p=pets.get(x.id);if(p)p.joy=2.500}
  openModal('Un bébé est né !',`<div class="center"><img src="${animalURL(k.sp,k.ra,'',1)}" alt="" width="120" height="120"><p><b>${esc(a.n)}</b> et <b>${esc(m.n)}</b> accueillent un bébé ${AN[k.sp].n}. Il grandira en quelques minutes.</p><p><b>+6</b> ${ic('heart')}</p><label for="aname">Comment s'appelle-t-il ?</label><input type="text" id="aname" maxlength="14" value="${esc(k.n)}" style="max-width:280px;text-align:center"><div><button class="btn coral" data-act="close" autofocus>Bienvenue !</button></div></div>`,{kind:'named',w:'460px',onClose(){save();refresh()}});
  $('aname').addEventListener('input',e=>{const v=e.target.value.trim().slice(0,14);if(v)k.n=v});
}
const freshName=()=>pick(NAMES.filter(n=>!S.a.some(a=>a.n===n)))||pick(NAMES);
function feed(b,auto){
  const list=inside(b),n=mealCost(b);if(!list.length)return;
  if(b.fed>Date.now()+FED*.75){toast("Ils n'ont pas faim pour l'instant.");return}
  if(auto){S.food-=n;b.fed=Date.now()+FED;S.st.fed++;for(const a of list){const p=pets.get(a.id);if(p)p.joy=1.200}const[x,y]=bubblePos(b);floatText(x,y,'Miam !','#ffd0da');return}
  if(S.food<n){toast(`Il faut ${n} de nourriture pour ce repas.`);sfx.no();return}
  S.food-=n;b.fed=Date.now()+FED;S.st.fed++;gain('hearts',1);for(const a of list){const p=pets.get(a.id);if(p)p.joy=1.200}
  const[x,y]=bubblePos(b);floatText(x,y,'Miam !','#ffd0da');fly('heart',x,y,'p-heart',2);sfx.cry(list[0].sp);sfx.food();refresh();
}
function startWork(b,sec){b.up={dur:sec*1e3,end:Date.now()+sec*1e3};sfx.build()}
function finishWork(b){
  pops.set(b.id,T);  b.up=null;b.l++;b.last=Date.now();const s=B[b.t].s,[x,y]=P(b.x+s/2,b.y+s/2);puff(x,y-20);sfx.done();
  if(b.t==='hq'){if(b.l===6)growIsland();hqParty();return}
  toast(b.l===1?`${B[b.t].n} : c'est prêt !`:`${B[b.t].n} passe au niveau ${b.l} !`,1);
}
function upgradeWhy(b){
  const u=upCost(b);if(!u)return'';
  if(b.t!=='hq'&&b.l>=HQ())return`Améliore d'abord le Pavillon au niveau ${b.l+1}`;
  if(S.hearts<u.h)return`Il te faut ${u.h} cœurs (tu en as ${fmt(S.hearts)})`;
  if(u.g>goldCap()||u.f>foodCap())return'Stockage trop petit : construis ou améliore un Entrepôt';
  if(S.gold<u.g)return`Il manque ${fmt(Math.ceil(u.g-S.gold))} pièces d'or`;
  if(S.food<u.f)return`Il manque ${fmt(Math.ceil(u.f-S.food))} de nourriture`;
  if(works()>=BUILDERS)return'Tes équipes de chantier sont occupées';
  return'';
}
/* Niveau 6 : l'île grandit, l'allée rejoint le nouveau ponton */
function growIsland(){
  rebuildOcc();for(let x=16;x<N;x++)if(!occ[x][6])S.b.push(newB(S.nid++,'chemin',x,6,1));
  rebuildOcc();groundCv=paintGround();vis=[];pl=null;
}
function hqParty(){
  const l=HQ(),nb=TYPES.filter(t=>t!=='hq'&&!isDec(t)&&(B[t].max[l-1]>B[t].max[l-2])),na=SPS.filter(k=>AN[k].hq===l);
  sfx.fanfare();save();
  const html=`<div class="center"><img src="${thumb('hq',l)}" alt="" style="height:170px"><p>Ton Pavillon atteint le niveau ${l}. ${l<=3?`Ton équipe gagne une place (${l} spécialistes). `:''}${l===6?"L'île s'agrandit et une troisième équipe de chantier arrive ! ":''}Voici ce que tu débloques :</p><div class="grid">${nb.map(t=>`<div class="sp"><img src="${thumb(t)}" alt="" style="object-fit:contain">${B[t].n}</div>`).join('')}${na.map(k=>`<div class="sp"><img src="${animalURL(k)}" alt="">${AN[k].n}</div>`).join('')}</div><button class="btn" data-act="close">Super !</button></div>`;
  if(modalKind)partyQueue=()=>openModal('Le sanctuaire grandit !',html);else openModal('Le sanctuaire grandit !',html);
}
let partyQueue=null, mascAt=0, evAt=0;

/* ---------- Missions ---------- */
const jeeps=()=>HQ()>=7?3:HQ()>=3?2:1;
function missionLock(sp){
  const a=AN[sp];if(a.b==='legende')return'Suis son histoire dans Menu, Légendes';
  if(HQ()<a.hq)return`Pavillon niv. ${a.hq} requis`;
  if(!beds())return'Construis d’abord la Clinique';
  const enc=S.b.filter(b=>b.t===a.b&&b.l);if(!enc.length)return`Construis d’abord l’${B[a.b].n}`;
  const room=enc.reduce((n,b)=>n+slots(b),0),taken=S.a.filter(x=>AN[x.sp].b===a.b).length+S.m.filter(m=>AN[m.sp].b===a.b).length;
  if(taken>=room)return'Enclos complet : améliore-le';
  if(patients().length+S.m.length>=beds())return'Clinique pleine : soigne tes patients';
  if(S.m.length>=jeeps())return'Tes véhicules sont déjà en route';
  if(S.food<mCost(sp))return`Il faut ${mCost(sp)} de nourriture`;
  return'';
}
/* Façon de voyager selon la zone, et bonus de nuit quand on conduit soi-même */
const rideOf=sp=>['lagon','marais','ocean'].includes(AN[sp].b)?'bateau':['banquise','volcan','montagne','voliere'].includes(AN[sp].b)?'helico':'jeep';
const RIDE={jeep:'Conduire',bateau:'Naviguer',helico:'Voler'};
function startMission(sp,drive){
  const why=missionLock(sp);if(why){toast(why);sfx.no();return}
  S.food-=mCost(sp);const g=gear(),rg=inTeam('ranger'),dur=(drive?90:mTime(sp))*1e3,
    m={id:S.nid++,sp,dur,end:Date.now()+dur,gear:g,hb:10*inTeam('vet')+(g==='kit'?25:0),pw:inTeam('vet')+rg+inTeam('bota'),rr:Math.min(.8,.32+.03*rg+(g==='jumelles'?.2:0)+(drive&&night()>.5?.15:0))};S.m.push(m);save();
  if(drive)startJeep(m);else{sfx.build();toast(`L'équipe part secourir : ${AN[sp].n} !`,1);refresh()}
}
/* star = 0 : l'équipe est partie seule, le résultat dépend du risque de la zone et de sa force */
function endMission(m,star,ber=0){
  const sp=m.sp,auto=!star,risk=ZONES[AN[sp].b].risk;if(auto){const k=Math.random()+m.pw*.05-risk*.15;star=k>.55?3:k>.05?2:1}
  const n=AN[sp].races.length,ra=Math.random()<m.rr?(n>2&&Math.random()<.35?2:1):0,a=newA(S.nid++,sp,ra,{star,hb:m.hb});
  S.m=S.m.filter(x=>x!==m);S.a.push(a);S.st.missions++;
  const f=gain('food',ber*4+(m.gear==='panier'?15+R_FOOD[AN[sp].r]*.4:0)),g=gain('gold',star*10*(AN[sp].r+1));sfx.fanfare();setTimeout(()=>sfx.cry(sp),900);save();
  const html=`<div class="center"><img src="${animalURL(sp,ra)}" alt="" width="170" height="170"><div>${`<svg class="ic" style="width:44px;height:44px"><use href="#i-star"/></svg>`.repeat(star)}</div><p><b>${raceOf(a).n}</b> <span class="rar r${AN[sp].r}">${RAR[AN[sp].r]}</span>${ra?' <span class="rar r3">Race rare !</span>':''}</p><p>${auto?star===3?"L'équipe a été formidable, tout s'est passé en douceur.":star===2?"Quelques détours, mais l'équipe a bien travaillé.":"La route a été difficile, mais tout le monde est rentré.":'Bien conduit ! Tout le monde est rentré.'}</p><div class="choices"><span class="stat">${ic('coin')}+${g}</span>${f?`<span class="stat">${ic('food')}+${f}</span>`:''}<span class="stat">${ic('heart')}+${star*2} au soin</span></div><button class="btn coral" data-act="care" data-a="${a.id}">${ic('heart')}Le soigner maintenant</button></div>`;
  const show=()=>openModal('Rapport de mission',html,{w:'480px'});
  if(!auto||!modalKind)show();else toast(`${AN[sp].n} est arrivé à la Clinique. Va vite le soigner !`,1);
  refresh();
}
/* Installe un animal guéri dans le premier enclos libre */
function settle(a){
  const e=S.b.find(b=>b.t===AN[a.sp].b&&b.l&&inside(b).length<slots(b));if(!e)return false;
  if(!inside(e).length||e.fed<Date.now())e.fed=Date.now()+FED;a.e=e.id;const p=petPos(a,0);p.joy=2.500;const[x,y]=P(e.x+1.500,e.y+1.500);cam.x=x;cam.y=y;clampCam();puff(x,y-20,['#ffb6c8','#fff','#f2406a']);sfx.cry(a.sp);return true;
}

/* ---------- Événements ---------- */
const EVENTS=[
  {k:'aurore',n:'Pluie d’étoiles',d:40,m:'Des étoiles filantes ! Chaque étoile touchée porte bonheur.',ok:()=>night()>.5,go(){sfx.done()}},
  {k:'pluie',n:'Pluie bienfaisante',d:40,m:'La pluie arrose tes jardins : récolte 3 fois plus rapide !',ok:()=>cnt(S,'jardin')>0,go(){sfx.rain()}},
  {k:'ecole',n:'Sortie scolaire',d:45,m:"Une école visite le sanctuaire : l'or des enclos est doublé !",ok:()=>S.a.some(a=>a.e),go(){for(let i=0;i<5;i++)spawnVisitor(false);sfx.done()}},
  {k:'vip',n:'Visiteur VIP',d:45,m:'Un visiteur en haut-de-forme est arrivé. Trouve-le et touche-le !',ok:()=>true,go(){spawnVisitor(true);sfx.done()}},
  {k:'ballon',n:'Montgolfière',d:36,m:'Une montgolfière apporte un cadeau. Attrape-la !',ok:()=>true,go(){balloon={x:-620,y:rnd(130,300)};sfx.done()}}
];
function startEvent(){const e=pick(EVENTS.filter(e=>e.ok()));ev={k:e.k,n:e.n,end:Date.now()+e.d*1e3};e.go();toast(e.m,1)}

/* ---------- Battement du jeu, 4 fois par seconde ---------- */
function tick(){
  if(!S||slot<0)return;const now=Date.now(),dt=clamp(now-(tick.t||now),0,1e3);tick.t=now;
  for(const b of S.b){produce(b,now);if(isEnc(b.t)&&b.l)nursery(b,dt,now);if(b.up&&now>=b.up.end){finishWork(b);save()}}
  for(const b of S.b)if(b.job&&now>=b.job.end)endJob(b);
  for(const m of[...S.m])if(now>=m.end&&(!jeep||jeep.m!==m))endMission(m,0);
  if(!S.vip&&lvlOf('accueil')&&now>S.vipAt){S.vip=newVip();toast('Nouvelle demande VIP à l’Accueil !',1)}
  // la mascotte ramasse une récolte de temps en temps
  if(S.hero.masc&&now>mascAt){mascAt=now+MASC_T[S.hero.masc-1]*1e3;const b=S.b.find(b=>!b.up&&['coin','food'].includes(bubbleOf(b))&&(b.t==='jardin'?S.food<foodCap():S.gold<goldCap()));if(b){collect(b);const v=vis.find(v=>v.masc);if(v)v.joy=1.200}}
  parkTick(now);newsTick(now);
  if(ev&&now>ev.end){ev=null;evAt=now+rnd(80,140)*1e3}
  if(!ev&&now>evAt&&!modalKind&&!document.hidden&&!S.tu&&!(S.gu>0&&S.gu<9))startEvent();
  feteTick(now);papTick(now);tuto();
  refresh();
}
