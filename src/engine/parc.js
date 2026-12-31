/* =====================================================================
   VIE DU PARC : soigneur, étoiles, défis de la semaine, légendes,
   annulation, « Tout récolter », personnages, voix et ambiances
   ===================================================================== */
let soinAt=0, talkAt=0, tipAt=0, talkEnd=0;
const SAY=window.speechSynthesis;
/* Lit une consigne à voix haute, si le réglage est activé */
function say(t){
  if(!opt.voix||muted||!SAY||document.hidden)return;
  try{SAY.cancel();const u=new SpeechSynthesisUtterance(String(t).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim());u.lang='fr-FR';u.rate=.95;u.pitch=1.1;const v=SAY.getVoices().find(v=>/^fr/i.test(v.lang));if(v)u.voice=v;SAY.speak(u)}catch(e){}
}
/* ---------- Tout récolter ---------- */
const ripe=()=>S.b.filter(b=>!b.up&&['coin','food'].includes(bubbleOf(b)));
function collectAll(){
  let g=0,f=0;for(const b of ripe()){const n=collect(b,true);if(n){if(b.t==='jardin')f+=n;else g+=n}}
  if(!g&&!f){toast('Tes réserves sont pleines ! Un Entrepôt aiderait.');sfx.no();return}
  sfx.coin();if(f)sfx.food();vib(15);toast(`Récolté : ${[g&&`${fmt(g)} or`,f&&`${fmt(f)} nourriture`].filter(Boolean).join(', ')}`,1);save();refresh();
}
/* ---------- Annuler la dernière construction ---------- */
let undoL=[];
const undoOk=()=>{const now=Date.now();undoL=undoL.filter(u=>now-u.at<25e3&&S.b.some(b=>b.id===u.id));const u=undoL.at(-1),b=u&&byId(u.id);
  return b&&b.l<2&&!b.job&&!(isEnc(b.t)&&inside(b).length)&&!(b.t==='clinique'&&(patients().length||S.m.length))&&!(b.t==='garage'&&S.m.length)?u:null};
function undo(){
  const u=undoOk();if(!u)return;undoL.pop();const b=byId(u.id);S.b=S.b.filter(o=>o!==b);rebuildOcc();
  for(const p of u.paths)if(!occ[p.x][p.y])S.b.push(p);rebuildOcc();S.gold+=u.cost;if(B[u.t].craft)S.inv[u.t]=(S.inv[u.t]||0)+1;
  if(sel===u.id)sel=null;sfx.coin();if(u.t!=='chemin')toast(`${B[u.t].n} : annulé, tout est remboursé.`);save();refresh();
}
/* ---------- Étoiles du parc ---------- */
const starNow=()=>STARS.filter(s=>{const[v,m]=s.v(S);return v>=m}).length;
/* ---------- Défis de la semaine : du lundi au dimanche ---------- */
function weekKey(t=Date.now()){const d=new Date(t);d.setDate(d.getDate()-(d.getDay()+6)%7);return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`}
function weekList(){
  const w=weekKey();if(S.wk.w!==w)S.wk={w,b:{...S.st},d:[]};
  const r=seeded([...w].reduce((n,c)=>n*31+c.charCodeAt(0)|0,7)),L=[...WEEK],o=[];r();r();while(o.length<3)o.push(L.splice(Math.floor(r()*L.length),1)[0]);
  return o.map(([k,n,m],i)=>({i,k,n,m,v:Math.min(m,Math.floor(S.st[k]-(S.wk.b[k]||0))),done:S.wk.d.includes(i)}));
}
const weekReady=()=>{const l=weekList();return l.some(d=>!d.done&&d.v>=d.m)||l.every(d=>d.done)&&!S.wk.d.includes(3)};
/* ---------- Légendes ---------- */
const legOpen=k=>HQ()>=LEG[k].hq&&(S.leg[k]||0)<4;
const legReady=()=>Object.keys(LEG).some(k=>{if(!legOpen(k))return false;const i=S.leg[k]||0;if(i>2)return S.b.some(b=>b.t==='legende'&&b.l&&inside(b).length<slots(b));const[v,m]=LEG[k].ch[i][2](S);return v>=m});
/* ---------- Personnages qui parlent ---------- */
function talk(who,text){
  const c=CAST[who];put($('talk'),`<img src="${heroURL(who)}" alt=""><span><b>${c.n}</b>${esc(text)}</span>`);$('talk').classList.remove('hide');talkEnd=Date.now()+4500+text.length*55;sfx.click();say(text);
}
function parkTick(now){
  // le soigneur nourrit puis nettoie
  if(S.hero.soin&&now>soinAt){soinAt=now+SOIN_T[S.hero.soin-1]*1e3;const E=S.b.filter(b=>isEnc(b.t)&&b.l&&inside(b).length),h=E.find(b=>b.fed<now&&S.food>=mealCost(b)),d=h||E.find(b=>propre(b)<.45);
    if(d){h?feed(d,true):clean(d,true);const v=vis.find(v=>v.soin);if(v)v.joy=1.200}}
  if(talkEnd&&(now>talkEnd||modalKind||photo)){talkEnd=0;$('talk').classList.add('hide')}
  if(S.tu||S.gu>0&&S.gu<9||modalKind||pl||photo||talkEnd||sel||buildOpen||document.hidden)return;
  if(!talkAt)talkAt=now+12e3;if(!tipAt)tipAt=now+2e5;if(now<talkAt)return;
  const t=TALK.find(t=>!S.sv.includes(t[0])&&t[2](S));
  if(t){S.sv.push(t[0]);talkAt=now+45e3;talk(t[1],t[3]);save()}else{talkAt=now+5e3;if(now>tipAt){tipAt=now+rnd(200,320)*1e3;talk(...pick(TIPS))}}
}
/* Pendant l'absence, le soigneur a servi des repas tant qu'il restait de la nourriture */
function soinAway(now){
  if(!S.hero.soin)return;
  for(let k=0;k<S.hero.soin*4;k++)for(const b of S.b){const n=mealCost(b);if(isEnc(b.t)&&b.l&&n&&b.fed>=S.last-FED&&b.fed<now&&S.food>=n){S.food-=n;b.fed+=FED}}
}
/* ---------- Ambiance sonore de l'enclos que l'on regarde ---------- */
const birds=(f,n,v=.02)=>{for(let i=0;i<n;i++)tone(f*rnd(.9,1.15),f*rnd(1,1.4),i*rnd(.09,.16),.08,'sine',v)};
const swell=(d,f,v)=>{ // vague ou souffle : monte puis redescend
  const a=audio();if(!a)return;const n=Math.floor(a.sampleRate*d),bf=a.createBuffer(1,n,a.sampleRate),x=bf.getChannelData(0);let y=0;for(let i=0;i<n;i++){y=y*.9+(Math.random()*2-1)*.1;x[i]=y*Math.sin(i/n*3.1416)*5}
  const s=a.createBufferSource(),q=a.createBiquadFilter(),g=a.createGain();s.buffer=bf;q.type='lowpass';q.frequency.value=f;g.gain.value=v;s.connect(q).connect(g).connect(a.destination);s.start()};
const AMB={
  foret:()=>birds(2300,3),jungle:()=>Math.random()<.5?birds(1500,5):tone(700,1100,0,.2,'triangle',.015),voliere:()=>birds(2700,6,.025),ferme:()=>Math.random()<.6?birds(1900,2):sfx.brush(),
  lagon:()=>swell(3.5,700,.1),ocean:()=>swell(4.5,480,.13),banquise:()=>swell(4,900,.06),montagne:()=>swell(5,420,.12),savane:()=>swell(4,600,.06),
  marais:()=>{for(let i=0;i<3;i++)tone(170,120,i*.22,.13,'square',.012)},volcan:()=>{noise(0,1.8,130,.13);tone(210,320,.9,.12,'sine',.03)},nocturne:()=>{for(let i=0;i<5;i++)tone(4100,4000,i*.11,.05,'sine',.012)},
  legende:()=>[1047,1319,1568,2093].forEach((f,i)=>tone(f,f,i*.12,.5,'sine',.012)),accueil:()=>birds(2300,2)};
let ambAt=0;
function ambiance(){
  if(muted||!opt.amb||!AC||AC.state!=='running'||document.hidden||modalKind==='jeep'||T<ambAt)return;
  const k=night()>.6&&!['ocean','lagon','volcan'].includes(nearBiome())?'nocturne':nearBiome();ambAt=T+rnd(3.5,7.5);AMB[k]?.();
}
/* ---------- Indications : quoi de neuf, quoi améliorer ---------- */
let upSet=new Set(),upTold=new Set(),newsAt=0;
const alCount=s=>Object.keys(s.al).length;
const newTypes=()=>TYPES.filter(t=>!isDec(t)&&t!=='hq'&&!S.b.some(b=>b.t===t)&&!buildLock(t)&&S.gold>=buildCost(t));
/* Une fois par seconde : flèches vertes, puis au plus un message toutes les 45 secondes */
function newsTick(now){
  upSet=new Set(S.b.filter(canUp).map(b=>b.id));
  for(const id of upTold)if(!upSet.has(id))upTold.delete(id);
  if(S.tu||S.gu>0&&S.gu<9||modalKind||pl||sel||buildOpen||photo||now-newsAt<45e3)return;
  const l=S.b.filter(b=>upSet.has(b.id)&&!upTold.has(b.id));if(!l.length)return;
  newsAt=now;for(const b of l)upTold.add(b.id);const b=l.find(b=>b.t==='hq')||l[0];
  toast(l.length>1&&b.t!=='hq'?`${l.length} améliorations possibles : suis les flèches vertes !`:`Tu peux améliorer : ${B[b.t].n} !`,1);sfx.click();
}
