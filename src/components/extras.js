/* =====================================================================
   MENU, CADEAU DU JOUR, FÊTES, PHOTO, VISITES EN FAMILLE, RÉGLAGES
   ===================================================================== */
const SITE='https://zooland-vae5.onrender.com/';
const bigIc=n=>ic(n).replace('class="ic"','class="ic" style="width:40px;height:40px"');

/* ---------- Jouer à l'horizontale ---------- */
const TOUCH=matchMedia('(pointer:coarse)').matches;
function checkWide(){const p=innerHeight>innerWidth&&innerWidth<900;$('tourne').hidden=!p;$('t-go').hidden=!document.fullscreenEnabled}
async function wide(){ // Android : plein écran bloqué à l'horizontale ; iPhone : on tourne le téléphone à la main
  if(!TOUCH||!document.fullscreenEnabled||matchMedia('(display-mode:standalone)').matches)return;
  try{if(!document.fullscreenElement)await document.documentElement.requestFullscreen({navigationUI:'hide'});await screen.orientation?.lock?.('landscape')}catch(e){}
}
/* ---------- Installation sur l'écran d'accueil et jeu sans connexion ---------- */
let installEv=null;
const standalone=()=>matchMedia('(display-mode:standalone)').matches||navigator.standalone===true;
const isIOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEv=e;$('install').classList.remove('hide')});
addEventListener('appinstalled',()=>{installEv=null;$('install').classList.add('hide')});
function installBoot(){
  if(!standalone())$('install').classList.remove('hide');
  if('serviceWorker'in navigator&&/^https?:$/.test(location.protocol)&&document.querySelector('link[rel=manifest]'))navigator.serviceWorker.register('sw.js').catch(()=>{});
}
const menuTiles=()=>[['gift','gift','Cadeau du jour',giftReady()],['etoiles','star','Mes étoiles',starNow()>S.et],['defis','ok','Défis de la semaine',weekReady()],['legendes','book','Légendes',legReady()],['jeux','jouet','Salle de jeux'],['trophees','star','Trophées',troPret()],['papillons','papillon','Papillons'],['amis','fam','Mes amis'],['fete','heart','Fête',(()=>{const f=feteNow();return!!f&&f.shop.some(([k,n])=>(S.sea[f.k]||0)>=n&&!ownFete(k))})()],['photo','photo','Photo'],['family','paw','Famille'],['savegame','save','Sauvegarde'],['opts','gear','Réglages'],['help','help','Aide'],['install','down','Installer le jeu']].filter(t=>t[0]!=='install'||!standalone());

/* ---------- Cadeau du jour ---------- */
const today=()=>{const d=new Date();return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const giftReady=()=>!!S&&S.gd.d!==today()&&!S.tu;
const giftList=g=>[g.gold&&[ic('coin'),fmt(goldCap()*g.gold)],g.food&&[ic('food'),fmt(foodCap()*g.food)],g.hearts&&[ic('heart'),g.hearts],g.tr&&[ic('poisson'),`${g.tr} de chaque friandise`]].filter(Boolean);
function giftHTML(){
  const ok=giftReady(),k=S.gd.n%7;
  return`<div class="center"><div class="cal">${GIFTS.map((g,i)=>{const got=i<k||(!ok&&k===0&&S.gd.n>0),now=ok&&i===k;return`<div class="day ${got?'got':now?'now':''}"><b>Jour ${i+1}</b>${got?bigIc('ok'):giftList(g).map(([a,b])=>`<span>${a}${b}</span>`).join('')}</div>`}).join('')}</div><p>${ok?'Ton cadeau est prêt !':'Reviens demain pour le prochain cadeau.'} Si tu manques un jour, tu reprends où tu en étais.</p>${ok?`<button class="btn coral" data-act="gift-ok">${ic('gift')}Ouvrir mon cadeau</button>`:''}</div>`;
}
/* ---------- Fêtes de l'année ---------- */
const ownFete=q=>{const[a,k]=q.split(':');return a==='cos'?S.cos.includes(k):(S.inv[k]||0)>0||S.b.some(b=>b.t===k)};
function feteHTML(){
  const f=feteNow(),nx=feteNext(),day=t=>new Date(t).toLocaleDateString('fr-FR',{day:'numeric',month:'long'});
  if(!f)return`<div class="center"><p>Pas de fête en ce moment.</p><p>La prochaine : <b>${nx.n}</b>, à partir du ${day(nx.at)}.</p></div>`;
  const n=S.sea[f.k]||0;
  return`<div class="center"><p>${f.d}</p><p><img src="${iconURL(f.it)}" alt="" width="40" height="40" style="vertical-align:middle"> <b>${n}</b> ${n>1?f.its:f.it==='oeuf'?'œuf':f.it} · jusqu'au ${day(f.end-1)}</p><div class="grid trio">${f.shop.map(([q,c])=>{const[a,k]=q.split(':'),own=a==='cos'&&S.cos.includes(k);return`<div class="sp" style="cursor:default"><img src="${a==='cos'?cosURL(k):thumb(k)}" alt="" style="object-fit:contain">${a==='cos'?COS[k].n:B[k].n}<br><small>${a==='cos'?'Accessoire':`Attrait +${B[k].joy} %`}</small>${own?'<br><span class="stat">Possédé</span>':`<button class="btn ${n>=c?'coral':'off'}" style="width:100%;margin-top:6px" data-act="fete-buy" data-a="${q}"><img src="${iconURL(f.it)}" alt="" style="width:26px;height:26px;margin:0">${c}</button>`}</div>`}).join('')}</div></div>`;
}
/* ---------- Mode photo ---------- */
let photo=null;
const bulle=(t,w)=>(c,x,y)=>{c.fillStyle='#fff';rrect(c,x-w/2,y-22,w,40,18);c.fill();poly(c,[[x-16,y+14],[x+4,y+14],[x-18,y+30]],'#fff');c.font='900 20px '+FONT;c.textAlign='center';c.fillStyle='#4a2c1a';c.fillText(t,x,y+5)};
const STK={papillon:(c,x,y)=>drawPap(c,'morpho',x,y,1.200),arcenciel:(c,x,y)=>{['#ff5f6e','#ffa23c','#ffe05a','#7fd05f','#5fb5f0','#a779e8'].forEach((f,i)=>{c.beginPath();c.arc(x,y+14,30-i*3.600,Math.PI,0);c.strokeStyle=f;c.lineWidth=4;c.stroke()});for(const s of[-1,1]){ell(c,x+s*22,y+15,10,7,'#fff');ell(c,x+s*28,y+13,7,6,'#fff')}},coeur:(c,x,y)=>ICON.heart(c,x,y,20),etoile:(c,x,y)=>starShape(c,x,y,24),patte:(c,x,y)=>{ell(c,x,y,25,25,'#fff');paw(c,x,y,17,'#ff7350')},cadeau:(c,x,y)=>ICON.cadeau(c,x,y,20),fleur:(c,x,y)=>{for(let i=0;i<6;i++)ell(c,x+Math.cos(i*1.047)*14,y+Math.sin(i*1.047)*14,10,10,'#ff6f9c');ell(c,x,y,9,9,'#ffe05a')},
  bulle:bulle('Coucou !',104),bravo:bulle('Trop mignon !',148)};
const stkURL=k=>urlCache['s'+k]||(urlCache['s'+k]=(()=>{const cv=mk(120,120),c=cv.getContext('2d');c.translate(60,60);if(k==='bulle')c.scale(.95,.95);else if(k==='bravo')c.scale(.75,.75);else c.scale(1.7,1.7);STK[k](c,0,0);return cv.toDataURL()})());
function placeSticker(x,y){if(!photo.k)return;photo.l.push([photo.k,x,y]);if(photo.l.length>30)photo.l.shift();sfx.click()}
function drawStickers(c){for(const[k,x,y]of photo.l)STK[k](c,x,y)}
function photoBar(){put($('photo'),`<div class="row"><div class="stks">${Object.keys(STK).map(k=>`<button class="stk ${photo.k===k?'on':''}" data-act="stk" data-a="${k}" aria-label="Autocollant ${k}"><img src="${stkURL(k)}" alt=""></button>`).join('')}</div><button class="btn plain" data-act="stk-undo">Retirer</button><button class="btn coral" data-act="snap">${ic('photo')}Photo</button><button class="btn plain round" data-act="photo-end" aria-label="Fermer">${ic('x')}</button></div>`)}
/* Cadres : dessinés après la photo, on peut en changer sans la reprendre */
const CADRES={simple:{n:'Simple',f:'#fffaf0'},
  coeurs:{n:'Cœurs',f:'#ffd3e0',d:(c,x,y,i)=>ICON.heart(c,x,y,i%2?13:17)},
  etoiles:{n:'Étoiles',f:'#2d3a78',t:'#fff',u:'#ffe27a',d:(c,x,y,i)=>starShape(c,x,y,i%2?10:16)},
  fleurs:{n:'Fleurs',f:'#d9efbf',d:(c,x,y,i)=>{for(let k=0;k<5;k++)ell(c,x+Math.cos(k*1.257)*9,y+Math.sin(k*1.257)*9,7,7,['#ff6f91','#ffffff','#a779e8'][i%3]);ell(c,x,y,6,6,'#ffd24a')}},
  pattes:{n:'Pattes',f:'#ffe0b0',d:(c,x,y,i)=>paw(c,x,y,i%2?10:14,i%2?'#ff7350':'#a5673a')},
  arc:{n:'Arc-en-ciel',f:'#fff',arc:1}};
let shot=null,brute=null,cadre='simple';
function encadre(){
  const{img,w,h}=brute,f=CADRES[cadre],m=cadre==='simple'?28:46,ft=84,cv=mk(w+m*2,h+m+ft),c=cv.getContext('2d');
  c.fillStyle=f.f;if(f.arc){const g=c.createLinearGradient(0,0,cv.width,cv.height);['#ff7f8f','#ffb35a','#ffe46a','#8fdc7a','#6fc8f0','#b58af0'].forEach((k,i)=>g.addColorStop(i/5,k));c.fillStyle=g}
  c.fillRect(0,0,cv.width,cv.height);if(f.d){const X=Math.round(cv.width/62),Y=Math.round((h+m)/62);let i=0;for(let k=0;k<X;k++)f.d(c,(k+.5)*cv.width/X,m/2,i++);for(let k=1;k<Y;k++)for(const x of[m/2,cv.width-m/2])f.d(c,x,k*(h+m)/Y+m/2,i++)}
  c.drawImage(img,m,m);c.fillStyle=f.t||'#4a2c1a';c.font='900 38px '+FONT;c.textAlign='left';c.fillText(S.name,m+4,h+m+55);c.font='700 26px '+FONT;c.textAlign='right';c.fillStyle=f.u||(f.arc?'#4a2c1a':'#a5673a');c.fillText('Zooland · '+new Date().toLocaleDateString('fr-FR'),w+m-4,h+m+53);
  shot=cv;return cv.toDataURL('image/jpeg',.85);
}
function snap(){
  const w=1280,h=Math.round(clamp(w*vh/vw,560,960)),cv=mk(w,h),c=cv.getContext('2d'),k=Math.max(w/world.width,h/world.height),sw=w/k,sh=h/k;
  c.drawImage(world,(world.width-sw)/2,(world.height-sh)/2,sw,sh,0,0,w,h);
  brute={img:cv,w,h};S.st.photos++;sfx.photo();vib(20);save();
  openModal('Belle photo !',`<div class="center"><img src="${encadre()}" alt="Photo de ton parc" class="shot" id="shot"><p><b>Choisis un cadre</b></p><div class="choices">${Object.keys(CADRES).map(k=>`<button class="btn ${k===cadre?'coral':'plain'}" data-act="cadre" data-a="${k}">${CADRES[k].n}</button>`).join('')}</div><div class="choices">${navigator.canShare?`<button class="btn coral" data-act="snap-share">${ic('share')}Partager</button>`:''}<button class="btn" data-act="snap-save">${ic('down')}Enregistrer</button><button class="btn plain" data-act="close">Continuer</button></div></div>`,{kind:'snap',w:'620px'});
}
const shotFile=()=>new Promise(r=>shot.toBlob(b=>r(new File([b],saveName()+'.jpg',{type:'image/jpeg'})),'image/jpeg',.9));
const saveName=()=>'zooland-'+(S.name.normalize('NFD').replace(/[^a-z0-9]+/gi,'-').toLowerCase()||'partie');
const saveFile=()=>new File([exportCode()],saveName()+'.txt',{type:'text/plain'});
async function shareFile(f,title){try{if(!navigator.canShare?.({files:[f]}))throw 0;await navigator.share({files:[f],title});return true}catch(e){if(e?.name!=='AbortError')toast("Le partage n'est pas possible ici.");return false}}
function saveBlob(f){const u=URL.createObjectURL(f),a=document.createElement('a');a.href=u;a.download=f.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),5e3)}

/* ---------- Visites : le parc voyage dans le lien lui-même, sans serveur ---------- */
let visit=null,pendGift=null;
const b64=u=>{let s='';for(const x of u)s+=String.fromCharCode(x);return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
const unb64=t=>Uint8Array.from(atob(t.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
async function readAll(stream,max){const r=stream.getReader(),l=[];let n=0;for(;;){const{done,value}=await r.read();if(done)break;n+=value.length;if(n>max){r.cancel();throw 0}l.push(value)}const o=new Uint8Array(n);let i=0;for(const x of l){o.set(x,i);i+=x.length}return o}
async function pack(o){const u=new TextEncoder().encode(JSON.stringify(o));if(!window.CompressionStream)return'j'+b64(u);return'z'+b64(await readAll(new Blob([u]).stream().pipeThrough(new CompressionStream('deflate-raw')),1e6))}
async function unpack(t){if(t.length>6e4)throw 0;let u=unb64(t.slice(1));if(t[0]==='z')u=await readAll(new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw')),4e5);return JSON.parse(new TextDecoder().decode(u))}
const parkData=s=>({c:s.code,s:s.et,n:s.name,v:s.av,t:s.th,b:s.b.filter(b=>b.l).map(b=>[b.id,b.t,b.x,b.y,b.l,b.sk,b.f,b.j||0]),a:s.a.filter(a=>a.e).map(a=>[a.id,a.sp,a.ra,a.n,a.e,a.cos,a.ne?1:0])});
/* Tout ce qui vient d'un lien repasse par la vérification des sauvegardes */
function parkState(d){
  if(!d||!Array.isArray(d.b)||!Array.isArray(d.a))return null;const row=x=>Array.isArray(x)?x:[];
  return normalize({v:d.c?3:2,et:d.s,name:d.n,av:d.v,th:d.t,own:[d.t],b:d.b.slice(0,300).map(row).map(b=>({id:b[0],t:b[1],x:b[2],y:b[3],l:b[4],sk:b[5],f:b[6],j:b[7]})),a:d.a.slice(0,200).map(row).map(a=>({id:a[0],sp:a[1],ra:a[2],n:a[3],e:a[4],cos:a[5],ne:a[6]?Date.now():0,h:1})),q:[],st:{}});
}
/* v.c = code du parc : il permet de garder l'ami dans sa liste et de le mettre à jour */
function visitBar(known){put($('visit'),`<b>Parc de ${esc(S.name)}</b><span>Niveau ${hqL(S)} · ${S.a.length} ${S.a.length>1?'animaux':'animal'}</span>${visit.c&&!known?`<button class="btn coral" data-act="ami-add">${ic('fam')}Ajouter à mes amis</button>`:''}${visit.c&&SERVEUR&&(readSlot(visit.back>=0?visit.back:0)?.cle)?`<button class="btn coral" data-act="ami-coeur">${ic('heart')}Laisser un cœur</button>`:''}<button class="btn sea" data-act="gift-send">${ic('gift')}Offrir un cadeau</button><button class="btn plain" data-act="visit-end">Rentrer</button>`)}
function startVisit(s,back=-1,from={}){
  if(!s){toast("Ce lien de visite n'est pas lisible.");return}
  save();closeModal();slot=-1;resetView();S=s;for(const b of S.b){b.fed=Date.now()+1e10;b.cl=Date.now()+1e10}visit={back,name:s.name,d:from.d,c:from.c};groundCv=paintGround();rebuildOcc();homeCam();
  $('title').classList.add('hide');$('ui').classList.add('hide');$('visit').classList.remove('hide');
  const mine=back>=0?back:+(store.get('last')??-1);visitBar(mine>=0&&!!readSlot(mine)?.ami.some(f=>f.c===visit.c&&f.d===visit.d));
  toast('Touche les animaux pour leur dire bonjour !',1);
}
async function shareLink(url,text){
  try{if(navigator.share){await navigator.share({title:'Zooland',text,url});return true}}catch(e){if(e?.name==='AbortError')return false}
  openModal('Ton lien',`<div class="center"><p>${esc(text)}</p><textarea id="lnk" readonly aria-label="Lien à envoyer">${esc(url)}</textarea><button class="btn coral" data-act="copy-link">Copier le lien</button></div>`,{w:'520px'});return true;
}
async function readLink(){
  const r=/^#r=([A-HJ-NP-Z2-9]{16})$/.exec(location.hash);
  if(r&&SERVEUR){history.replaceState(null,'',location.pathname+location.search);const i=[0,1,2,3].find(k=>readSlot(k)?.cle===r[1])??[0,1,2,3].find(k=>!store.get('slot'+k));
    if(i==null)toast('Les 4 emplacements sont pris. Libère une place, puis rouvre le lien.');else ask('Retrouver ton parc ici ?','Ta partie en ligne va arriver sur cet appareil.','Oui',()=>reprendre(r[1],i));return}
  const m=/^#([vg])=([zj][\w-]+)$/.exec(location.hash);if(!m)return;history.replaceState(null,'',location.pathname+location.search);
  try{const d=await unpack(m[2]);if(m[1]==='v'){startVisit(parkState(d),slot>=0?slot:-1,typeof d.c==='string'&&/^[A-Z2-9]{8}$/.test(d.c)?{d:m[2],c:d.c}:{});return}
    if(typeof d.i!=='string'||!/^[\w-]{6,40}$/.test(d.i))throw 0;pendGift={i:d.i,f:String(d.f||'Un ami').slice(0,20)};giftFor();
  }catch(e){toast("Ce lien n'est pas lisible. Demande qu'on te le renvoie.")}
}
function giftFor(){
  const ps=[0,1,2,3].map(i=>[i,i===slot?S:readSlot(i)]).filter(x=>x[1]);
  openModal('Un cadeau pour toi !',`<div class="center"><img src="${iconURL('cadeau')}" alt="" width="96" height="96"><p><b>${esc(pendGift.f)}</b> t'envoie un cadeau.</p>${ps.length?`<p>Pour quel parc ?</p><div class="choices">${ps.map(([i,s])=>`<button class="btn coral" data-act="gift-take" data-a="${i}">${esc(s.name)}</button>`).join('')}</div>`:'<p>Crée d’abord ton Zooland, puis ouvre à nouveau le lien.</p>'}</div>`,{w:'480px'});
}

/* ---------- Réglages ---------- */
const optsHTML=()=>`<div class="opts">${[['mute','Sons du jeu',!muted],['o-mus','Musique',opt.mus],['o-amb',"Bruits de la nature",opt.amb],['o-voix','Voix qui lit les consignes',opt.voix],['o-vib','Vibrations',opt.vib],['o-gau','Mode gaucher',opt.gau]].map(([a,n,on])=>`<button class="btn ${on?'':'plain'}" id="op-${a}" data-act="${a}">${ic(on?'ok':'x')}${n} : ${on?'oui':'non'}</button>`).join('')}</div><div class="box"><h3>Taille du texte</h3><div class="choices">${['Normale','Grande','Très grande'].map((n,i)=>`<button class="btn ${opt.txt===i?'coral':'plain'}" data-act="o-txt" data-a="${i}">${n}</button>`).join('')}</div></div><div class="box"><h3>Difficulté des mini-jeux</h3>${ageHTML(S.age,'o-age')}</div><p class="center small" style="margin-top:12px">La musique change selon l'enclos que tu regardes. Les vibrations ne marchent pas sur iPhone.</p>`;

Object.assign(ACT,{
  menu(){openModal('Menu',()=>`<div class="tiles">${menuTiles().map(([a,i,n,d])=>`<button class="tile" data-act="${a}">${bigIc(i)}${n}${d?'<span class="dot">!</span>':''}</button>`).join('')}</div>`,{kind:'menu',w:'760px'})},
  gift(){openModal('Cadeau du jour',giftHTML,{kind:'gift',w:'760px'})},
  'gift-ok'(){if(!giftReady())return;const g=GIFTS[S.gd.n%7];S.gd={n:S.gd.n+1,d:today()};if(g.gold)gain('gold',goldCap()*g.gold);if(g.food)gain('food',foodCap()*g.food);if(g.hearts)gain('hearts',g.hearts);if(g.tr)for(const k in S.tr)S.tr[k]+=g.tr;sfx.fanfare();toast('Merci pour ta visite ! Cadeau reçu.',1);save();refresh()},
  fete(){openModal(feteNow()?.n||'Les fêtes de Zooland',feteHTML,{kind:'fete',w:'600px'})},
  'fete-buy'(q){const f=feteNow(),it=f?.shop.find(x=>x[0]===q);if(!it)return;const[a,k]=q.split(':'),n=S.sea[f.k]||0;if(n<it[1]){toast(`Il te manque ${it[1]-n} ${it[1]-n>1?f.its:'objet'}. Cherche sur la carte !`);sfx.no();return}if(a==='cos'&&S.cos.includes(k))return;S.sea[f.k]-=it[1];if(a==='cos'){S.cos.push(k);toast(`${COS[k].n} : touche un animal pour l'habiller !`,1)}else{S.inv[k]=(S.inv[k]||0)+1;toast(`${B[k].n} : à poser depuis Construire, Décorations.`,1)}sfx.fanfare();save();refresh()},
  photo(){if(slot<0)return;closeModal();sel=null;pl=null;buildOpen=false;photo={k:'',l:[]};refresh();$('ui').classList.add('hide');$('photo').classList.remove('hide');photoBar();toast('Cadre ton parc, choisis un autocollant et touche l’image pour le coller.')},
  'photo-end'(){photo=null;$('photo').classList.add('hide');$('ui').classList.remove('hide');refresh()},
  cadre(k){if(!brute||!Object.hasOwn(CADRES,k))return;cadre=k;$('shot').src=encadre();for(const b of document.querySelectorAll('[data-act=cadre]')){b.classList.toggle('coral',b.dataset.a===k);b.classList.toggle('plain',b.dataset.a!==k)}},
  stk(k){photo.k=photo.k===k?'':k;photoBar()},'stk-undo'(){photo?.l.pop()},snap(){if(photo){$('toasts').textContent='';snap()}},
  async 'snap-share'(){await shareFile(await shotFile(),'Mon Zooland')},async 'snap-save'(){saveBlob(await shotFile());toast('Photo enregistrée dans tes téléchargements.',1)},
  opts(){openModal('Réglages',optsHTML,{kind:'opts',w:'520px'})},'o-mus'(){setOpt('mus',opt.mus?0:1);refresh()},'o-vib'(){setOpt('vib',opt.vib?0:1);vib(30);refresh()},

  wide(){wide()},
  async invite(){save();const u=SITE+'#v='+await pack(parkData(S));await shareLink(u,`Viens visiter mon parc ${S.name} dans Zooland !`)},
  async 'copy-link'(){try{await navigator.clipboard.writeText($('lnk').value);toast('Lien copié !',1)}catch(e){$('lnk').focus();$('lnk').select();toast('Lien sélectionné : fais un appui long pour le copier.')}},
  'visit-slot'(i){const back=slot;startVisit(readSlot(+i),back)},
  'visit-end'(){const b=visit?.back??-1;visit=null;$('visit').classList.add('hide');if(b>=0)play(b);else showTitle()},
  async 'gift-send'(){const i=visit?.back>=0?visit.back:+(store.get('last')??-1),me=i>=0?readSlot(i):null;if(!me){toast('Crée ton propre Zooland pour offrir des cadeaux.');return}
    if(me.vd===today()){toast("Tu as déjà offert un cadeau aujourd'hui. Reviens demain !");return}
    const id=b64(crypto.getRandomValues(new Uint8Array(12))),u=SITE+'#g='+await pack({i:id,f:me.name});if(!await shareLink(u,`${me.name} t'offre un cadeau dans Zooland !`))return;
    me.vd=today();me.st.visits++;me.hearts+=5;store.set('slot'+i,JSON.stringify(me));toast('Cadeau prêt à envoyer : +5 cœurs pour ta gentillesse !',1)},
  'gift-take'(i){const g=pendGift;if(!g)return;if(slot!==+i){if(visit){visit=null}else save();closeModal();play(+i)}
    if(S.gf.includes(g.i)){toast('Tu as déjà ouvert ce cadeau.');closeModal();return}if(S.gf.filter(x=>x.startsWith(today())).length>=3){toast('Trois cadeaux par jour, c’est déjà beaucoup ! Garde ce lien pour demain.');closeModal();return}
    S.gf.push(g.i,today()+g.i.slice(0,8));S.gf=S.gf.slice(-60);pendGift=null;const n=gain('gold',goldCap()*.12);gain('hearts',6);for(const k in S.tr)S.tr[k]++;S.st.gifts++;closeModal();sfx.fanfare();toast(`Cadeau de ${g.f} : +${fmt(n)} or, +6 cœurs et des friandises !`,1);save();refresh()},
  nest(){const b=S.b.find(b=>isEnc(b.t)&&couple(b))||S.b.find(b=>isEnc(b.t)&&inside(b).length);if(b){select(b);toast(couple(b)?`Bébé possible${nestWhy(b)==='ok'?' : garde-les heureux !':', mais '+nestWhy(b)}`:'Réunis deux adultes de la même espèce, avec une place libre et 70 de bonheur.')}else ACT.missions()},
  'tuto-skip'(){if(aide)aide=null;else{S.tu=0;S.gu=0;toast('Le bouton « Que faire ? » est là si tu as besoin.')}save();tuto();refresh()}
});
const mute0=ACT.mute;ACT.mute=()=>{mute0();if(muted)AC?.suspend?.().catch(()=>{});else AC?.resume?.().catch(()=>{})};
