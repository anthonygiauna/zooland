/* =====================================================================
   10. ACTIONS (boutons)
   ===================================================================== */
function startPlace(t,id){
  const s=B[t].s,b=id&&byId(id);pl={t,id:id||0,x:0,y:0,ok:false,paint:isDec(t)&&!id};if(b){pl.x=b.x;pl.y=b.y}
  else{ // case libre la plus proche du centre de l'écran
    const[wx,wy]=toWorld(vw/2,vh*.45),[cx,cy]=toCell(wx,wy);let best=1e9;pl.x=clamp(Math.round(cx-s/2),0,N-s);pl.y=clamp(Math.round(cy-s/2),0,N-s);
    for(let x=0;x<=N-s;x++)for(let y=0;y<=N-s;y++){const d=Math.hypot(x+s/2-cx,y+s/2-cy);if(d<best&&canPut(t,0,x,y)){best=d;pl.x=x;pl.y=y}}
  }
  checkPlace();refresh();
}
function canPut(t,id,x,y){const s=B[t].s;if(x<0||y<0||x+s>N||y+s>N)return false;for(let i=0;i<s;i++)for(let j=0;j<s;j++){const o=occ[x+i][y+j];if(o&&o.id!==id&&!(o.t==='chemin'&&t!=='chemin'))return false}return true}
function checkPlace(){pl.ok=canPut(pl.t,pl.id,pl.x,pl.y)}
function clearPaths(b){const s=B[b.t].s;S.b=S.b.filter(o=>o===b||o.t!=='chemin'||b.t==='chemin'||o.x<b.x||o.y<b.y||o.x>=b.x+s||o.y>=b.y+s)}
function newBuilding(t,x,y){
  const cost=buildCost(t),dec=isDec(t);if(B[t].craft&&!(S.inv[t]>0))return null;
  if(S.gold<cost){toast("Il n'y a pas assez de pièces d'or.");sfx.no();return null}
  if(!dec&&works()>=BUILDERS){toast('Tes équipes de chantier sont occupées. Attends un peu ou relève un défi !');sfx.no();return null}
  S.gold-=cost;const b=newB(S.nid++,t,x,y,dec?1:0);const old=S.b.filter(o=>o.t==='chemin');S.b.push(b);if(B[t].craft)S.inv[t]--;clearPaths(b);undoL.push({id:b.id,t,cost,at:Date.now(),paths:t==='chemin'?[]:old.filter(o=>!S.b.includes(o))});if(undoL.length>60)undoL.shift();rebuildOcc();if(!dec)startWork(b,B[t].t);save();return b;
}
function paintPath(x,y){if(x<0||y<0||x>=N||y>=N||occ[x][y])return;const t=pl.t;if(newBuilding(t,x,y)){noise(0,.05,900,.12);if(t!=='chemin'){const[a,b]=P(x+.5,y+.5);puff(a,b-8)}if(B[t].craft&&!(S.inv[t]>0)){pl=null;drag=null;toast('Tu as tout posé.')}}refresh()}
/* Sur téléphone, la carte glisse pour garder le bâtiment visible au-dessus de son panneau */
function select(b){sel=b.id;buildOpen=false;pops.set(b.id,T);refresh();if(vw<=820||vh<=480){const s=B[b.t].s,[x,y]=P(b.x+s/2,b.y+s/2),top=60,h=$('sel').getBoundingClientRect().top;glide={x,y:clamp(y+(vh/2-(top+Math.max(h,top+60))/2)/cam.z-20,-40,N*TH*2+322)}}}
const ACT={
  infos(){infoId=sel;const b=byId(sel);if(b)openModal(`${B[b.t].n}${isDec(b.t)?'':` : niveau ${b.l}`}`,infosHTML,{kind:'infos',w:'680px'})},
  chantiers(){const l=S.b.filter(b=>b.up);if(l.length){select(l[0])}else toast(`${BUILDERS} équipes de chantier libres. Construis ou améliore quelque chose !`)},
  qfold(){$('quests').classList.toggle('open');refresh()},
  'sel-hq'(){select(S.b.find(b=>b.t==='hq'))},
  build(){buildOpen=true;sel=null;refresh()},'close-build'(){buildOpen=false;refresh()},unsel(){sel=null;refresh()},
  tab(a){tab=a;refresh();$('tray').scrollLeft=0},
  pick(t){const why=buildLock(t);if(why){toast(why);sfx.no();return}if(S.gold<buildCost(t)){toast(`Il faut ${fmt(buildCost(t))} pièces d'or.`);sfx.no();return}
    if(!isDec(t)&&works()>=BUILDERS){toast('Tes équipes de chantier sont occupées.');sfx.no();return}startPlace(t)},
  'place-ok'(){
    if(!pl.ok){sfx.no();return}
    if(pl.id){const b=byId(pl.id);b.x=pl.x;b.y=pl.y;clearPaths(b);rebuildOcc();sfx.build();sel=b.id;pl=null;save();refresh();return}
    const b=newBuilding(pl.t,pl.x,pl.y);if(!b)return;const s=B[b.t].s,[x,y]=P(b.x+s/2,b.y+s/2);puff(x,y);
    if(isDec(b.t)){sfx.build();if(B[b.t].craft?S.inv[b.t]>0:S.gold>=B[b.t].cost){const t=pl.t;let o=[[1,0],[0,1],[-1,0],[0,-1]].map(([i,j])=>[b.x+i,b.y+j]).find(([i,j])=>canPut(t,0,i,j));if(o){pl.x=o[0];pl.y=o[1]}pl.n=1;checkPlace();refresh();return}}
    pl=null;buildOpen=false;refresh();
  },
  'place-end'(){pl=null;refresh()},
  move(){startPlace(byId(sel).t,sel)},
  rotate(){const b=byId(sel);b.f=b.f?0:1;sfx.click();save();refresh()},
  clean(){clean(byId(sel))},
  remove(){const b=byId(sel);if(!isDec(b.t))return;if(B[b.t].craft)S.inv[b.t]=(S.inv[b.t]||0)+1;else gain('gold',B[b.t].cost/2);S.b=S.b.filter(x=>x!==b);sel=null;rebuildOcc();sfx.coin();save();refresh()},
  sell(){const b=byId(sel),why=sellWhy(b);if(why){toast(why);sfx.no();return}const v=sellValue(b);ask(`Démonter : ${B[b.t].n} ?`,`Tu récupères ${fmt(v)} pièces d'or, la moitié de ce qu'il a coûté. Ce bâtiment${b.l>1?` de niveau ${b.l}`:''} disparaîtra de la carte.`,'Démonter',()=>{closeModal();if(!S.b.includes(b)||sellWhy(b))return;const s=B[b.t].s,[x,y]=P(b.x+s/2,b.y+s/2);S.b=S.b.filter(o=>o!==b);sel=null;rebuildOcc();S.gold+=v;puff(x,y);sfx.build();toast(`+${fmt(v)} pièces d'or`,1);save();refresh()})},
  upgrade(){const b=byId(sel),why=upgradeWhy(b);if(why){toast(why);sfx.no();return}const u=upCost(b);if(!u||b.up)return;S.gold-=u.g;S.food-=u.f;startWork(b,u.t);save();refresh()},
  feed(){feed(byId(sel))},
  speed(a){openChallenge(a)},
  answer(a){
    if(a!=='1'){sfx.no();$('mbody').classList.remove('shake');void $('mbody').offsetWidth;$('mbody').classList.add('shake');toast('Presque ! Essaie encore.');return}
    const id=+chal.target.slice(1),now=Date.now(),o=chal.target[0]==='b'?byId(id)?.up:chal.target[0]==='j'?byId(id)?.job:S.m.find(m=>m.id===id);chal=null;closeModal();if(o)o.end=now;toast('Bravo, défi réussi !',1);tick();
  },
  missions(z){if(z)zone=z;sel=null;buildOpen=false;openModal('Missions de sauvetage',missionsHTML,{kind:'missions'});refresh()},
  zone(z){zone=z;refresh()},send(sp){startMission(sp,false)},drive(sp){startMission(sp,true)},lane(d){lane(+d)},
  care(id){openCare(+id)},
  dose(){const k=care;if(!k||k.step!==1)return;if(k.pos>=k.zone[0]&&k.pos<=k.zone[1]){sfx.heart();k.step=2;careStep()}else{sfx.no();$('cmsg').textContent=pick(['Oups, il a tourné la tête. Encore !','Presque ! Vise bien le vert.'])}},
  meal(f){const k=care;if(!k||k.step!==2)return;if(f===AN[k.a.sp].like){sfx.food();k.step=3;careStep()}else{sfx.no();$('cmsg').textContent='Pas celui-là. Regarde encore son rêve !';const d=$('dream');d.style.visibility='';setTimeout(()=>{if(d.isConnected)d.style.visibility='hidden'},1300)}},
  named(){closeModal()},
  album:openAlbum,
  species(k){if(!S.al[k]){const a=AN[k];toast(HQ()<a.hq?`Mystère... Pavillon niv. ${a.hq} requis.`:`À secourir : ${ZONES[a.b].n}`);return}sfx.cry(k);openModal(AN[k].n,speciesHTML(k),{w:'560px'})},
  animal(id){const a=S.a.find(x=>x.id===+id);if(!a)return;sfx.cry(a.sp);const p=pets.get(a.id);if(p)p.joy=1.500;openModal(a.n,()=>animalHTML(+id),{kind:'animal',w:'580px'})},
  aname(id){const a=S.a.find(x=>x.id===+id),v=$('arn').value.trim().slice(0,14);if(a&&v){a.n=v;$('mtitle').textContent=v;sfx.heart();toast(`Il s'appelle maintenant ${v} !`,1);save();refresh()}},
  treat(q){const[id,k]=q.split(':'),a=S.a.find(x=>x.id===+id);if(a)treat(a,k)},
  dress(q){const[id,k]=q.split(':'),a=S.a.find(x=>x.id===+id);if(!a||(k&&!S.cos.includes(k)))return;a.cos=k;sfx.heart();save();refresh()},
  moveto(q){const[id,e]=q.split(':').map(Number),a=S.a.find(x=>x.id===id),b=byId(e);if(!a||!b||b.t!==AN[a.sp].b)return;if(inside(b).length>=slots(b)){toast('Cet enclos est complet.');sfx.no();return}const now=Date.now(),o=byId(a.e);if(o)produce(o,now);produce(b,now);if(!inside(b).length)b.fed=Math.max(b.fed,now+FED/2);a.e=b.id;pets.delete(a.id);sfx.done();toast(`${a.n} a déménagé !`,1);save();refresh()},
  kitchen(id){const b=id?byId(+id):first('jardin');if(!b){tab='bat';ACT.build();return}kitId=b.id;openModal('La Cuisine',kitchenHTML,{kind:'kitchen',w:'620px'})},
  workshop(){if(!lvlOf('atelier')){tab='bat';ACT.build();return}openModal("L'Atelier",workshopHTML,{kind:'workshop'})},
  wtab(k){wTab=k;refresh()},
  job(q){const[id,k]=q.split('|'),b=byId(+id);if(!b)return;if(b.job){toast('Une fabrication est déjà en cours.');sfx.no();return}startJob(b,k)},
  theme(k){if(!S.own.includes(k)||S.th===k)return;S.th=k;groundCv=paintGround();sfx.done();save();refresh()},
  skins(){const b=byId(sel);openModal("Skin de l'enclos",()=>`<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr))">${SKINS.map((k,i)=>`<button class="sp" data-act="skin" data-a="${i}" ${b.sk===i?'style="border-color:var(--coral)"':''}><img src="${thumb(b.t,b.l,i)}" alt="" style="width:130px;height:110px;object-fit:contain">${k.n}<br><small>${S.sk.includes(i)?`Bonheur +${k.j}`:"À fabriquer à l'Atelier"}</small></button>`).join('')}</div>`,{kind:'skins',w:'600px'})},
  skin(i){const b=byId(sel);if(!b)return;if(!S.sk.includes(+i)){ACT.workshop();if(lvlOf('atelier')){wTab='sk';refresh()}else closeModal();return}b.sk=+i;sfx.build();closeModal();const[x,y]=P(b.x+1.500,b.y+1.500);puff(x,y);save();refresh()},
  garage(){if(!lvlOf('garage')){tab='bat';closeModal();ACT.build();return}openModal("Garage d'expédition",garageHTML,{kind:'garage'})},
  team(k){const i=S.team.indexOf(k);if(i>=0){if(S.team.length<2){toast("Il faut au moins un spécialiste dans l'équipe.");return}S.team.splice(i,1)}else{if(S.team.length>=teamMax())S.team.shift();S.team.push(k)}save();refresh()},
  'hero-up'(k){const l=S.hero[k],c=heroCost(k);if(l>=5||l>=lvlOf('garage'))return;if(S.gold<c){toast(`Il faut ${fmt(c)} pièces d'or.`);sfx.no();return}S.gold-=c;S.hero[k]++;sfx.fanfare();toast(k==='masc'?'Ta mascotte est prête à ramasser !':`${HERO[k].n} passe au niveau ${S.hero[k]} !`,1);save();refresh()},
  gear(k){if(lvlOf('garage')<GEAR[k].l){toast(`Garage niv. ${GEAR[k].l} requis`);return}S.gear=k;save();refresh()},
  vip(){if(!lvlOf('accueil')){tab='bat';ACT.build();return}openModal('Accueil VIP',vipHTML,{kind:'vip',w:'520px'})},
  'vip-ok'(){const v=S.vip;if(!v||VIPS[v.k].c(v)<v.m){sfx.no();toast('Il manque encore quelque chose pour ce visiteur.');return}const g=gain('gold',v.g),h=gain('hearts',v.h);S.st.vip++;S.vip=null;S.vipAt=Date.now()+75e3;sfx.fanfare();const b=first('accueil'),[x,y]=bubblePos(b);fly('coin',x,y,'p-gold',9);toast(`Coffre VIP : +${fmt(g)} or, +${h} cœurs !`,1);closeModal();save();refresh()},
  'vip-skip'(){S.vip=null;S.vipAt=Date.now()+20e3;save();refresh()},
  pet(id){const a=S.a.find(x=>x.id===+id);if(!a)return;if(hug(a))toast(`${a.n} adore ! Amitié ${a.am} %, +1 cœur`,1);refresh();const i=$("aimg");i?.animate?.([{transform:'none'},{transform:'translateY(-16px) scale(1.080)'},{transform:'none'}],{duration:CALM?1:420})},
  wild(id){const a=S.a.find(x=>x.id===+id);ask(`Relâcher ${a.n} ?`,`${a.n} est en pleine forme et peut retrouver la vie sauvage. Sa place sera libérée. Tu gagnes 10 cœurs et ${S.nb<NAT_MAX?`+${Math.min(NAT_MAX-S.nb,AN[a.sp].r+1)} % d'or pour toujours dans tes enclos (${S.nb} % pour l'instant, ${NAT_MAX} % au plus)`:"la gratitude de la nature (bonus d'or déjà au maximum)"}. Il ne reviendra pas.`,'Bon voyage !',()=>{if(!S.a.includes(a))return;S.a=S.a.filter(x=>x!==a);pets.delete(a.id);S.nat++;S.nb=Math.min(NAT_MAX,S.nb+AN[a.sp].r+1);gain('hearts',10);sfx.fanfare();closeModal();toast(`${a.n} est libre. Bonus nature : +${S.nb} % d'or !`,1);save();refresh()})},
  quest(id){
    const q=QUESTS.find(q=>q.id===id),[v,m]=q.v(S);
    if(v>=m){if(S.q.includes(id))return;S.q.push(id);const w=[];if(q.g)w.push(`+${fmt(gain('gold',q.g))} or`);if(q.f)w.push(`+${fmt(gain('food',q.f))} nourriture`);if(q.h)w.push(`+${gain('hearts',q.h)} cœurs`);sfx.done();toast('Objectif réussi : '+w.join(', '),1);save();refresh();return}
    if(HOWTO[id])toast(HOWTO[id]+'.');
    if(!q.go){toast('Touche les visiteurs qui ont un cœur au-dessus de la tête.');return}
    const[k,a]=q.go.split(':');if(k==='build'){tab=a;ACT.build()}else if(k!=="sel"&&ACT[k])ACT[k]();else if(k==='album')openAlbum();else{const b=S.b.find(b=>b.t===a);if(b){const s=B[a].s,[x,y]=P(b.x+s/2,b.y+s/2);cam.x=x;cam.y=y+40;clampCam();select(b)}else{tab=isEnc(a)?'enc':'bat';ACT.build()}}
  },
  mute(){muted=!muted;store.set('mute',muted?'1':'0');if(!muted)sfx.done();refresh()},
  family:openFamily,savegame:openSave,help:openHelp,
  switch(i){save();closeModal();play(+i)},
  fam(id){const f=FAMILY.find(f=>f.id===id),t=familyTotals();if(S.fam.includes(id))return;if(t[f.k]<f.m){toast('Encore un petit effort en famille !');return}S.fam.push(id);const g=gain('gold',f.g);gain('hearts',f.h);sfx.fanfare();toast(`Bravo la famille ! +${fmt(g)} or, +${f.h} cœurs`,1);save();openFamily()},
  close:closeModal,yes(){const f=onYes;onYes=null;f&&f()},
  rename(){const v=$('ren').value.trim().slice(0,20);if(v){S.name=v;save();closeModal();toast('Nouveau nom enregistré !',1)}},
  async copy(){const t=exportCode();try{await navigator.clipboard.writeText(t);S.ex=Date.now();toast('Sauvegarde copiée !',1)}catch(e){const c=$('code');c.value=t;c.focus();c.select();toast('Texte sélectionné : copie avec Ctrl+C ou un appui long.')}},
  async 'send-save'(){save();const f=saveFile();if(await shareFile(f,'Ma partie Zooland')){S.ex=Date.now();save();openSave()}},
  download(){save();S.ex=Date.now();const u=URL.createObjectURL(new Blob([exportCode()],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download=saveName()+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),5e3);toast('Si rien ne se télécharge, utilise « Copier le texte ».')},
  import(){const s=importCode($('code').value);if(!s){toast("Cette sauvegarde n'est pas valide.");sfx.no();return}const i=slot;ask('Remplacer la partie ?',`La partie « ${S.name} » sera remplacée par « ${s.name} ». L'ancienne sera perdue.`,'Remplacer',()=>{closeModal();store.set('slot'+i,JSON.stringify(s));play(i);toast('Partie restaurée !',1)})},
  quit(){sync();save();closeModal();showTitle()},
  play(i){play(+i)},
  create(i){newSlot=+i;avatar='renard';openModal('Nouveau Zooland',createHTML,{kind:'create',w:'520px'});$('sname').addEventListener('keydown',e=>{if(e.key==='Enter')ACT['create-ok']()})},
  avatar(k){const v=$('sname').value;avatar=k;sfx.cry(k);for(const b of document.querySelectorAll('.avs button'))b.classList.toggle('on',b.dataset.a===k);$('sname').value=v},
  'create-ok'(){const n0=newAge,n=$('sname').value.trim().slice(0,20)||'Mon sanctuaire';store.set('slot'+newSlot,JSON.stringify(Object.assign(newState(n,avatar),{age:n0})));if(!n0)setOpt('voix',1);closeModal();play(newSlot);openModal('Bienvenue !',`<div class="center"><img src="${animalURL(avatar)}" alt="" width="120" height="120"><p>Des animaux ont besoin de toi ! Suis la main : elle te montre comment ouvrir ton sanctuaire et sauver ton premier animal.</p><button class="btn coral" data-act="close">C'est parti !</button></div>`,{w:'480px'})},
  bio(z){if(S.bio.includes(z)||!bioDone(z))return;S.bio.push(z);S.inv.trophee=(S.inv.trophee||0)+1;const g=gain('gold',bioGold(z));gain('hearts',15);sfx.fanfare();toast(`Biome ${BIO[z]} complété : +${fmt(g)} or, +15 cœurs et un trophée à poser !`,1);save();openAlbum()},
  erase(i){const s=readSlot(+i);ask('Effacer cette partie ?',`« ${s?s.name:'Ce sanctuaire'} » sera supprimé pour toujours, avec tous ses animaux.${SERVEUR&&s?.cle?' Sa copie en ligne reste : pour la retrouver plus tard, note d’abord sa clé (Menu, Sauvegarde).':''}`,'Effacer',()=>{store.del('slot'+i);store.del('bak'+i);closeModal();showTitle()})}
};
let newSlot=0,avatar='renard',newAge=2;
const ageHTML=(v,act)=>`<div class="choices">${AGES.map((a,i)=>`<button class="btn ${v===i?'coral':'plain'}" data-act="${act}" data-a="${i}">${a.n}</button>`).join('')}</div>`;
const createHTML=`<div class="center"><label for="sname">Nom de ton parc</label><input type="text" id="sname" maxlength="20" placeholder="Le refuge de Léa"><p>Choisis ta mascotte</p><div class="avs">${['renard','panda','pingouin','lapin','tortue','lion'].map((k,i)=>`<button data-act="avatar" data-a="${k}" class="${i?'':'on'}" aria-label="${AN[k].n}"><img src="${animalURL(k)}" alt=""></button>`).join('')}</div><p>Qui joue ? Les mini-jeux s'adaptent.</p><div id="ages">${ageHTML(2,'n-age')}</div>${SERVEUR?'<button class="btn plain" data-act="have-key">J\'ai déjà un parc</button> ':''}<button class="btn coral" data-act="create-ok">Créer mon Zooland</button></div>`;
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b){if(!['answer','avatar','lane','mute','n-age','mc','qa','sm'].includes(b.dataset.act))sfx.click();ACT[b.dataset.act]?.(b.dataset.a)}else if(e.target===$('modal')&&['info','album','missions','family','save','animal','kitchen','workshop','garage','vip','skins','menu','gift','fete','opts','snap','infos','toys','etoiles','defis','legendes','amis','tutoinst','jeux','trophees','papillons'].includes(modalKind))closeModal()});
