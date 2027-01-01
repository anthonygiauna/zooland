/* =====================================================================
   PAPILLONS : ils traversent le parc, on les touche pour les ajouter
   à sa collection (ils repartent aussitôt, libres)
   ===================================================================== */
/* a : ailes, b : bord, t : taches, r : rareté, nuit : ne sort que le soir */
const PAP={
  citron:{n:'Citron',r:0,a:'#f6e04a',b:'#d9bd22',t:'#ff9a2e',f:"C'est un champion : il peut vivre presque un an, plus que la plupart des papillons."},
  pieride:{n:'Piéride du chou',r:0,a:'#fffdf2',b:'#4a4650',t:'#4a4650',f:'Ses chenilles adorent les feuilles de chou.'},
  ortie:{n:'Petite tortue',r:0,a:'#f58a2c',b:'#4a2f25',t:'#3d7fd8',f:"Ses chenilles grandissent sur les orties. Laisse-leur un petit coin d'orties au jardin !"},
  azure:{n:'Azuré',r:0,a:'#6f9df0',b:'#3b5cae',t:'#e8f0ff',f:'Certaines de ses chenilles sont protégées par des fourmis.'},
  vulcain:{n:'Vulcain',r:0,a:'#3a2c2c',b:'#e8452c',t:'#ffffff',f:"C'est un voyageur : au printemps, beaucoup arrivent du sud."},
  aurore:{n:'Aurore',r:1,a:'#fffaf0',b:'#ff9430',t:'#8aa35a',f:'Seul le mâle a le bout des ailes orange.'},
  paon:{n:'Paon-du-jour',r:1,a:'#c8402f',b:'#5a3328',t:'#4f8ff0',f:'Les ronds sur ses ailes ressemblent à des yeux : ça surprend les oiseaux.'},
  machaon:{n:'Machaon',r:1,a:'#ffe27a',b:'#2f2c33',t:'#4f7fe0',q:1,f:'Sa chenille aime les feuilles de carotte et de fenouil.'},
  monarque:{n:'Monarque',r:1,a:'#f27b22',b:'#2b2226',t:'#ffffff',f:'En Amérique, il peut voyager sur des milliers de kilomètres pour passer l’hiver au chaud.'},
  flambe:{n:'Flambé',r:2,a:'#fff3c4',b:'#3a3230',t:'#ff9a2e',q:1,f:'Il sait planer longtemps, sans battre des ailes.'},
  morpho:{n:'Morpho bleu',r:2,a:'#2f8cf5',b:'#152c5c',t:'#a8e4ff',f:"Son bleu n'est pas une vraie couleur : c'est la lumière qui joue sur ses écailles."},
  nuit:{n:'Grand paon de nuit',r:2,a:'#a58468',b:'#5a4438',t:'#2b2226',nuit:1,f:"C'est le plus grand papillon d'Europe. Il ne vole que la nuit."}};
const PAPK=Object.keys(PAP);
let papi=null,papAt=0;
function drawPap(c,k,x,y,s,flap=1,rot=0){
  const p=PAP[k];c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);
  for(const d of[-1,1]){c.save();c.scale(d*(.25+.75*flap),1);
    if(p.q)curve(c,[9,12,14,20,11,26],p.b,3);
    ell(c,10,8,10,9,p.b,.5);ell(c,9.500,7.500,7.500,6.500,p.a,.5);ell(c,13,-8,14,10.500,p.b,-.55);ell(c,12,-7.500,11,7.800,p.a,-.55);
    ell(c,17,-10,2.800,2.800,p.t);ell(c,11,9,2.400,2.400,p.t);if(p.r)ell(c,17,-10,1.200,1.200,'#ffffffb0');c.restore();
    curve(c,[0,-9,d*3,-16,d*6,-18],'#3a2a24',1.300)}
  ell(c,0,0,2.400,10,'#3a2a24');ell(c,0,-9,2.600,2.600,'#3a2a24');c.restore();
}
const papURL=k=>urlCache['p'+k]||(urlCache['p'+k]=(()=>{const cv=mk(150,140),c=cv.getContext('2d');drawPap(c,k,75,70,2.400);return cv.toDataURL()})());
function papPick(){const n=night()>.5,r=Math.random(),q=r<.62?0:r<.9?1:2,l=PAPK.filter(k=>PAP[k].r===q&&(!PAP[k].nuit||n));return n&&!S.pap.nuit&&Math.random()<.3?'nuit':pick(l)}
function papTick(now){
  if(!papAt){papAt=now+rnd(20,40)*1e3;return}
  if(papi||now<papAt||modalKind||photo||pl||document.hidden||S.tu||S.gu>0&&S.gu<9)return;
  const d=pick([-1,1]),[x0,y0]=toWorld(d>0?-30:vw+30,rnd(vh*.3,vh*.62));papi={k:papPick(),x:x0,y:y0,d,v:(vw+60)/cam.z/(CALM?24:19),t:0,ph:rnd(0,6)};
  if(!Object.keys(S.pap).length)toast('Oh, un papillon ! Touche-le pour ta collection.',1);
}
function drawPapi(c,dt){
  const p=papi;if(!p)return;if(slot<0||photo||p.t>34){papi=null;papAt=Date.now()+rnd(45,90)*1e3;return}
  p.t+=dt;p.x+=p.d*p.v*dt*(CALM?1:.75+.5*Math.sin(p.t*1.300+p.ph));const s=Math.max(.95,.9/cam.z);p.sy=p.y+(CALM?0:(Math.sin(p.t*2.100+p.ph)*26+Math.sin(p.t*5)*7)/cam.z);
  ell(c,p.x,p.sy+52*s,11*s,4*s,'#1f4a1a30');if(PAP[p.k].r)glow(c,p.x,p.sy,34*s,.4);drawPap(c,p.k,p.x,p.sy,s,CALM?1:.2+.8*Math.abs(Math.sin(p.t*9)),p.d*.25);
}
function tapPap(wx,wy){
  const p=papi;if(!p||p.sy==null||Math.hypot(wx-p.x,wy-p.sy)>Math.max(34,36/cam.z))return false;
  papi=null;papAt=Date.now()+rnd(45,90)*1e3;const P0=PAP[p.k],neuf=!S.pap[p.k];S.pap[p.k]=Math.min(999,(S.pap[p.k]||0)+1);
  const g=gain('gold',goldCap()*.01*(P0.r+1));gain('hearts',neuf?4+P0.r*3:1);puff(p.x,p.sy,[P0.a,P0.t,'#fff']);floatText(p.x,p.sy-24,P0.n);vib(12);
  if(neuf){sfx.fanfare();toast(`Nouveau papillon : ${P0.n} ! +${fmt(g)} or, +${4+P0.r*3} cœurs`,1)}else sfx.heart();
  if(!S.cos.includes('ailes')&&PAPK.every(k=>S.pap[k])){S.cos.push('ailes');setTimeout(()=>toast('Collection complète ! Tu gagnes les ailes de papillon pour tes animaux.',1),2500)}
  save();refresh();return true;
}
const papHTML=()=>{const n=PAPK.filter(k=>S.pap[k]).length;return`<p class="center"><b>${n} / ${PAPK.length}</b> papillons. ${n<PAPK.length?'Ils traversent le parc de temps en temps : touche-les ! Trouve-les tous pour gagner des ailes à porter.':'Bravo, tu les connais tous !'}</p><div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(150px,1fr))">${PAPK.map(k=>{const p=PAP[k],v=S.pap[k];return`<div class="sp tro ${v?'own':''}"><img src="${papURL(k)}" alt="" class="${v?'':'ombre'}" style="height:70px;object-fit:contain"><b>${v?p.n:'?'}</b><small>${v?p.f:p.nuit?'Il ne sort que la nuit.':p.r===2?'Très rare.':p.r?'Plutôt rare.':'On le voit souvent.'}</small>${v?`<span class="stat">Vu ${v} fois</span>`:''}</div>`}).join('')}</div>`};
Object.assign(ACT,{papillons(){openModal('Mes papillons',papHTML,{kind:'papillons',w:'740px'})}});
