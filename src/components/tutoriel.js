/* =====================================================================
   TUTORIEL : une main montre où toucher, jusqu'au premier animal sauvé
   ===================================================================== */
/* Renvoie [élément ou point de la carte, phrase] ; null = rien à montrer */
function tutoStep(){
  const build=(t,n,why)=>{
    const has=S.b.find(b=>b.t===t);if(has)return null;
    if(pl)return pl.t===t?[$('pok'),pl.ok?'Glisse-le où tu veux, puis valide.':'Cet endroit est pris : glisse-le ailleurs.']:[document.querySelector('[data-act="place-end"]'),'Termine d’abord ici.'];
    if(works()>=BUILDERS)return[null,'Les deux équipes construisent, encore quelques secondes...'];
    if(!buildOpen)return[document.querySelector('[data-act="build"]'),why];
    const tb=B[t].cat;if(tab!==tb)return[$('tab-'+tb),`Ouvre l'onglet ${tb==='enc'?'Enclos':'Bâtiments'}.`];
    return[$('c-'+t),`Choisis : ${n}.`];
  };
  if(modalKind&&!['missions','care'].includes(modalKind))return null;
  if(modalKind!=='missions'&&modalKind!=='care'){
    const b=build('jardin','Ferme à baies','Construisons une ferme pour nourrir les animaux.')||build('foret','Enclos Forêt','Maintenant, un enclos pour accueillir ton premier ami.')||build('clinique','Clinique','Il manque la Clinique, pour soigner les blessés.');if(b)return b;
    const wait=['jardin','foret','clinique'].map(t=>S.b.find(b=>b.t===t)).find(b=>b&&!b.l&&b.t!=='jardin');if(wait)return[wait,'Le chantier avance. Encore un petit instant !'];
    if(patients().length){const c=first('clinique');return c?[c,'Un patient ! Touche le cœur au-dessus de la Clinique.','bulle']:null}
    if(S.m.length)return[null,'La mission est en route...'];
    return[document.querySelector('[data-act="missions"]'),'Un lapin a besoin d’aide. En mission !'];
  }
  if(modalKind==='missions'){const g=$('dr-lapin');return g?[g,'Conduis la jeep jusqu’à lui !']:S.m.length||patients().length?null:zone!=='foret'?[$('z-foret'),'Choisis la forêt.']:null}
  return null;
}
let tutoEl=null;
function tuto(){
  const hand=$('hand'),box=$('tbox');$('ui').classList.toggle('guide',!!S?.tu);if(!S||slot<0||!S.tu){hand.classList.add('hide');box.classList.add('hide');return}
  if(S.st.rescued>0&&!modalKind){S.tu=0;save();hand.classList.add('hide');box.classList.add('hide');openModal('Bravo, tu sais tout faire !',`<div class="center"><img src="${animalURL(S.av)}" alt="" width="120" height="120"><p>Suis maintenant tes objectifs en haut à gauche : quand l'un d'eux devient doré, touche-le pour recevoir ta récompense.</p><p>Un <b>cadeau du jour</b> t'attend aussi en haut à droite.</p><button class="btn coral" data-act="close">À moi de jouer !</button></div>`,{w:'460px'});return}
  const s=tutoStep();hand.classList.toggle('hide',!s||!s[0]);box.classList.toggle('hide',!s);if(!s)return;
  put(box,`<span>${s[1]}</span><button data-act="tuto-skip">Passer</button>`);
  let x,y;const e=s[0];if(!e)return;
  if(e.getBoundingClientRect){if(tutoEl!==e||e.getBoundingClientRect().top>vh-20||e.getBoundingClientRect().left>vw-20){tutoEl=e;if(e.closest('#tray,#mbody'))e.scrollIntoView({block:'center',inline:'center'})}const r=e.getBoundingClientRect();if(!r.width){hand.classList.add('hide');return}x=r.left+r.width/2;y=r.top+r.height*.6}
  else{const[a,b]=s[2]?bubblePos(e):P(e.x+B[e.t].s/2,e.y+B[e.t].s/2);[x,y]=toScreen(a,b);if(x<40||y<60||x>vw-120||y>vh-40)glide={x:a,y:b+20}}
  hand.style.transform=`translate(${Math.round(x)}px,${Math.round(y)}px)`;
}
