/* =====================================================================
   EN LIGNE : code d'ami et même partie sur plusieurs appareils
   Rien n'est envoyé tant que le joueur n'a pas activé la fonction.
   ===================================================================== */
const enLigne=()=>!!SERVEUR&&!!S?.cle;
const appId=()=>{let a=store.get('app');if(!a){a=newCode(12);store.set('app',a)}return a};
const joli=c=>c.replace(/(.{4})(?=.)/g,'$1-'),brut=t=>String(t||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
let syncBusy=false,syncAt=0,choix=null,hideAt=0;
async function api(op,d,keep=false){
  const c=new AbortController(),t=setTimeout(()=>c.abort(),12e3);
  try{const r=await fetch(SERVEUR,{method:'POST',body:JSON.stringify({op,...d}),headers:{'content-type':'text/plain'},keepalive:keep,signal:c.signal});return await r.json()}
  catch(e){return{ok:0,raison:'reseau'}}finally{clearTimeout(t)}
}
const PANNE={reseau:'Pas de connexion pour le moment. Réessaie plus tard.',trop:'Trop d’essais. Attends un peu.',inconnu:'Ce code n’existe pas. Vérifie chaque lettre.',cle:'Cette clé n’est pas la bonne. Vérifie chaque lettre.'};
const panne=r=>{toast(PANNE[r.raison]||'Le serveur ne répond pas. Réessaie plus tard.');sfx.no()};
/* Écrit dans le profil, qu'il soit encore ouvert ou non */
function patch(i,s,f){if(S===s&&slot===i){f(S);save()}else{const o=readSlot(i);if(o&&o.cle===s.cle){f(o);store.set('slot'+i,JSON.stringify(o))}}}
async function sync(keep=false){
  if(!enLigne()||slot<0||visit||syncBusy||choix)return false;
  syncBusy=true;save();const s=S,i=slot,vu=s.last,infos={cle:s.cle,code:s.code,rev:s.rv,app:appId(),vu,coeur:s.hc,nom:s.name,avatar:s.av,niveau:hqL(s),animaux:s.a.length,etoiles:s.et};
  try{
    const o={...s,ami:s.ami.map(f=>({...f,d:''}))};delete o.cle;
    const[parc,partie]=await Promise.all([pack(parkData(s)),pack(o)]);let r=await api('garder',{...infos,parc,partie},keep&&parc.length+partie.length<6e4);
    for(let n=0;r.raison==='code pris'&&n<4;n++){infos.code=newCode();s.code=infos.code;r=await api('garder',{...infos,parc:await pack(parkData(s)),partie})}
    if(r.absent){patch(i,s,x=>{x.cle='';x.rv=0});toast('Ta copie en ligne a été effacée depuis un autre appareil.');return false}
    if(r.autre){await autreVersion(i,s,r);return false}
    if(!r.ok)return false;
    syncAt=Date.now();patch(i,s,x=>{x.rv=r.rev;x.code=r.code;recoit(x,r.coeurs)});return true;
  }catch(e){return false}finally{syncBusy=false}
}
/* Cœurs laissés par les amis */
function recoit(x,l){
  l=(l||[]).filter(c=>c.id>x.hc);if(!l.length)return;x.hc=Math.max(...l.map(c=>c.id));const n=Math.min(30,l.length*3);x.hearts+=n;
  if(x===S){const noms=[...new Set(l.map(c=>String(c.nom).slice(0,20)))];sfx.heart();toast(`${noms.slice(0,3).join(', ')}${noms.length>3?'...':''} ${noms.length>1?'ont':'a'} aimé ton parc : +${n} cœurs !`,1);refresh()}
}
async function adopte(i,a,cle,code){
  let o=null;try{o=normalize(await unpack(a.partie))}catch(e){}
  if(!o){toast('Cette copie en ligne ne peut pas être lue.');return false}
  const old=readSlot(i);o.cle=cle;o.code=code;o.rv=a.rev;for(const f of o.ami)f.d=old?.ami.find(x=>x.c===f.c)?.d||f.d;
  store.set('slot'+i,JSON.stringify(o));return true;
}
async function autreVersion(i,s,r){
  if(r.propre){if(await adopte(i,r.autre,s.cle,s.code)&&slot===i&&S===s){slot=-1;closeModal();play(i);toast('Ton parc arrive de ton autre appareil !',1)}return}
  if(slot!==i||S!==s||modalKind)return;   // on redemandera au prochain passage
  choix={i,s,a:r.autre};const carte=(t,l,k,d,act)=>`<div class="sp" style="cursor:default"><b>${t}</b><p>Niveau ${l}<br>${k} ${k>1?'animaux':'animal'}<br><small>${new Date(d).toLocaleString('fr-FR',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'})}</small></p><button class="btn coral" data-act="${act}">Garder celui-ci</button></div>`;
  openModal('Deux versions de ton parc',`<div class="center"><p>Tu as joué sur deux appareils. Lequel veux-tu garder ? L'autre version sera remplacée.</p><div class="grid" style="grid-template-columns:1fr 1fr">${carte('Sur cet appareil',hqL(s),s.a.length,s.last,'sync-ici')}${carte('Sur l’autre appareil',+r.autre.niveau,+r.autre.animaux,+r.autre.maj,'sync-autre')}</div></div>`,{kind:'choix',w:'560px',onClose(){choix=null}});
}
/* À l'ouverture d'un parc : regarde si un autre appareil est allé plus loin */
async function enLigneOuvre(vu){
  if(!SERVEUR||slot<0||!S.cle)return;const s=S,i=slot;
  for(let k=0;k<SLOTS;k++)if(k!==i&&readSlot(k)?.cle===s.cle){s.cle='';s.rv=0;s.code=newCode();save();return}   // partie copiée dans un autre profil
  if(syncBusy)return;syncBusy=true;let r;try{r=await api('etat',{cle:s.cle,rev:s.rv,app:appId(),vu,coeur:s.hc})}finally{syncBusy=false}
  if(S!==s)return;if(r.absent&&s.rv>0){s.cle='';s.rv=0;save();return}
  if(r.autre){await autreVersion(i,s,r);return}
  if(r.ok&&!r.absent){recoit(s,r.coeurs);save()}sync();
}
/* ---------- Amis ---------- */
const amiNet=(j,f={})=>({c:j.code,n:String(j.nom).slice(0,20),v:Object.hasOwn(AN,j.avatar)?j.avatar:'renard',l:clamp(+j.niveau||1,1,10),k:clamp(+j.animaux||0,0,999),et:clamp(+j.etoiles||0,0,5),at:+j.maj||Date.now(),d:/^[zj][\w-]{1,30000}$/.test(j.parc)?j.parc:'',ho:f.ho||''});
let amisAt=0;
async function amisFrais(){
  if(!enLigne()||!S.ami.length||Date.now()-amisAt<2e4)return;amisAt=Date.now();const s=S,r=await api('voir',{codes:s.ami.map(f=>f.c)});if(!r.ok||S!==s)return;
  for(const j of r.amis){const k=s.ami.findIndex(f=>f.c===j.code);if(k>=0&&j.maj>s.ami[k].at)s.ami[k]=amiNet(j,s.ami[k])}save();refresh();
}
const amisTop=()=>!SERVEUR?null:enLigne()?`<div class="box row"><div style="flex:1 1 210px"><small>Mon code d'ami</small><br><b class="code">${joli(S.code)}</b></div><button class="btn coral" data-act="code-share">${ic('share')}Envoyer mon code</button></div>
  <div class="box row"><label for="acode" style="flex:1 1 140px"><b>Ajouter un ami</b></label><input type="text" id="acode" maxlength="12" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABCD-2345" style="flex:1 1 150px;width:auto"><button class="btn" data-act="ami-code">Ajouter</button></div>`
  :`<div class="box row"><p style="flex:1 1 260px"><b>Reçois ton code d'ami</b> : tes amis le tapent et voient ton parc, toujours à jour. Ta partie marche aussi sur un autre appareil.</p><button class="btn coral" data-act="online">Activer</button></div>`;
/* ---------- Écran Sauvegarde ---------- */
let voirCle=false;
const saveTop=()=>!SERVEUR?'':enLigne()?`<div class="box"><h3>Jouer sur un autre appareil</h3><p>Ta partie est gardée en ligne${syncAt?` (dernière fois à ${new Date(syncAt).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})})`:''}. Sur l'autre appareil : Nouvelle partie, puis « J'ai déjà un parc », et tape ta clé.</p>${voirCle?`<p class="center"><b class="code">${joli(S.cle)}</b></p>`:''}<p class="small">Cette clé ouvre ta partie : garde-la pour toi. Pour tes amis, c'est le code d'ami.</p><div class="row" style="margin-top:8px">${voirCle?'':'<button class="btn coral" data-act="cle-voir">Voir ma clé</button>'}<button class="btn sea" data-act="cle-share">${ic('share')}Envoyer à mon appareil</button><button class="btn plain" data-act="offline">Tout effacer en ligne</button></div></div>`
  :`<div class="box row"><p style="flex:1 1 260px"><b>Jouer sur un autre appareil</b> : garde ta partie en ligne et retrouve-la avec une clé.</p><button class="btn coral" data-act="online">Activer</button></div>`;
async function reprendre(cle,i){
  const deja=[0,1,2,3].find(k=>readSlot(k)?.cle===cle);if(deja!=null){closeModal();play(deja);return}
  const r=await api('reprendre',{cle});if(!r.ok){panne({raison:r.raison==='inconnu'?'cle':r.raison});return}
  if(await adopte(i,r,cle,r.code)){closeModal();play(i);sfx.fanfare();toast('Ton parc est arrivé !',1)}
}
Object.assign(ACT,{
  online(){ask('Activer le jeu en ligne ?',`Demande d'abord à un adulte. Le jeu gardera en ligne le prénom « ${S.name} », ton parc et les prénoms de tes animaux. Tes amis les verront avec ton code. N'utilise jamais ton nom de famille. Tu peux tout effacer quand tu veux.`,'Activer',async()=>{
    closeModal();if(S.cle)return;S.cle=newCode(16);S.rv=0;const s=S;if(await sync()){sfx.fanfare();if(S===s&&!modalKind){ACT.amis();toast('Voici ton code d’ami !',1)}}else{if(S===s&&!s.rv){s.cle='';save()}panne({raison:'reseau'})}})},
  offline(){ask('Tout effacer en ligne ?','Ton parc reste sur cet appareil, mais tes amis ne le verront plus et ta clé ne marchera plus.','Effacer',async()=>{const r=await api('effacer',{cle:S.cle});if(!r.ok){panne(r);return}S.cle='';S.rv=0;S.code=newCode();voirCle=false;save();closeModal();toast('C’est effacé en ligne.',1);refresh()})},
  'code-share'(){shareLink(SITE,`Mon code d'ami dans Zooland : ${joli(S.code)}. Menu, Mes amis, puis tape-le !`)},
  'cle-voir'(){voirCle=true;openSave()},'cle-share'(){shareLink(SITE+'#r='+S.cle,'Ouvre ce lien sur ton autre appareil pour retrouver ton Zooland. Ne le donne à personne.')},
  async 'ami-code'(){
    const c=brut($('acode').value);if(!/^[A-HJ-NP-Z2-9]{8}$/.test(c)){toast('Un code d’ami a 8 lettres ou chiffres.');sfx.no();return}if(c===S.code){toast('C’est ton propre code !');return}if(S.ami.some(f=>f.c===c)){toast('Cet ami est déjà dans ta liste.');return}
    if(S.ami.length>=12){toast('Ta liste est pleine : 12 amis au plus.');return}const s=S,r=await api('voir',{codes:[c]});if(S!==s)return;if(!r.ok){panne(r);return}if(!r.amis.length){panne({raison:'inconnu'});return}
    const f=amiNet(r.amis[0]);s.ami.push(f);save();sfx.fanfare();toast(`${f.n} est dans tes amis !`,1);if(modalKind==='amis')ACT.amis()},
  async 'ami-coeur'(c){
    const back=visit?.back??slot,me=back===slot?S:back>=0?readSlot(back):null;c=c||visit?.c;if(!me?.cle||!c)return;const r=await api('coeur',{cle:me.cle,vers:c});if(!r.ok){panne(r.raison==='inconnu'?{raison:'x'}:r);return}
    const put1=x=>{const f=x.ami.find(f=>f.c===c);if(f)f.ho=today()};if(slot===back&&S){put1(S);save();refresh()}else{put1(me);store.set('slot'+back,JSON.stringify(me))}
    sfx.heart();toast(r.deja?'Tu as déjà laissé un cœur aujourd’hui. Reviens demain !':'Ton cœur est parti ! Ton ami le verra en jouant.',!r.deja)},
  'sync-ici'(){const c=choix;if(!c)return;closeModal();choix=null;c.s.rv=c.a.rev;save();sync()},
  async 'sync-autre'(){const c=choix;if(!c)return;closeModal();choix=null;if(await adopte(c.i,c.a,c.s.cle,c.s.code)){slot=-1;play(c.i);toast('Ton parc arrive de ton autre appareil !',1)}},
  'have-key'(){openModal("J'ai déjà un parc",`<div class="center"><p>Sur ton autre appareil : Menu, Sauvegarde, « Voir ma clé ». Tape-la ici.</p><input type="text" id="kcode" maxlength="24" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABCD-EFGH-JKLM-2345" aria-label="Clé de sauvegarde"><button class="btn coral" data-act="key-ok" style="margin-top:10px">Retrouver mon parc</button></div>`,{w:'480px'})},
  'key-ok'(){const c=brut($('kcode').value);if(!/^[A-HJ-NP-Z2-9]{16}$/.test(c)){toast('Une clé a 16 lettres ou chiffres.');sfx.no();return}reprendre(c,newSlot)}
});
function enLigneBoot(){
  setInterval(()=>{if(!document.hidden&&Date.now()-syncAt>85e3)sync()},3e4);
  document.addEventListener('visibilitychange',()=>{if(document.hidden){hideAt=Date.now();sync(true)}else if(Date.now()-hideAt>3e4&&S&&slot>=0)enLigneOuvre(S.last)});
}
