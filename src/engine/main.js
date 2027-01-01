/* =====================================================================
   12. DÉMARRAGE
   ===================================================================== */
function resetView(){vis=[];parts=[];pets.clear();sel=null;pl=null;buildOpen=false;ev=null;balloon=null;jeep=null;undoL=[];talkEnd=talkAt=tipAt=0;upSet.clear();upTold.clear();newsAt=0;$('talk').classList.add('hide');care=null;photo=null;tokens=[];stars=[];papi=null;papAt=0;tick.t=0;$('photo').classList.add('hide')}
/* Sanctuaire vitrine affiché derrière l'écran d'accueil */
function demo(){
  const s=newState('Démo','renard');s.b=[];let id=1;const add=(t,x,y,l=1)=>{s.b.push({id,t,x,y,l,up:null,st:0,last:Date.now(),fed:Date.now()+1e9});return id++};
  add('hq',5,5,4);const e=[add('foret',1,1,3),add('savane',9,1,4),add('lagon',1,9,3),add('banquise',5,1,3),add('jungle',9,9,5),add('marais',1,5,2)];s.b.find(b=>b.t==='jungle').sk=2;s.b.find(b=>b.t==='savane').sk=1;add('clinique',9,5,3);add('jardin',5,10,3);add('jardin',11,5,2);
  for(let i=0;i<14;i++){add('chemin',i,8);add('chemin',8,i===8?0:i)}
  for(const[t,x,y]of[['fontaine',7,9],['cerisier',7,10],['cerisier',7,12],['arbre',4,12],['fleurs',5,12],['fleurs',6,12],['lampe',4,9],['banc',4,10],['arbre',13,8],['arbre',12,13],['cerisier',0,4],['fleurs',12,3]])if(!s.b.some(b=>x>=b.x&&y>=b.y&&x<b.x+B[b.t].s&&y<b.y+B[b.t].s))add(t,x,y);
  const put=(sp,k,ra=0,cos='')=>s.a.push({id:id++,sp,ra,n:'',e:e[k],h:1,star:3,hb:0,cos,bo:0,bk:1});
  ['renard','ours','cerf'].forEach(k=>put(k,0));['elephant','lion','zebre','suricate'].forEach(k=>put(k,1));['dauphin','loutre','tortue'].forEach(k=>put(k,2));['pingouin','polaire','phoque','pingouin'].forEach(k=>put(k,3));['panda','tigre','singe','roux'].forEach(k=>put(k,4));['capybara','flamant','hippo'].forEach(k=>put(k,5));
  return s;
}
function showTitle(){
  slot=-1;visit=null;S=demo();groundCv=paintGround();resetView();rebuildOcc();titleCam();
  $('ui').classList.add('hide');$('visit').classList.add('hide');$('title').classList.remove('hide');
  $('slots').innerHTML=[0,1,2,3].map(i=>{const s=readSlot(i);return s?`<div class="slot"><img src="${animalURL(s.av)}" alt=""><b>${esc(s.name)}</b><small>Niveau ${hqL(s)} · ${s.a.length} ${s.a.length>1?'animaux':'animal'}</small><button class="btn coral" data-act="play" data-a="${i}">Jouer</button><button class="btn plain" data-act="erase" data-a="${i}">Effacer</button></div>`:`<div class="slot"><img src="${animalURL(['lapin','panda','pingouin','capybara'][i])}" alt="" style="opacity:.45"><b>Joueur ${i+1}</b><small>Emplacement libre</small><button class="btn" data-act="create" data-a="${i}">Nouvelle partie</button></div>`}).join('');
}
function play(i){
  const s=readSlot(i);if(!s){toast("Cette partie n'a pas pu être lue.");showTitle();return}
  const vu=s.last;wide();navigator.storage?.persist?.().catch(()=>{});const raw=store.get('slot'+i);if(raw)store.set('bak'+i,JSON.stringify(s));store.set('last',String(i));
  resetView();visit=null;$('visit').classList.add('hide');S=s;slot=i;groundCv=paintGround();rebuildOcc();mascAt=Date.now()+15e3;const now=Date.now();soinAway(now);weekList();const away=(now-s.last)/6e4;
  evAt=now+70e3;const before=S.b.reduce((n,b)=>n+b.st,0);for(const b of S.b)produce(b,now);
  $('title').classList.add('hide');$('ui').classList.remove('hide');homeCam();
  for(let k=0;k<3;k++)spawnVisitor(false);refresh();
  if(away>3&&S.a.some(a=>a.e)){ // petit cadeau de retour
    const g=gain('gold',Math.min(goldCap()*.3,S.b.reduce((n,b)=>n+(isEnc(b.t)?rate(b):0),0)*away*.15));
    openModal('Content de te revoir !',`<div class="center"><img src="${animalURL(S.av)}" alt="" width="150" height="150"><p>Pendant ton absence, les visiteurs ont laissé <b>${fmt(g)}</b> ${ic('coin')} à l'accueil${S.b.reduce((n,b)=>n+b.st,0)>before?', et des récoltes t’attendent sur la carte':''}.</p><button class="btn coral" data-act="close">Merci !</button></div>`,{w:'460px'});
  }
  save();if(S.st.rescued>2&&now-S.ex>5*864e5)setTimeout(()=>{if(slot===i&&!modalKind)toast('Pense à garder une copie de ta partie : Menu, Sauvegarde.')},25e3);
  if(!storageOK)toast('Ce navigateur bloque la sauvegarde. Pense à exporter ta partie.');
  enLigneOuvre(vu);
}
function boot(data){
  if(data?.slots)data.slots.forEach((v,i)=>{if(v&&!store.get('slot'+i))store.set('slot'+i,v)});
  applyOpt();$('logo').innerHTML=logoSVG();checkWide();resize();showTitle();installBoot();
  if(data?.slot>=0&&store.get('slot'+data.slot))play(data.slot);
  requestAnimationFrame(frame);setInterval(tick,250);setInterval(save,5000);setInterval(()=>{music();ambiance()},200);
  enLigneBoot();readLink();
}
addEventListener('resize',()=>{checkWide();resize()});addEventListener('hashchange',readLink);
addEventListener('pagehide',save);document.addEventListener('visibilitychange',()=>{if(document.hidden){save();AC?.suspend?.().catch(()=>{})}else if(!muted)AC?.resume?.().catch(()=>{})});
/* Reprise après une mise à jour quand le jeu est ouvert comme page Claude ; sans effet hors ligne */
const hot=window.claude?.hot;
hot?.snapshot?.(()=>{save();return{slot,slots:[0,1,2,3].map(i=>store.get('slot'+i))}});
hot?.ready?hot.ready(boot):boot(null);
