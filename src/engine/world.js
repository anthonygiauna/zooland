/* =====================================================================
   6. MONDE : caméra, visiteurs, rendu
   ===================================================================== */
const world=$('world'), W=world.getContext('2d');
let vw=0,vh=0,dpr=1;
const cam={x:0,y:N*TH,z:1};
let sel=null;                       // id du bâtiment sélectionné
let pl=null;                        // placement en cours {t,id,x,y,ok}
let glide=null;                     // déplacement doux de la caméra
let vis=[], parts=[], balloon=null, ev=null;
const pets=new Map();               // positions animées des animaux
let T=0;                            // temps d'animation

let sharp=2, slowT=0, slowN=0;     // la netteté baisse toute seule si le téléphone peine
function pace(dt){slowT+=dt;slowN++;if(slowT>2.500){if(slowN/slowT<40&&sharp>1&&!document.hidden){sharp=Math.max(1,sharp-.35);resize()}slowT=slowN=0}}
function resize(){dpr=Math.min(sharp,devicePixelRatio||1);vw=innerWidth;vh=innerHeight;world.width=vw*dpr;world.height=vh*dpr;clampCam();if(slot<0&&!visit&&S)titleCam()}
const titleCam=()=>{cam.z=clamp(Math.max(vw/1500,vh/760),.6,2);cam.y=N*TH};
/* Zone visible, pour ne dessiner que ce qui est à l'écran */
let view=[0,0,0,0];
const seen=b=>{const s=B[b.t].s,x=(b.x-b.y)*TW,y=(b.x+b.y)*TH;return x+s*TW+40>view[0]&&x-s*TW-40<view[2]&&y+s*2*TH+30>view[1]&&y-190<view[3]};
const zMin=()=>clamp(Math.min(vw/1500,vh/900),.32,.8);
function clampCam(){cam.z=clamp(cam.z,zMin(),2.200);cam.x=clamp(cam.x,-800,800);cam.y=clamp(cam.y,-40,1090)}
function homeCam(){cam.z=clamp(Math.min(vw/980,vh/680),vw<700?.72:.68,1.300);cam.x=0;cam.y=vw<700?330:340;clampCam()}
const toWorld=(x,y)=>[(x-vw/2)/cam.z+cam.x,(y-vh/2)/cam.z+cam.y];
const toScreen=(x,y)=>[(x-cam.x)*cam.z+vw/2,(y-cam.y)*cam.z+vh/2];
const toCell=(wx,wy)=>[(wx/TW+wy/TH)/2,(wy/TH-wx/TW)/2];
const free=(x,y)=>x>=0&&y>=0&&x<N&&y<N&&(!occ[x][y]||occ[x][y].t==='chemin');

/* ---------- Visiteurs ---------- */
const SKIN=['#ffdcb8','#f2c094','#c98d5e','#8d5a3a'],SHIRT=['#ff7350','#3d9ed1','#ffc93c','#8a5fd0','#f2658f','#46b39d'],HAIR=['#5a3322','#2c211d','#d99a3c','#a33d1f','#8b8b8b'];
function spawnVisitor(vip){
  const cells=[];for(let x=0;x<N;x++)for(let y=0;y<N;y++)if(free(x,y))cells.push([x,y]);if(!cells.length)return;
  const c=occ[N-1][6]?.t==='chemin'||!occ[N-1][6]?[N-1,6]:pick(cells);const p=slot<0?pick(cells):c;
  vis.push({x:p[0]+.5,y:p[1]+.5,tx:p[0],ty:p[1],px:-1,py:-1,skin:pick(SKIN),shirt:pick(SHIRT),hair:pick(HAIR),s:vip?1.200:pick([1,1,.72,.78]),vip,ph:rnd(0,9),tip:rnd(6,30),on:0,ttl:vip?45:rnd(90,220),age:0,wait:0});
}
function updateVisitors(dt){
  const want=slot<0?14:Math.min(18,3+S.a.filter(a=>a.e).length+lvlOf('accueil'));
  if(vis.filter(v=>!v.vip).length<want&&Math.random()<dt*(slot<0?9:1.200))spawnVisitor(false);
  if(slot>=0&&S.hero.masc&&!vis.some(v=>v.masc)){spawnVisitor(false);const v=vis[vis.length-1];if(v)Object.assign(v,{masc:1,ttl:1e9})}
  for(const v of vis){
    v.age+=dt;if(v.masc){v.tip=9;if(v.joy>0)v.joy-=dt}v.tip-=dt;if(!v.vip&&!v.on&&v.tip<0&&slot>=0)v.on=1;
    if(v.wait>0){v.wait-=dt;continue}
    const gx=v.tx+.5,gy=v.ty+.5,dx=gx-v.x,dy=gy-v.y,d=Math.hypot(dx,dy),st=dt*.75;
    if(!free(Math.floor(v.x),Math.floor(v.y))){v.age=1e9;continue}   // un bâtiment vient d'être posé ici
    if(d<st+.01){
      v.x=gx;v.y=gy;const o=[[1,0],[-1,0],[0,1],[0,-1]].map(([a,b])=>[v.tx+a,v.ty+b]).filter(([a,b])=>free(a,b));
      let k=o.filter(([a,b])=>a!==v.px||b!==v.py);if(!k.length)k=o;const road=k.filter(([a,b])=>occ[a][b]);
      v.px=v.tx;v.py=v.ty;if(k.length)[v.tx,v.ty]=road.length&&Math.random()<.8?pick(road):pick(k);if(Math.random()<.22)v.wait=rnd(1,4);
    }else{v.x+=dx/d*st;v.y+=dy/d*st;v.dir=dx-dy}
  }
  vis=vis.filter(v=>v.age<v.ttl);
}
function drawVisitor(c,v){
  if(v.masc){const[x,y]=P(v.x,v.y),mv=v.wait<=0&&!CALM;ell(c,x,y,13,5,'#1f4a1a40');drawAnimal(c,S.av,x,y,.42,T,{flip:v.dir<0,hop:mv?Math.abs(Math.sin(T*8))*4:0,cos:'echarpe'});if(v.joy>0)ICON.heart(c,x,y-50,6);return}
  const[x,y]=P(v.x,v.y),mv=v.wait<=0&&!CALM,b=mv?Math.abs(Math.sin(T*7+v.ph))*2.500:0,l=mv?Math.sin(T*7+v.ph)*3:0,f=Math.min(1,v.age*2,(v.ttl-v.age)*2);
  c.save();c.globalAlpha=clamp(f,0,1);c.translate(x,y);ell(c,1,0,8*v.s,3.500*v.s,'#1f4a1a44');c.scale(v.s,v.s);
  c.fillStyle='#4a5a78';c.fillRect(-4+l*.4,-8,3.500,8);c.fillRect(.8-l*.4,-8,3.500,8);c.translate(0,-b);
  c.fillStyle=v.vip?'#5b379a':v.shirt;rrect(c,-6,-20,12,14,5);c.fill();ell(c,0,-25,6.500,6.500,v.skin);
  c.fillStyle=v.hair;c.beginPath();c.arc(0,-26,6.800,Math.PI*.95,Math.PI*2.050);c.fill();const e=v.dir<0?-1.500:1.500;ell(c,e-2.200,-24,.95,1.200,'#2a1c18');ell(c,e+2.200,-24,.95,1.200,'#2a1c18');
  if(v.vip){c.fillStyle='#2c211d';c.fillRect(-9,-32,18,3);c.fillRect(-6,-43,12,12);c.fillStyle='#ffc62e';c.fillRect(-6,-34,12,2.500)}
  c.restore();
  if((v.on||v.vip)&&!photo)bubble(c,x,y-46*v.s+(CALM?0:Math.sin(T*3+v.ph)*2),v.vip?'coin':'heart',v.vip?15:10,v.vip);
}
/* ---------- Bulles à toucher ---------- */
function bubble(c,x,y,icon,r=17,hot=false){
  c.beginPath();c.moveTo(x-r*.35,y+r*.8);c.lineTo(x,y+r*1.450);c.lineTo(x+r*.35,y+r*.8);c.fillStyle=hot?'#ffe48e':'#fff';c.fill();
  ell(c,x,y,r+2.500,r+2.500,'#7c472455');ell(c,x,y,r,r,hot?'#ffe48e':'#fff');ICON[icon](c,x,y,r*.6);
}
/* Quelle bulle montrer sur un bâtiment ? */
function bubbleOf(b){
  if(slot<0||!b.l||pl||photo)return null;
  if(b.t==='clinique')return patients().length?'care':null;
  const cap=capOf(b);
  if(b.t==='accueil'&&S.vip&&VIPS[S.vip.k].c(S.vip)>=S.vip.m)return'chest';
  if(b.t==='jardin')return b.st>=Math.min(12,cap*.3)?'food':null;
  if(b.t==='hq'||b.t==='accueil')return b.st>=Math.max(20,cap*.3)?'coin':null;
  if(isEnc(b.t)&&inside(b).length){if(b.st>=Math.max(20,Math.min(cap*.2,rate(b)*.6)))return'coin';if(b.fed<Date.now())return'bowl';if(propre(b)<.3)return'broom'}
  return null;
}
const bubblePos=b=>{const s=B[b.t].s,[x,y]=P(b.x+s/2,b.y+s/2);return[x,y-({hq:150,clinique:112,silo:120,jardin:52,accueil:118,atelier:112,garage:108}[b.t]||74)]};

/* ---------- Animaux dans leur enclos : ils marchent, dorment, jouent et se baignent ---------- */
const BATH={foret:[2.150,1],savane:[1.050,2.150],banquise:[1.950,1.200],jungle:[1.900,.9],ferme:[2.050,1.150],volcan:[1.950,1.100],lagon:[1.550,1.550],marais:[1.700,1.500],ocean:[1.550,1.550]};
function newMood(a,p){
  const n=night()>.5,doze=NOCT.includes(a.sp)?!n:n,r=Math.random();
  if(slot>=0&&a.bo>Date.now()){p.act=r<.5?'jeu':'';return}
  if(r<(doze?.72:.1)){p.act='dodo';p.w=rnd(12,26);return}
  if(r<(doze?.78:.27)){p.act='jeu';p.w=rnd(6,10);return}
  if(r<(doze?.82:.42)){p.act='va';const q=BATH[AN[a.sp].b];p.tx=clamp(q[0]+rnd(-.15,.15),.8,2.600);p.ty=clamp(q[1]+rnd(-.15,.15),.8,2.600);p.w=0;return}
  p.act='';
}
function petPos(a,dt){
  let p=pets.get(a.id);if(!p){p={x:rnd(1,2.500),y:rnd(1,2.500),w:rnd(0,4),ph:rnd(0,9),hop:0};p.tx=p.x;p.ty=p.y;pets.set(a.id,p)}
  if(p.w>0){p.w-=dt;p.hop=p.act==='jeu'&&!CALM?Math.abs(Math.sin(T*6+p.ph))*7:0;if(p.w<=0)p.act=''}else{const dx=p.tx-p.x,dy=p.ty-p.y,d=Math.hypot(dx,dy),s=dt*.35;if(d<s+.01){if(p.act==='va'){p.act='bain';p.w=rnd(8,15)}else{p.w=rnd(1.500,6);p.act='';if(dt)newMood(a,p)}if(p.act!=='va'){p.tx=rnd(.95,2.550);p.ty=rnd(.95,2.550)}}else{p.x+=dx/d*s;p.y+=dy/d*s;p.flip=dx-dy<0;p.hop=CALM?0:Math.abs(Math.sin(T*8+p.ph))*4}}
  if(p.joy>0){p.joy-=dt;p.hop=Math.abs(Math.sin(p.joy*9))*14}
  return p;
}
function drawBuilding(c,b,dt,ox=b.x,oy=b.y){
  const s=B[b.t].s,[x,y]=P(ox,oy);
  if(!b.l){ // chantier d'un nouveau bâtiment
    poly(c,[P(ox+.06,oy+.06),P(ox+s-.06,oy+.06),P(ox+s-.06,oy+s-.06),P(ox+.06,oy+s-.06)],'#b98a5a');
    c.save();c.translate(x,y);box(c,s*.3,s*.3,s*.4,s*.4,0,16,'#e8bd85','#cf9a5b','#a87338');scaffold(c,s,30);c.restore();return}
  drawSprite(c,b.t,b.l,x,y,0,b.sk,b.f);
  if(isEnc(b.t)){
    const dirt=1-propre(b);for(let i=0;i<Math.floor(dirt*9);i++){const[u,v]=P(ox+.8+(i*.73)%1.900,oy+.9+(i*1.170)%1.800);ell(c,u,v,6,3,'#7a5230b0');ell(c,u+6,v+2,4,2,'#a8762fb0',.5)}
    const list=S.a.filter(a=>a.e===b.id).map(a=>[a,petPos(a,dt)]).sort((p,q)=>p[1].x+p[1].y-q[1].x-q[1].y);
    for(const[a,p]of list){const[u,v]=P(ox+p.x,oy+p.y);const kid=a.ne?.62+.3*clamp((Date.now()-a.ne)/GROW,0,1):1,z=artOf(a.sp,a.ra).s*kid;p.sx=u;p.sy=v;p.z=z;ell(c,u,v,17*z,7*z,'#00000026');
      if(p.act==='jeu'&&!CALM){const k=Math.sin(T*3+p.ph);ell(c,u+k*30,v+8,6,2.500,'#00000026');const h=Math.abs(Math.sin(T*6+p.ph))*22;ell(c,u+k*30,v+2-h,7,7,'#ff5f7e');ell(c,u+k*30-2,v-h,2.500,2.500,'#ffffffb0')}
      if(b.t==='lagon'||b.t==='marais'||b.t==='ocean'){c.strokeStyle='#ffffff90';c.lineWidth=2;c.beginPath();c.ellipse(u,v,21,8,0,0,7);c.stroke()}const zz=p.act==='dodo';drawAnimal(c,a.sp,u,v,.56*kid,zz?T*.4:T+p.ph,{flip:p.flip,hop:p.hop,ra:a.ra,cos:a.cos,zz,px:cam.z*dpr});
      if(p.act==='bain'){ell(c,u,v+1,22*z,8*z,'#8fdcf0b0');c.strokeStyle='#ffffffc0';c.lineWidth=2;for(let i=0;i<2;i++){const k=CALM?.5:(T*.7+i*.5+p.ph)%1;c.globalAlpha=1-k;c.beginPath();c.ellipse(u,v,(14+k*18)*z,(5+k*7)*z,0,0,7);c.stroke()}c.globalAlpha=1;if(!CALM)for(let i=0;i<3;i++){const k=(T*1.100+i/3+p.ph)%1;ell(c,u+(i-1)*22*z*k,v-Math.sin(k*3.140)*26,2.500,3,'#c9f1fb')}}
      if(zz){c.font='900 15px '+FONT;c.textAlign='center';c.lineJoin='round';for(let i=0;i<2;i++){const k=CALM?.4+i*.3:(T*.35+i*.5+p.ph)%1;c.globalAlpha=Math.sin(k*3.140);c.lineWidth=4;c.strokeStyle='#4b5a9a';c.strokeText('z',u+14*z+k*12,v-52*z-k*24);c.fillStyle='#fff';c.fillText('z',u+14*z+k*12,v-52*z-k*24)}c.globalAlpha=1}if(a.bo>Date.now()&&!CALM)for(let i=0;i<3;i++){const k=(T*.6+i/3)%1;c.globalAlpha=1-k;ell(c,u+Math.sin(i*2.400+T)*20,v-10-k*50,2.800,2.800,'#ffe05a');c.globalAlpha=1}if(p.joy>0)ICON.heart(c,u,v-62-(1.200-p.joy)*14,7)}
    drawSprite(c,b.t,b.l,x,y,1,b.sk,b.f);
  }
  if(b.up){c.save();c.translate(x,y);scaffold(c,s,isEnc(b.t)?34:58);c.restore()}
}
function scaffold(c,s,h){c.lineCap='round';const L=(a,b)=>{c.beginPath();c.moveTo(...a);c.lineTo(...b);c.strokeStyle='#8b5429';c.lineWidth=5;c.stroke();c.strokeStyle='#e0a862';c.lineWidth=2.600;c.stroke()};
  const k=.08,e=s-.08;for(const[x,y]of[[k,e],[s/2,e],[e,e],[e,s/2],[e,k]])L(P(x,y),P(x,y,h));for(const z of[h*.5,h]){L(P(k,e,z),P(e,e,z));L(P(e,e,z),P(e,k,z))}L(P(k,e),P(s/2,e,h*.5));L(P(e,e,h*.5),P(e,s/2,h))}
function progress(c,b,now){
  const s=B[b.t].s,[x,y0]=P(b.x+s/2,b.y+s/2),y=y0-(b.l&&!isEnc(b.t)?s*36+20:58),k=clamp(1-(b.up.end-now)/b.up.dur,0,1),left=Math.max(0,Math.ceil((b.up.end-now)/1e3));
  c.fillStyle='#4a2c1a';rrect(c,x-42,y-9,84,18,9);c.fill();c.fillStyle='#ffc93c';rrect(c,x-39,y-6,Math.max(12,78*k),12,6);c.fill();
  c.font='800 15px '+FONT;c.textAlign='center';c.lineWidth=4;c.lineJoin='round';c.strokeStyle='#4a2c1a';c.strokeText(left+' s',x,y-14);c.fillStyle='#fff';c.fillText(left+' s',x,y-14);
}

/* ---------- Particules ---------- */
function floatText(x,y,txt,col='#fff'){parts.push({k:'t',x,y,txt,col,t:0,d:1.400})}
function fly(icon,wx,wy,target,n){
  if(CALM)return;const[x,y]=toScreen(wx,wy),r=$(target).getBoundingClientRect();
  for(let i=0;i<n;i++)parts.push({k:'f',icon,x0:x+rnd(-18,18),y0:y+rnd(-14,14),x1:r.left+22,y1:r.top+20,cx:x+rnd(-120,120),cy:y-rnd(30,130),t:-i*.05,d:.75});
}
function puff(x,y,cols=['#fff','#ffe48e','#ffc93c']){if(!CALM)for(let i=0;i<22;i++){const a=rnd(0,6.300),v=rnd(40,150);parts.push({k:'p',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.7-50,col:pick(cols),r:rnd(3,7),t:0,d:rnd(.5,1)})}}

/* ---------- Image par image ---------- */
let lastF=0,fr0=0;
function frame(ts){
  requestAnimationFrame(frame);
  if((modalKind||!$('tourne').hidden)&&++fr0%4)return;   // la carte se repose derrière une fenêtre
  const dt=Math.min(.05,(ts-lastF)/1e3||0);lastF=ts;T+=dt;
  if(!S)return;if(!modalKind)pace(Math.min(.25,dt||0));if(glide){const k=Math.min(1,dt*7);cam.x+=(glide.x-cam.x)*k;cam.y+=(glide.y-cam.y)*k;if(Math.hypot(glide.x-cam.x,glide.y-cam.y)<1)glide=null}
  updateVisitors(dt);const now=Date.now(),c=W;
  c.setTransform(dpr,0,0,dpr,0,0);const g=c.createLinearGradient(0,0,0,vh);g.addColorStop(0,'#5cccd8');g.addColorStop(1,'#249fb6');c.fillStyle=g;c.fillRect(0,0,vw,vh);
  if(slot<0&&!visit){cam.x=CALM?0:Math.sin(T*.1)*90}
  view=[...toWorld(0,0),...toWorld(vw,vh)];const sky=night();
  c.translate(vw/2,vh/2);c.scale(cam.z,cam.z);c.translate(-cam.x,-cam.y);
  // vaguelettes
  const rs=seeded(5);c.strokeStyle='#ffffff55';c.lineWidth=3;c.lineCap='round';
  for(let i=0;i<46;i++){const x=rs()*3400-1700,y=rs()*2000-660,k=CALM?0:Math.sin(T*.9+i)*8;if(x<view[0]-40||x>view[2]+10||y<view[1]-10||y>view[3]+10)continue;c.beginPath();c.moveTo(x+k,y);c.quadraticCurveTo(x+k+11,y-6,x+k+22,y);c.stroke()}
  c.drawImage(groundCv,WX,WY,WW,WH);
  if(pl){c.strokeStyle='#ffffff66';c.lineWidth=1.200;c.beginPath();for(let i=0;i<=N;i++){c.moveTo(...P(i,0));c.lineTo(...P(i,N));c.moveTo(...P(0,i));c.lineTo(...P(N,i))}c.stroke()}
  // chemins au sol, puis objets triés par profondeur
  for(const b of S.b)if(b.t==='chemin'&&seen(b))drawSprite(c,'chemin',1,...P(b.x,b.y));
  const moving=pl&&pl.id, L=[];
  for(const b of S.b)if(b.t!=='chemin'&&b.id!==moving&&seen(b))L.push([b.x+b.y+B[b.t].s,b,0]);
  if(slot>=0)for(const t of tokens)L.push([t.x+t.y+1,t,2]);
  for(const v of vis)L.push([v.x+v.y,v,1]);
  L.sort((a,b)=>a[0]-b[0]);
  for(const[,o,k]of L){
    if(k===2)drawToken(c,o,dt);else if(k)drawVisitor(c,o);
    else{if(sel===o.id){const s=B[o.t].s,e=.06+(CALM?0:Math.sin(T*4)*.04);poly(c,[P(o.x-e,o.y-e),P(o.x+s+e,o.y-e),P(o.x+s+e,o.y+s+e),P(o.x-e,o.y+s+e)],'#ffffff55','#fff',4)}drawBuilding(c,o,dt)}
  }
  drawNight(c,sky);
  for(const b of S.b){if(b.up&&b.id!==moving)progress(c,b,now);const k=bubbleOf(b);if(k&&!b.up){const[x,y]=bubblePos(b),full=k==='chest'||(k==='coin'||k==='food')&&b.st>=capOf(b);bubble(c,x,y+(CALM?0:Math.sin(T*3+b.id)*3),k,19,full)}}
  if(pl&&!pl.paint){
    const s=B[pl.t].s,q=[P(pl.x,pl.y),P(pl.x+s,pl.y),P(pl.x+s,pl.y+s),P(pl.x,pl.y+s)];poly(c,q,pl.ok?'#5fe04e88':'#ff4a3a88',pl.ok?'#fff':'#ffd0c8',3);
    c.globalAlpha=.85;if(pl.id)drawBuilding(c,{...byId(pl.id),up:null},dt,pl.x,pl.y);else{drawSprite(c,pl.t,1,...P(pl.x,pl.y));if(isEnc(pl.t))drawSprite(c,pl.t,1,...P(pl.x,pl.y),1)}c.globalAlpha=1;
  }
  // montgolfière cadeau
  if(balloon){balloon.x+=dt*42;const x=balloon.x,y=balloon.y+(CALM?0:Math.sin(T)*8);if(x>900)balloon=null;else{ell(c,x+40,y+190,26,9,'#1f4a1a33');for(const[r,f]of[[34,'#ff7350'],[22,'#ffc93c'],[9,'#ff7350']])ell(c,x,y,r,38,f);ell(c,x-13,y-16,8,11,'#ffffff55');c.strokeStyle='#7c4724';c.lineWidth=2;c.beginPath();c.moveTo(x-16,y+33);c.lineTo(x-9,y+56);c.moveTo(x+16,y+33);c.lineTo(x+9,y+56);c.stroke();c.fillStyle='#d8574a';c.fillRect(x-12,y+54,24,19);c.fillStyle='#ffe48e';c.fillRect(x-2.500,y+54,5,19);c.fillRect(x-12,y+60,24,4)}}
  // textes flottants et poussière (repère du monde)
  for(const p of parts){p.t+=dt;if(p.k==='t'){c.globalAlpha=clamp((p.d-p.t)*2,0,1);c.font='900 22px '+FONT;c.textAlign='center';c.lineWidth=5;c.lineJoin='round';c.strokeStyle='#4a2c1a';c.strokeText(p.txt,p.x,p.y-p.t*38);c.fillStyle=p.col;c.fillText(p.txt,p.x,p.y-p.t*38);c.globalAlpha=1}
    if(p.k==='p'){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=170*dt;ell(c,p.x,p.y,p.r*(1-p.t/p.d*.9),p.r*(1-p.t/p.d*.9),p.col)}}
  // repère de l'écran : pluie et pièces volantes
  c.setTransform(dpr,0,0,dpr,0,0);
  drawWeather(c);drawStars(c,dt);if(photo)drawStickers(c);
  for(const p of parts)if(p.k==='f'&&p.t>0){const k=Math.min(1,p.t/p.d)**1.500,m=1-k;ICON[p.icon](c,m*m*p.x0+2*m*k*p.cx+k*k*p.x1,m*m*p.y0+2*m*k*p.cy+k*k*p.y1,11)}
  parts=parts.filter(p=>p.t<p.d);
}
const FONT=getComputedStyle(document.body).fontFamily;
