/* =====================================================================
   TUTORIEL : une main montre où toucher, jusqu'au premier animal sauvé
   ===================================================================== */
/* Renvoie [élément ou point de la carte, phrase] ; null = rien à montrer */
function tutoStep(){
  const build=(t,n,why)=>{
    const has=S.b.find(b=>b.t===t);if(has)return null;
    if(pl)return pl.t===t?[$('pok'),pl.ok?'Glisse-le où tu veux, puis valide.':'Cet endroit est pris : glisse-le ailleurs.']:[document.querySelector('[data-act="place-end"]'),'Termine d’abord ici.'];
    if(works()>=BUILDERS)return[null,'Les équipes construisent, encore quelques secondes...'];
    if(!buildOpen)return[document.querySelector('[data-act="build"]'),why];
    const tb=B[t].cat;if(tab!==tb)return[$('tab-'+tb),`Ouvre l'onglet ${tb==='enc'?'Enclos':'Bâtiments'}.`];
    return[$('c-'+t),`Choisis : ${n}.`];
  };
  if(modalKind&&!['missions','care'].includes(modalKind))return null;
  if(modalKind!=='missions'&&modalKind!=='care'){
    if(sel&&!pl)return[$q('[data-act="unsel"]'),'Ferme cette fiche pour continuer.'];
    const b=build('jardin','Ferme à baies','Construisons une ferme pour nourrir les animaux.')||build('foret','Enclos Forêt','Maintenant, un enclos pour accueillir ton premier ami.')||build('clinique','Clinique','Il manque la Clinique, pour soigner les blessés.');if(b)return b;
    const wait=['jardin','foret','clinique'].map(t=>S.b.find(b=>b.t===t)).find(b=>b&&!b.l&&b.t!=='jardin');if(wait)return[null,'Le chantier avance. Encore un petit instant !'];
    if(patients().length){const c=first('clinique');return c?[c,'Un patient ! Touche le cœur au-dessus de la Clinique.','bulle']:null}
    if(S.m.length)return[null,'La mission est en route...'];
    return[document.querySelector('[data-act="missions"]'),'Un lapin a besoin d’aide. En mission !'];
  }
  if(modalKind==='missions'){const g=$('dr-lapin');return g?[g,'Conduis la jeep jusqu’à lui !']:S.m.length||patients().length?null:zone!=='foret'?[$('z-foret'),'Choisis la forêt.']:null}
  return null;
}
/* ---------- Outils de guidage ---------- */
const $q=q=>document.querySelector(q);
/* Mène à un bâtiment : sa fiche, puis le bouton voulu */
const goSel=(b,btn,t1,t2)=>pl?[$('pend')||$q('[data-act="place-end"]'),'Termine d’abord ici.']:buildOpen?[$q('[data-act="close-build"]'),'Ferme ce panneau.']:sel===b.id?[$q('#info '+btn),t2]:sel?[$q('[data-act="unsel"]'),'Ferme cette fiche.']:[b,t1];
/* Mène à la construction d'un type, puis à sa pose */
function goBuild(t,why){
  if(pl)return pl.t===t?pl.paint?[freeSpot(),'Touche l’herbe à l’endroit que tu veux.']:[$('pok'),pl.ok?'Glisse-le où tu veux, puis valide.':'Cet endroit est pris : glisse-le ailleurs.']:[$q('[data-act="place-end"]'),'Termine d’abord ici.'];
  if(!buildOpen)return sel?[$q('[data-act="unsel"]'),'Ferme cette fiche.']:[$q('[data-act="build"]'),why];
  const c=B[t].cat;if(tab!==c)return[$('tab-'+c),`Ouvre l'onglet ${{enc:'Enclos',bat:'Bâtiments',dec:'Décorations'}[c]}.`];return[$('c-'+t),`Choisis : ${B[t].n}.`];
}
function freeSpot(){const[cx,cy]=toCell(...toWorld(vw/2,vh*.45)).map(Math.floor);let o=null,d=1e9;for(let x=0;x<N;x++)for(let y=0;y<N;y++)if(!occ[x][y]){const k=Math.hypot(x-cx,y-cy);if(k<d){d=k;o=[x,y]}}return o?{t:'chemin',x:o[0],y:o[1]}:null}
const closeStep=()=>[$q('.sheet .x'),'Ferme cette fenêtre.'];
const bubStep=(b,t)=>sel||buildOpen||pl?goSel(b,'.none',t,t):[b,t,'bulle'];

/* ---------- La suite du tutoriel, après le premier animal sauvé ---------- */
const GUIDE=[
  {done:()=>S.q.length>0||!QUESTS.slice(0,4).some(q=>q.v(S)[0]>=q.v(S)[1]),go:()=>modalKind?null:opt.obj?[$q('#qlist .q.ok'),'Un objectif doré est réussi. Touche-le pour ta récompense !']:[$('qpill'),'Ouvre tes objectifs.']},
  {pre:b=>{b.st=Math.max(b.st,30)},done:()=>S.st.collect>0,go:b=>modalKind?null:bubStep(b,'Les visiteurs paient pour voir ton animal. Touche la pièce pour ramasser l’or !')},
  {pre:b=>{b.fed=0;b.st=0;S.food=Math.max(S.food,mealCost(b)+10)},done:()=>S.st.fed>0,go:b=>modalKind?null:bubStep(b,'Il a faim : touche la gamelle pour le nourrir. Nourri, il rapporte plus.')},
  {pre:b=>{b.cl=Date.now()-CLEAN*.8;b.st=0},done:()=>S.st.clean>0,go:b=>modalKind?null:bubStep(b,'Son enclos est sale. Touche le balai !')},
  {done:()=>S.st.hugs>0,go:b=>{if(modalKind==='animal')return[$q('[data-act="pet"]'),'Une caresse, et votre amitié grandit.'];if(modalKind)return null;const a=inside(b)[0],p=a&&pets.get(a.id);return sel||buildOpen||pl?goSel(b,'.none','',''):p?.sx!=null?[{px:p.sx,py:p.sy-20},'Touche ton animal pour ouvrir sa fiche.']:null}},
  {pre:()=>{S.gold=Math.max(S.gold,30)},done:()=>S.b.some(b=>B[b.t].joy),go:()=>modalKind?closeStep():goBuild('fleurs','Un joli parc attire du monde. Pose des fleurs !')},
  {done:()=>S.gd.n>0,go:()=>modalKind==='gift'?[$q('[data-act="gift-ok"]'),'Ouvre ton cadeau !']:modalKind?closeStep():pl?[$('pend'),'Touche Terminé quand tu as fini.']:buildOpen||sel?goSel({id:-1},'.none','',''):[$q('#tools [data-act="gift"]'),'Un cadeau t’attend chaque jour ici.']},
  {done:()=>!!aide||aideUsed,go:()=>modalKind?closeStep():sel?[$q('[data-act="unsel"]'),'Ferme cette fiche.']:buildOpen?[$q('[data-act="close-build"]'),'Ferme ce panneau.']:[$('aide'),'Tu hésites ? Ce bouton te montre toujours quoi faire. Essaie !']}
];
let gPre=-1,aide=null,aideUsed=false;
function guideStep(){
  if(!(S.gu>0&&S.gu<9))return null;const b=S.b.find(b=>isEnc(b.t)&&inside(b).length);if(!b)return null;
  let g=GUIDE[S.gu-1];while(g&&g.done(b)){S.gu++;gPre=-1;save();g=GUIDE[S.gu-1]}
  if(!g){S.gu=9;save();return null}if(gPre!==S.gu){gPre=S.gu;g.pre?.(b)}
  return g.go(b);
}
/* ---------- « Que faire ? » : cherche la chose la plus utile maintenant ---------- */
function goals(){
  const now=Date.now(),L=[],add=(ok,done,go)=>{if(ok)L.push({done,go})},E=S.b.filter(b=>isEnc(b.t)&&b.l),of=k=>S.b.find(b=>!b.up&&bubbleOf(b)===k),n0=S.q.length;
  add(patients().length&&first('clinique'),()=>!patients().length,()=>modalKind==='care'||modalKind==='named'?null:modalKind?closeStep():bubStep(first('clinique'),'Un animal attend tes soins à la Clinique.'));
  add(QUESTS.filter(q=>!S.q.includes(q.id)).slice(0,3).some(q=>q.v(S)[0]>=q.v(S)[1]),()=>S.q.length>n0,()=>modalKind?closeStep():sel||buildOpen?goSel({id:-1},'.none','',''):!opt.obj?[$('qpill'),'Ouvre tes objectifs.']:[...document.querySelectorAll('#qlist .q.ok')].some(e=>e.offsetParent)?[[...document.querySelectorAll('#qlist .q.ok')].find(e=>e.offsetParent),'Objectif réussi ! Touche-le pour ta récompense.']:[$('qfold'),'Ouvre la liste : un objectif est réussi.']);
  for(const[k,t]of[['bowl','Ces animaux ont faim. Touche la gamelle.'],['broom','Cet enclos est sale. Touche le balai.'],['chest','Un visiteur VIP est content. Touche le coffre !'],['coin','De l’or est prêt. Touche la pièce !'],['food','La récolte est prête. Touche les baies !']]){const b=of(k);
    const room=k==='coin'?S.gold<goldCap()*.6:k==='food'?S.food<foodCap()*.6:k==='bowl'?b&&S.food>=mealCost(b):true;add(b&&room,()=>!S.b.includes(b)||bubbleOf(b)!==k&&!sel&&!buildOpen&&!pl,()=>modalKind==='vip'?[$('vipok'),'Ouvre le coffre !']:modalKind?closeStep():bubStep(b,t))}
  const gn=S.gd.n;add(giftReady(),()=>S.gd.n>gn,()=>modalKind==='gift'?[$q('[data-act="gift-ok"]'),'Ouvre ton cadeau !']:modalKind?closeStep():sel||buildOpen||pl?goSel({id:-1},'.none','',''):[$q('#tools [data-act="gift"]'),'Ton cadeau du jour t’attend.']);
  const up=b=>add(b&&!b.up&&upCost(b)&&upgradeWhy(b)==='',()=>!!b.up||!S.b.includes(b),()=>modalKind?closeStep():goSel(b,'#upg',`Tu peux améliorer : ${B[b.t].n}. Touche-le.`,'Touche ici pour l’améliorer.'));
  up(first('hq'));
  const has=S.b.length,mk1=(t,w)=>add(!cnt(S,t)&&!S.b.some(b=>b.t===t)&&!buildLock(t)&&S.gold>=buildCost(t)&&works()<BUILDERS,()=>S.b.some(b=>b.t===t),()=>modalKind?closeStep():goBuild(t,w));
  for(const[t,w]of[['jardin','Il faut une ferme pour nourrir tes animaux.'],['foret','Construis un enclos pour tes animaux.'],['clinique','Construis la Clinique pour soigner.'],['garage','Construis le Garage pour avoir une équipe.'],['accueil','Construis l’Accueil : plus de visiteurs !']])mk1(t,w);
  const L2=[['silo','Un Entrepôt garde plus d’or.'],['glacier','Tes visiteurs veulent des glaces !'],['atelier','Construis l’Atelier pour créer des décors.'],['souvenirs','Une boutique de souvenirs plairait beaucoup.'],['resto','Tes visiteurs ont faim : un Restaurant !']];
  // objectifs affichés que la main sait montrer
  const nq=QUESTS.filter(q=>!S.q.includes(q.id)).slice(0,3).map(q=>q.id),deco=S.b.filter(b=>B[b.t].joy).length;
  if(nq.includes('dec'))add(S.gold>=B.fleurs.cost&&freeSpot(),()=>S.b.filter(b=>B[b.t].joy).length>deco&&!pl,()=>modalKind?closeStep():pl&&S.b.filter(b=>B[b.t].joy).length>deco?[$('pend'),'Touche Terminé quand tu as fini.']:goBuild('fleurs','Objectif : pose des décorations.'));
  if(nq.includes('toy'))toyGoal();
  const sp=SPS.filter(k=>!missionLock(k)).sort((a,b)=>!!S.al[a]-!!S.al[b]||AN[b].r-AN[a].r)[0],ms=S.m.length+S.st.missions;
  add(sp,()=>S.m.length+S.st.missions>ms,()=>modalKind==='missions'?zone!==AN[sp].b?[$('z-'+AN[sp].b),`Choisis : ${ZONES[AN[sp].b].n}.`]:[$('dr-'+sp),`${AN[sp].n} a besoin de toi. En route !`]:modalKind?closeStep():sel||buildOpen||pl?goSel({id:-1},'.none','',''):[$q('[data-act="missions"]'),'Pars sauver un nouvel animal.']);
  for(const[t,w]of L2)mk1(t,w);
  for(const t of ENC)mk1(t,'Ouvre un nouveau milieu pour de nouvelles espèces.');
  for(const b of E)up(b);for(const b of S.b)if(!isEnc(b.t)&&b.t!=='hq'&&!isDec(b.t)&&b.l)up(b);
  toyGoal();
  function toyGoal(){const lo=E.find(b=>inside(b).some(a=>!needs(a,b)[2][1]&&S.gold>=TOYS[WISH[a.sp][1]].g)),j0=lo?.j;
  add(lo,()=>lo.j!==j0,()=>{const a=inside(lo).find(a=>!needs(a,lo)[2][1]);return modalKind==='toys'&&a?[$('ty-'+WISH[a.sp][1]),`${a.n} rêve de ce jouet !`]:modalKind?closeStep():goSel(lo,'#toy','Un animal d’ici rêve d’un jouet.','Ouvre les jouets.')})}
  const h0=S.st.hugs,pa=S.a.find(a=>a.e&&now-a.pt>12e4&&pets.get(a.id)?.sx!=null);
  add(pa,()=>S.st.hugs>h0,()=>{const p=pets.get(pa.id);return modalKind==='animal'?[$q('[data-act="pet"]'),'Fais-lui une caresse !']:modalKind?closeStep():sel||buildOpen||pl?goSel({id:-1},'.none','',''):p?[{px:p.sx,py:p.sy-20},`Tout va bien ! Va câliner ${pa.n}.`]:null});
  return L;
}
function startAide(){
  aideUsed=true;const g=goals()[0];if(!g){toast('Tout va bien ! Tes équipes travaillent : profite de la balade.',1);return}
  aide={...g,end:Date.now()+6e4};tutoSaid='';tuto();
}
function aideStep(){if(!aide)return null;if(aide.done()||Date.now()>aide.end){aide=null;return null}return aide.go()}
let tutoEl=null,tutoSaid='';
function tuto(){
  const hand=$('hand'),box=$('tbox');$('ui').classList.toggle('guide',!!S?.tu);
  if(S&&slot>=0&&!S.tu&&!photo){
    const s=aideStep()||guideStep();if(s&&(s[0]||!aide)){tutoShow(s,hand,box);return}
  }
  if(!S||slot<0||!S.tu){hand.classList.add('hide');box.classList.add('hide');return}
  if(S.st.rescued>0&&!modalKind){S.tu=0;save();hand.classList.add('hide');box.classList.add('hide');openModal('Premier animal sauvé !',`<div class="center"><img src="${animalURL(S.av)}" alt="" width="120" height="120"><p>Bravo ! Ton animal a maintenant sa maison.</p><p>Voyons comment prendre soin de lui et gagner de l'or.</p><button class="btn coral" data-act="close">On continue !</button></div>`,{w:'460px'});return}
  tutoShow(tutoStep(),hand,box);
}
/* Un point du bâtiment qu'on peut vraiment toucher : ni caché par un voisin, ni sur un animal ou une bulle */
function aimAt(b){
  const s=B[b.t].s,o=[];for(const u of[.5,.88,.15,.3,.7])for(const v of[.5,.88,.15,.3,.7])o.push([b.x+s*u,b.y+s*v]);
  for(const strict of[1,0])for(const[u,v]of o){const[x,y]=P(u,v);if(pickBuilding(x,y)!==b)continue;
    if(strict&&(S.a.some(a=>{const p=pets.get(a.id);return a.e&&p?.sx!=null&&Math.hypot(x-p.sx,(y-(p.sy-24*p.z))*.8)<34})||S.b.some(k=>{if(k.up||!bubbleOf(k))return false;const[c,d]=bubblePos(k);return Math.hypot(x-c,y-d)<40})))continue;return[x,y]}
  return bubblePos(b);
}
function tutoShow(s,hand,box){
  if(s){talkEnd=0;$('talk').classList.add('hide')}
  hand.classList.toggle('hide',!s||!s[0]);box.classList.toggle('hide',!s);if(!s)return;
  put(box,`<span>${s[1]}</span><button data-act="tuto-skip">Passer</button>`);
  if(tutoSaid!==s[1]){tutoSaid=s[1];say(s[1])}
  let x,y;const e=s[0];if(!e)return;
  if(e.getBoundingClientRect){if(tutoEl!==e||e.getBoundingClientRect().top>vh-20||e.getBoundingClientRect().left>vw-20){tutoEl=e;if(e.closest('#tray,#mbody,.acts'))e.scrollIntoView({block:'center',inline:'center'})}const r=e.getBoundingClientRect();if(!r.width){hand.classList.add('hide');return}x=r.left+r.width/2;y=r.top+r.height*.6}
  else{const[a,b]=e.px!=null?[e.px,e.py]:s[2]?bubblePos(e):e.id?aimAt(e):P(e.x+B[e.t].s/2,e.y+B[e.t].s/2);[x,y]=toScreen(a,b);
    // la cible ne doit jamais rester cachée sous un bouton
    if(x<(opt.obj&&!S.tu?285:60)||y<95||x>vw-200||y>vh-115)glide={x:a,y:b+20}}
  hand.style.transform=`translate(${Math.round(x)}px,${Math.round(y)}px)`;
}
