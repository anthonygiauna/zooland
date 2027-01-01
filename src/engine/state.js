/* =====================================================================
   MOTEUR : état de la partie, sauvegarde, calculs dérivés
   ===================================================================== */
const KEY='zooland.v1.';
const mem={}; let storageOK=true;
const store={
  get(k){try{return localStorage.getItem(KEY+k)}catch(e){storageOK=false;return mem[k]??null}},
  set(k,v){mem[k]=v;try{localStorage.setItem(KEY+k,v)}catch(e){storageOK=false}},
  del(k){delete mem[k];try{localStorage.removeItem(KEY+k)}catch(e){storageOK=false}}
};
let S=null, slot=-1;               // partie en cours, -1 = décor de l'accueil

const newB=(id,t,x,y,l,now=Date.now())=>({id,t,x,y,l,up:null,st:0,last:now,fed:0,cl:now,sk:0,f:0,job:null,nb:0,j:''});
/* L'île passe de 16 à 20 cases de côté au niveau 6 du Pavillon */
const gridOf=l=>l>=6?20:16, maxL=t=>t==='hq'?10:5;
function setGrid(){N=gridOf(hqL(S));BUILDERS=hqL(S)>=6?3:2}
const newA=(id,sp,ra,o={})=>({id,sp,ra,n:'',e:0,h:0,star:1,hb:0,cos:'',bo:0,bk:1,ne:0,am:0,pt:0,...o});
function newState(name,av){
  const now=Date.now();
  const s={v:3,name,av,age:2,gu:1,vu:0,et:0,nat:0,nb:0,leg:{},wk:{w:'',b:{},d:[]},sv:[],ami:[],code:newCode(),cle:'',rv:0,hc:0,gold:320,food:60,hearts:0,nid:20,b:[],a:[],m:[],q:[],fam:[],al:{},
    tr:{baies:1,poisson:1,feuille:1},inv:{},cos:[],sk:[0],own:['ete'],th:'ete',
    hero:{vet:1,ranger:1,bota:1,masc:0,soin:0},team:['vet'],gear:'kit',vip:null,vipAt:now,
    st:{rescued:0,fed:0,harvest:0,collect:0,tips:0,treats:0,vip:0,missions:0,births:0,hugs:0,photos:0,gifts:0,visits:0,ventes:0,clean:0,jeux:0},jx:{d:'',n:0,memo:0,baies:0,quiz:0,simon:0},tro:[],pap:{},
    tu:1,ex:now,gd:{n:0,d:''},sea:{},bio:[],gf:[],vd:'',last:now};
  s.b.push(newB(1,'hq',5,5,1,now));for(let i=0;i<8;i++)s.b.push(newB(2+i,'chemin',8+i,6,1,now));
  return s;
}
/* code : code d'ami, public. cle : clé secrète de la sauvegarde en ligne ('' = hors ligne) */
const newCode=(n=8)=>Array.from(crypto.getRandomValues(new Uint8Array(n)),x=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[x%32]).join('');
/* Vérifie et répare une sauvegarde (y compris un fichier importé) */
function normalize(o){
  if(!o||typeof o!=='object'||!Array.isArray(o.b)||!Array.isArray(o.a))return null;
  const now=Date.now(), num=(v,a,b,d)=>Number.isFinite(v)?clamp(v,a,b):d, int=(v,a,b,d)=>Math.round(num(v,a,b,d)), arr=v=>Array.isArray(v)?v:[], has=(m,k)=>typeof k==='string'&&Object.hasOwn(m,k);
  const s=newState(String(o.name||'Mon Zooland').slice(0,20),has(AN,o.av)?o.av:'renard');
  s.b=[];const used=new Set(), ids=new Set(), N=gridOf(int(o.b.find(b=>b?.t==='hq')?.l,0,10,1));let hq=0;
  const time=(u)=>{const dur=num(u.dur,1e3,12e4,1e4);return{dur,end:Math.min(u.end,now+dur)}};
  for(const b of o.b){
    if(!b||!has(B,b.t)||(b.t==='hq'&&hq++))continue;
    const d=B[b.t], x=int(b.x,0,N-d.s,0), y=int(b.y,0,N-d.s,0), cells=[];
    for(let i=0;i<d.s;i++)for(let j=0;j<d.s;j++)cells.push((x+i)*N+y+j);
    if(cells.some(c=>used.has(c))||ids.has(b.id)||!Number.isInteger(b.id)){if(b.t==='hq')return null;continue}
    cells.forEach(c=>used.add(c));ids.add(b.id);
    const l=int(b.l,0,maxL(b.t),1), up=b.up&&Number.isFinite(b.up.end)&&l<maxL(b.t)?time(b.up):null, n=newB(b.id,b.t,x,y,l===0&&!up?1:l,now);
    Object.assign(n,{up,st:num(b.st,0,1e6,0),last:num(b.last,0,now,now),fed:num(b.fed,0,now+FED,0),cl:num(b.cl,0,now,now),sk:isEnc(b.t)?int(b.sk,0,2,0):0,f:b.f?1:0,j:isEnc(b.t)&&typeof b.j==='string'?Object.keys(TOYS).filter(k=>b.j.includes(k)).join(''):'',nb:isEnc(b.t)?num(b.nb,0,NEST,0):0});
    if(b.job&&Number.isFinite(b.job.end)&&validJob(b.t,b.job.k))n.job={k:b.job.k,...time(b.job)};
    s.b.push(n);
  }
  if(!hq)return null;
  if(!(o.v>=2)){ // l'île a grandi : on prolonge l'allée jusqu'au ponton
    let id=Math.max(20,Number.isInteger(o.nid)?o.nid:0,...ids);
    for(const x of[14,15])if(!used.has(x*N+6)){used.add(x*N+6);ids.add(++id);s.b.push(newB(id,'chemin',x,6,1,now))}
  }
  for(const a of o.a){
    if(!a||!has(AN,a.sp)||!Number.isInteger(a.id)||ids.has(a.id))continue;ids.add(a.id);
    const e=s.b.find(b=>b.id===a.e&&b.t===AN[a.sp].b);
    s.a.push({id:a.id,sp:a.sp,ra:int(a.ra,0,AN[a.sp].races.length-1,0),n:String(a.n||'').slice(0,14),e:e?e.id:0,h:a.h||e?1:0,star:int(a.star,1,3,1),hb:num(a.hb,0,100,0),cos:has(COS,a.cos)?a.cos:'',bo:num(a.bo,0,now+BOOST*2,0),bk:num(a.bk,1,2,1),ne:e?num(a.ne,0,now,0):0,am:int(a.am,0,100,0),pt:num(a.pt,0,now,0)});
  }
  for(const m of arr(o.m))if(m&&has(AN,m.sp)&&Number.isInteger(m.id)&&!ids.has(m.id)&&Number.isFinite(m.end)){ids.add(m.id);s.m.push({id:m.id,sp:m.sp,...time(m),hb:num(m.hb,0,100,0),gear:has(GEAR,m.gear)?m.gear:'kit',pw:num(m.pw,0,15,1),rr:num(m.rr,0,1,.3)})}
  s.nid=Math.max(20,...ids)+1;
  s.gold=num(o.gold,0,1e6,300);s.food=num(o.food,0,1e6,60);s.hearts=num(o.hearts,0,1e6,0);
  s.q=QUESTS.map(q=>q.id).filter(i=>arr(o.q).includes(i));s.fam=FAMILY.map(q=>q.id).filter(i=>arr(o.fam).includes(i));
  for(const k in s.st)s.st[k]=num(o.st?.[k],0,1e6,0);
  for(const k of SPS)if(Array.isArray(o.al?.[k])){const r=AN[k].races.map((_,i)=>int(o.al[k][i],0,1e5,0));if(r.some(Boolean))s.al[k]=r}
  for(const k in TREATS)s.tr[k]=int(o.tr?.[k],0,999,0);
  for(const k of TYPES)if(B[k].craft&&Number.isFinite(o.inv?.[k])&&o.inv[k]>0)s.inv[k]=int(o.inv[k],0,99,0);
  s.cos=Object.keys(COS).filter(k=>arr(o.cos).includes(k));s.sk=[0,1,2].filter(i=>!i||arr(o.sk).includes(i));s.own=Object.keys(THEMES).filter(k=>k==='ete'||arr(o.own).includes(k));if(s.own.includes(o.th))s.th=o.th;
  for(const k of['vet','ranger','bota'])s.hero[k]=int(o.hero?.[k],1,5,1);s.hero.masc=int(o.hero?.masc,0,5,0);s.hero.soin=int(o.hero?.soin,0,5,0);
  s.age=int(o.age,0,2,2);s.gu=int(o.gu,0,9,0);s.et=int(o.et,0,5,0);s.vu=int(o.vu,0,999,o.al&&typeof o.al==="object"?Object.keys(o.al).length:0);s.nat=int(o.nat,0,1e5,0);s.nb=int(o.nb,0,NAT_MAX,0);if(typeof o.code==='string'&&/^[A-Z2-9]{8}$/.test(o.code))s.code=o.code;
  if(typeof o.cle==='string'&&/^[A-HJ-NP-Z2-9]{16}$/.test(o.cle))s.cle=o.cle;s.rv=int(o.rv,0,1e9,0);s.hc=int(o.hc,0,1e12,0);
  for(const k of['n','memo','baies','quiz','simon'])s.jx[k]=int(o.jx?.[k],0,999,0);s.jx.d=String(o.jx?.d||'').slice(0,10);s.tro=arr(o.tro).filter(x=>typeof x==='string'&&/^[a-z0-9]{2,6}$/.test(x)).slice(0,60);
  for(const k of PAPK)if(o.pap?.[k]>0)s.pap[k]=int(o.pap[k],0,999,0);
  for(const k in LEG)if(Number.isFinite(o.leg?.[k]))s.leg[k]=int(o.leg[k],0,4,0);
  s.sv=TALK.map(t=>t[0]).filter(k=>arr(o.sv).includes(k));
  if(o.wk&&/^\d{4}-\d{2}-\d{2}$/.test(o.wk.w)){s.wk.w=o.wk.w;for(const k in s.st)if(Number.isFinite(o.wk.b?.[k]))s.wk.b[k]=num(o.wk.b[k],0,1e6,0);s.wk.d=[0,1,2,3].filter(i=>arr(o.wk.d).includes(i))}
  s.ami=arr(o.ami).filter(f=>f&&typeof f.d==='string'&&/^([zj][\w-]{1,30000})?$/.test(f.d)&&typeof f.c==='string'&&/^[A-Z2-9]{8}$/.test(f.c)).slice(0,12).map(f=>({c:f.c,n:String(f.n||'Ami').slice(0,20),v:has(AN,f.v)?f.v:'renard',l:int(f.l,1,10,1),k:int(f.k,0,999,0),et:int(f.et,0,5,0),at:num(f.at,0,now,now),d:f.d,ho:String(f.ho||'').slice(0,10)}));
  const hl=hqL(s);s.team=Object.keys(HERO).filter(k=>arr(o.team).includes(k)).slice(0,Math.min(3,hl));if(!s.team.length)s.team=['vet'];if(has(GEAR,o.gear))s.gear=o.gear;
  const v=o.vip;if(v&&has(VIPS,v.k)&&Number.isFinite(v.m)&&(v.k!=='bio'||has(BIO,v.a)))s.vip={k:v.k,a:v.k==='bio'?v.a:v.k==='rar'?int(v.a,1,3,1):0,m:int(v.m,1,100,1),g:num(v.g,0,1e5,100),h:num(v.h,0,500,3)};
  s.tu=o.tu===1&&s.st.rescued<2?1:0;s.ex=num(o.ex,0,now,now);s.gd={n:int(o.gd?.n,0,1e5,0),d:String(o.gd?.d||'').slice(0,10)};
  for(const k in FETES)if(Number.isFinite(o.sea?.[k]))s.sea[k]=int(o.sea[k],0,999,0);
  s.bio=ENC.filter(k=>arr(o.bio).includes(k));s.gf=arr(o.gf).filter(x=>typeof x==='string').map(x=>x.slice(0,40)).slice(-60);s.vd=String(o.vd||'').slice(0,20);
  s.vipAt=Math.min(num(o.vipAt,0,1e15,now),now+12e4);s.last=num(o.last,0,now,now);
  return s;
}
/* Si la partie est abîmée, la copie de secours prend le relais */
function readSlot(i){const raw=store.get('slot'+i);if(!raw)return null;for(const t of[raw,store.get('bak'+i)])try{const s=normalize(JSON.parse(t));if(s)return s}catch(e){}return null}
function save(){if(slot<0||!S)return;S.last=Date.now();store.set('slot'+slot,JSON.stringify(S))}

/* ---------- Fabrications ---------- */
const jobInfo=k=>{ // clé « type:objet » → nom, coût, niveau requis, durée
  const[a,b]=String(k).split(':');
  if(a==='tr'&&Object.hasOwn(TREATS,b))return{n:TREATS[b].n,f:TREATS[b].f,g:0,l:1,t:10};
  if(a==='dec'&&B[b]?.craft&&!B[b].sea)return{n:B[b].n,g:B[b].cost,l:B[b].craft,t:6+B[b].craft*3};
  if(a==='cos'&&Object.hasOwn(COS,b)&&!COS[b].sea)return{n:COS[b].n,g:COS[b].g,l:COS[b].l,t:8+COS[b].l*3};
  if(a==='sk'&&(b==='1'||b==='2'))return{n:'Skin '+SKINS[b].n,g:SKINS[b].g,l:SKINS[b].l,t:20};
  if(a==='th'&&THEMES[b]?.g)return{n:'Thème '+THEMES[b].n,g:THEMES[b].g,l:THEMES[b].l,t:15};
  return null;
};
const validJob=(t,k)=>!!jobInfo(k)&&(String(k).startsWith('tr:')?t==='jardin':t==='atelier');

/* ---------- Calculs dérivés ---------- */
let occ=[];                         // occupation de la grille
function rebuildOcc(){setGrid();occ=Array.from({length:N},()=>Array(N).fill(null));for(const b of S.b)for(let i=0;i<B[b.t].s;i++)for(let j=0;j<B[b.t].s;j++)occ[b.x+i][b.y+j]=b}
const byId=id=>S.b.find(b=>b.id===id);
const first=t=>S.b.find(b=>b.t===t&&b.l);
const lvlOf=t=>first(t)?.l||0;
const HQ=()=>hqL(S);
const joy=()=>Math.min(JOY_MAX,S.b.reduce((n,b)=>n+(b.l?B[b.t].joy||0:0),0));
const goldCap=()=>GOLD_CAP[HQ()-1]+S.b.reduce((n,b)=>n+(b.t==='silo'&&b.l?SILO_G[b.l-1]:0),0);
const foodCap=()=>FOOD_CAP[HQ()-1]+S.b.reduce((n,b)=>n+(b.t==='silo'&&b.l?SILO_F[b.l-1]:0),0);
const inside=b=>S.a.filter(a=>a.e===b.id);
const slots=b=>b.l?b.l+1:0;
const beds=()=>lvlOf('clinique')?lvlOf('clinique')+1:0;
const patients=()=>S.a.filter(a=>!a.e);
const works=()=>S.b.filter(b=>b.up).length;
const raceOf=a=>AN[a.sp].races[a.ra]||AN[a.sp].races[0];
const mealCost=b=>inside(b).reduce((n,a)=>n+Math.ceil(R_MEAL[AN[a.sp].r]*(a.ne?.5:1)),0);
/* Couple prêt à avoir un bébé : deux adultes de la même espèce, dans un enclos heureux avec une place libre */
function couple(b){const l=inside(b).filter(a=>!a.ne);for(const a of l){const m=l.find(x=>x!==a&&x.sp===a.sp);if(m)return[a,m]}return null}
const nestWhy=b=>!couple(b)?'':inside(b).length>=slots(b)?'il faut une place libre':mood(b)<70?'il faut 70 de bonheur':'ok';
/* Or rendu quand on démonte un bâtiment */
function sellValue(b){if(b.t==='chemin')return 2;if(isDec(b.t))return Math.floor(B[b.t].cost/2);let n=B[b.t].cost;for(let l=1;l<b.l;l++)n+=isEnc(b.t)?B[b.t].ub*UP_K[l-1]:B[b.t].up[l-1];return Math.floor(n*SELL)}
function sellWhy(b){
  if(b.t==='hq')return'Le Pavillon est le cœur du parc, il reste là.';
  if(b.up)return'Attends la fin du chantier.';if(b.job)return'Attends la fin de la fabrication.';
  if(isEnc(b.t)&&inside(b).length)return"Déplace d'abord ses animaux dans un autre enclos.";
  if(b.t==='clinique'&&(patients().length||S.m.length))return"Des animaux ont encore besoin de la Clinique.";
  if(b.t==='garage'&&S.m.length)return"L'équipe est en mission.";
  return'';
}
const propre=(b,now=Date.now())=>clamp(1-(now-b.cl)/CLEAN,0,1);
/* Duos d'amis et familles (même espèce) réunis dans un enclos */
function bonds(b){const sp=inside(b).map(a=>a.sp),u=[...new Set(sp)],o=[];u.forEach((k,i)=>{for(const m of u.slice(i+1))if(AN[k].amis.includes(m)||AN[m].amis.includes(k))o.push(`${AN[k].n} et ${AN[m].n}`);if(sp.filter(x=>x===k).length>1)o.push(`Famille ${AN[k].n}`)});return o}
/* Besoins propres à l'espèce : espace, compagnie, jouet préféré */
function needs(a,b=byId(a.e)){
  const[c,t]=WISH[a.sp],lv=Math.min(3,AN[a.sp].r+1),n=b?inside(b).length:0;
  return[[`Espace : enclos niv. ${lv}`,!!b&&b.l>=lv],[c==='g'?'Compagnie : au moins un copain':'Compagnie : deux animaux au plus',c==='g'?n>1:n>0&&n<3],[`Jouet : ${TOYS[t].n}`,!!b&&b.j.includes(t)]];
}
/* Bonheur d'un enclos, de 0 à 100 */
function mood(b,fed=b.fed>Date.now()){
  const l=inside(b);if(!l.length)return 0;const now=Date.now();
  return Math.round(clamp(12+(fed?30:0)+20*propre(b)+18*l.reduce((n,a)=>n+needs(a,b).filter(x=>x[1]).length,0)/(3*l.length)+Math.min(16,bonds(b).length*8)+SKINS[b.sk].j+Math.min(16,l.reduce((n,a)=>n+(raceOf(a).j||0)+(a.cos?3:0)+(a.bo>now?6:0),0)),0,100));
}
/* Production par minute */
function rate(b,fed=b.fed>Date.now()){
  if(!b.l)return 0;
  if(b.t==='hq')return 10*b.l;
  if(b.t==='accueil')return ACC_RATE[b.l-1]*(1+joy()/100);
  if(b.t==='jardin')return GARD_RATE[b.l-1];
  if(isShop(b.t))return SHOP_RATE[b.l-1]*(1+joy()/100);
  if(isEnc(b.t)){const now=Date.now();return inside(b).reduce((n,a)=>n+R_GOLD[AN[a.sp].r]*(1+(raceOf(a).g||0)/100)*(a.bo>now?a.bk:1)*(a.ne?.5:1)*(1+a.am/500),0)*(1+.25*(b.l-1))*(1+joy()/100)*(1+S.nb/100)*(.45+.8*mood(b,fed)/100)}
  return 0;
}
const capOf=b=>{const i=Math.max(0,b.l-1);return b.t==='hq'?40*b.l:b.t==='jardin'?GARD_CAP[i]:b.t==='accueil'?ACC_CAP[i]:isShop(b.t)?SHOP_CAP[i]:ENC_CAP[i]};
/* Coût d'amélioration ; null si niveau maximum */
function upCost(b){
  const l=b.l;if(l<1||l>=maxL(b.t)||isDec(b.t))return null;
  if(b.t==='hq')return{g:HQ_UP[l-1].g,f:0,h:HQ_UP[l-1].h,t:HQ_UP[l-1].t};
  return{g:isEnc(b.t)?B[b.t].ub*UP_K[l-1]:B[b.t].up[l-1],f:isEnc(b.t)?UP_F[l-1]:0,h:0,t:UP_T[l-1]};
}
const buildCost=t=>B[t].craft?0:B[t].cost*(isEnc(t)&&S.b.some(b=>b.t===t)?2.5:1);
/* Renvoie une raison de refus, ou '' si constructible */
function buildLock(t){
  const d=B[t],have=S.b.filter(b=>b.t===t).length;
  if(d.sea)return S.inv[t]>0?'':'À gagner pendant les fêtes';
  if(d.craft)return S.inv[t]>0?'':lvlOf('atelier')?"À fabriquer à l'Atelier":"Construis l'Atelier";
  if(isDec(t))return'';
  if(!d.max[HQ()-1])return`Pavillon niv. ${d.max.findIndex(n=>n>0)+1}`;
  if(have>=d.max[HQ()-1]){const nx=d.max.findIndex(n=>n>have);return nx<0?'Déjà construit':`Un autre au Pavillon niv. ${nx+1}`}
  if(S.hearts<d.h)return`${d.h} cœurs requis`;
  return'';
}
/* ---------- Équipe ---------- */
const teamMax=()=>Math.min(3,HQ());
const inTeam=k=>!!lvlOf('garage')&&S.team.includes(k)?S.hero[k]:0;
const mCost=sp=>Math.round(R_FOOD[AN[sp].r]*(1-.07*inTeam('bota')));
const mTime=sp=>Math.round(R_TIME[AN[sp].r]*(1-.08*inTeam('ranger')));
const gear=()=>lvlOf('garage')?S.gear:'';
/* ---------- Demandes VIP ---------- */
const VIPS={
  tot:{n:v=>`Montrer ${v.m} animaux`,c:()=>S.a.filter(a=>a.e).length},
  bio:{n:v=>`Montrer ${v.m} animaux du biome ${BIO[v.a]}`,c:v=>S.a.filter(a=>a.e&&AN[a.sp].b===v.a).length},
  rar:{n:v=>`Montrer ${v.m} ${v.m>1?'animaux':'animal'} de rareté ${RAR[v.a]} ou plus`,c:v=>S.a.filter(a=>a.e&&AN[a.sp].r>=v.a).length},
  cos:{n:v=>`Montrer ${v.m} ${v.m>1?'animaux déguisés':'animal déguisé'}`,c:()=>S.a.filter(a=>a.e&&a.cos).length},
  joy:{n:v=>`Un enclos avec au moins ${v.m} de bonheur`,c:()=>Math.max(0,...S.b.filter(b=>isEnc(b.t)).map(b=>mood(b)))}
};
function newVip(){
  const l=HQ(),opt=['tot','joy'],here=S.a.filter(a=>a.e),open=ENC.filter(t=>t!=='legende'&&cnt(S,t));if(open.length)opt.push('bio');if(foundR(S,1))opt.push('rar');if(S.cos.length)opt.push('cos');
  const room=t=>S.b.filter(b=>b.t===t).reduce((n,b)=>n+slots(b),0),k=pick(opt),v={k,a:0,m:1,g:[120,300,700,1500,3000,4500,6000,8000,10000,13000][l-1],h:3*l};
  if(k==='bio'){v.a=pick(open);v.m=clamp(here.filter(a=>AN[a.sp].b===v.a).length+1,1,Math.max(1,room(v.a)))}
  if(k==='tot')v.m=clamp(here.length+1,1,Math.max(1,open.reduce((n,t)=>n+room(t),0)));
  if(k==='rar'){v.a=clamp(l-1,1,l>=4?3:2);v.m=1}
  if(k==='cos')v.m=clamp(here.filter(a=>a.cos).length+1,1,Math.max(1,here.length));
  if(k==='joy')v.m=pick([70,75,80]);
  return v;
}
/* ---------- Famille : cumul de tous les profils ---------- */
function familyTotals(){
  const t={rescued:0,vip:0,births:0},r=new Set();
  for(let i=0;i<SLOTS;i++){const s=i===slot?S:readSlot(i);if(!s)continue;t.rescued+=s.st.rescued;t.vip+=s.st.vip;t.births+=s.st.births;for(const k in s.al)s.al[k].forEach((n,j)=>n&&r.add(k+j))}
  t.races=r.size;return t;
}
