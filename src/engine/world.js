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
const pops=new Map();               // rebond des bâtiments touchés : id → instant
const bounce=id=>{const t=pops.get(id);if(t==null||CALM)return 0;const k=T-t;if(k>.5){pops.delete(id);return 0}return Math.sin(k*19)*Math.exp(-k*8)*.13};
let vel=null,zGoal=null;            // élan de la carte, zoom qui glisse vers son but
function moveCam(dt){
  if(vel){cam.x+=vel.x*dt;cam.y+=vel.y*dt;const k=Math.exp(-dt*4.200);vel.x*=k;vel.y*=k;clampCam();if(Math.hypot(vel.x,vel.y)*cam.z<9)vel=null}
  if(zGoal){const[a,b]=toWorld(zGoal.x,zGoal.y),k=Math.min(1,dt*13);cam.z+=(zGoal.z-cam.z)*k;const[c,d]=toWorld(zGoal.x,zGoal.y);cam.x+=a-c;cam.y+=b-d;const done=Math.abs(zGoal.z-cam.z)<.002;clampCam();if(done)zGoal=null}
}
const pets=new Map();               // positions animées des animaux
let T=0;                            // temps d'animation

let sharp=2, slowT=0, slowN=0;     // la netteté baisse toute seule si le téléphone peine
function pace(dt){slowT+=dt;slowN++;if(slowT>2.500){if(slowN/slowT<40&&sharp>1&&!document.hidden){sharp=Math.max(1,sharp-.35);resize()}slowT=slowN=0}}
function resize(){dpr=Math.min(sharp,devicePixelRatio||1);vw=innerWidth;vh=innerHeight;world.width=vw*dpr;world.height=vh*dpr;clampCam();if(slot<0&&!visit&&S)titleCam()}
const titleCam=()=>{cam.z=clamp(Math.max(vw/1500,vh/760),.6,2);cam.y=N*TH};
/* Zone visible, pour ne dessiner que ce qui est à l'écran */
let view=[0,0,0,0];
const seen=b=>{const s=B[b.t].s,x=(b.x-b.y)*TW,y=(b.x+b.y)*TH;return x+s*TW+40>view[0]&&x-s*TW-40<view[2]&&y+s*2*TH+30>view[1]&&y-190<view[3]};
/* Dézoom maximal : toute l’île tient à l’écran */
const zMin=()=>clamp(Math.min(vw/(N*TW*2+560),vh/(N*TH*2+430)),.16,.8);
function clampCam(){cam.z=clamp(cam.z,zMin(),2.200);const k=clamp((cam.z-zMin())/.22,0,1),m=(N*TW+32)*k,h=N*TH;cam.x=clamp(cam.x,-m,m);cam.y=clamp(cam.y,h-(h+40)*k,h+(h+322)*k)}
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
  const one=o=>{const v={x:p[0]+.5,y:p[1]+.5,tx:p[0],ty:p[1],px:-1,py:-1,skin:pick(SKIN),shirt:pick(SHIRT),hair:pick(HAIR),cut:Math.floor(rnd(0,4)),hat:Math.random()<.2?pick(SHIRT):'',s:1,vip:0,ph:rnd(0,9),tip:rnd(6,30),on:0,ttl:rnd(90,220),age:0,wait:0,acc:'',want:'',...o};vis.push(v);return v};
  if(vip){one({vip,s:1.200,ttl:45,hat:''});return}
  const r=Math.random(),want=slot>=0&&HQ()>=2&&Math.random()<.45?pick(Object.keys(SHOPS)):'';
  if(r<.42){ // une famille : un parent et un à trois enfants, parfois une poussette
    const a=one({acc:Math.random()<.3?'poussette':'',want}),n=Math.floor(rnd(1,3.500));let l=a;
    for(let i=0;i<n;i++)l=one({lead:l,skin:a.skin,hair:Math.random()<.6?a.hair:pick(HAIR),s:rnd(.6,.78),ttl:a.ttl,acc:Math.random()<.3?'ballon':'',tip:1e9});
  }else one({s:r<.55?.74:r<.65?.94:1,acc:r>.92?'canne':r>.85?'sac':'',hair:r>.92?'#d9d6d0':pick(HAIR),want});
}
/* Un visiteur content achète en passant devant la boutique */
function shopVisit(v){
  const b=S.b.find(b=>b.t===v.want&&b.l&&!b.up);if(!b)return null;const s=B[b.t].s,d=Math.hypot(b.x+s/2-v.x,b.y+s/2-v.y);
  if(d<1.950){const n=SHOP_RATE[b.l-1]*.35;b.st=Math.max(b.st,Math.min(SHOP_CAP[b.l-1],b.st+n));S.st.ventes++;v.acc=SHOPS[v.want].acc;v.want='';v.wait=1.500;v.tip=Math.min(v.tip,4);const[x,y]=P(v.x,v.y);floatText(x,y-50,'Merci !','#ffe27a');for(const k of vis)if(k.lead===v&&!k.acc)k.acc=v.acc==='sac'?'':v.acc}
  return b;
}
/* ---------- Mer et ciel vivants : écume, voilier, dauphin, nuages, mouettes ---------- */
let foam=null,foamN=0;
function drawSea(c){
  if(foamN!==N){foamN=N;foam=new Path2D();for(let i=0;i<=120;i++){const t=i/120*Math.PI*2,k=Math.pow(Math.abs(Math.cos(t))**3.400+Math.abs(Math.sin(t))**3.400,-1/3.400),r=(11.150+(N-16)/2+Math.sin(t*5+1)*.22+Math.sin(t*9)*.13)*k,[x,y]=P(N/2+Math.cos(t)*r,N/2+Math.sin(t)*r);i?foam.lineTo(x,y+12-N*TH):foam.moveTo(x,y+12-N*TH)}foam.closePath()}
  if(CALM)return;
  for(let i=0;i<2;i++){const k=(T*.11+i*.5)%1;c.save();c.translate(0,N*TH);c.scale(1.130-k*.130,1.130-k*.130);c.globalAlpha=Math.sin(k*3.1416)*.55;c.strokeStyle='#ffffff';c.lineWidth=5;c.stroke(foam);c.restore()}c.globalAlpha=1;
  const a=T*.035,R=N*TW*1.330,bx=Math.cos(a)*R,by=N*TH+Math.sin(a)*R*.56,dir=-Math.sin(a)<0?-1:1;
  c.save();c.translate(bx,by+Math.sin(T*1.400)*2);c.scale(dir,1);c.rotate(Math.sin(T*1.100)*.04);ell(c,0,4,34,7,'#ffffff70');poly(c,[[-27,-9],[29,-9],[19,5],[-19,5]],'#e8604a','#7c4724',2);c.fillStyle='#fff';c.fillRect(-25,-8,52,3);c.fillStyle='#7c4724';c.fillRect(-2,-60,3.500,52);poly(c,[[3,-58],[28,-16],[3,-16]],'#fff6e0','#c9a36a',1.500);poly(c,[[-4,-52],[-22,-16],[-4,-16]],'#ffc93c','#c98310',1.500);c.restore();
  const j=(T%11)/1.600;if(j<1){const s=Math.floor(T/11)%4,x=[-1,1,-.8,.9][s]*N*TW*1.120+j*80,y=N*TH*[.5,.45,1.550,1.600][s]-Math.sin(j*3.1416)*46;c.save();c.translate(x,y);c.rotate((j-.5)*1.500);c.drawImage(animalSprite('dauphin',false,0,'',0,1+Math.floor(T*6)%4),-34,-52,68,70);c.restore();ell(c,x,N*TH*[.5,.45,1.550,1.600][s]+8,24*(1-Math.sin(j*3.1416)*.6),7,'#ffffff80')}
}
function drawSky(c){
  if(CALM||cam.z>1.400)return;const W2=N*TW*3.200;
  for(let i=0;i<4;i++){const x=((i*733+T*(9+i*2))%W2)-W2/2,y=N*TH*(.3+i*.5),s=1+i%2*.4;for(const[a,b,r]of[[0,0,80],[70,8,60],[-66,10,54]])ell(c,x+a*s,y+b*s,r*s,r*.42*s,'#0c4a3a12')}
  c.strokeStyle='#ffffff';c.lineCap='round';c.lineWidth=2.600;for(let i=0;i<5;i++){const q=T*.12+i*.090,x=Math.cos(q)*N*TW*1.050+i*26,y=N*TH*.8+Math.sin(q*1.300)*N*TH*.6-150+i%2*16,f=Math.sin(T*6+i)*5;c.beginPath();c.moveTo(x-10,y-f);c.quadraticCurveTo(x-4,y-4,x,y);c.quadraticCurveTo(x+4,y-4,x+10,y-f);c.stroke()}
}
function updateVisitors(dt){
  const want=slot<0?14:Math.min(18,3+S.a.filter(a=>a.e).length+lvlOf('accueil'));
  if(vis.filter(v=>!v.vip).length<want&&Math.random()<dt*(slot<0?9:1.200))spawnVisitor(false);
  if(slot>=0&&S.hero.masc&&!vis.some(v=>v.masc)){spawnVisitor(false);const v=vis[vis.length-1];if(v)Object.assign(v,{masc:1,ttl:1e9,lead:null,want:''})}
  if(slot>=0&&S.hero.soin&&!vis.some(v=>v.soin)){spawnVisitor(false);const v=vis[vis.length-1];if(v)Object.assign(v,{soin:1,ttl:1e9,lead:null,want:'',acc:'',s:1,skin:'#8d5a3a',hair:'#2c211d',shirt:'#ffd65a',hat:'#5fb536',tip:1e9})}
  for(const v of vis){
    v.age+=dt;if(v.masc){v.tip=9;}if(v.joy>0)v.joy-=dt;v.tip-=dt;if(!v.vip&&!v.on&&v.tip<0&&slot>=0)v.on=1;
    if(v.lead){const l=v.lead;if(l.age>=l.ttl)v.age=Math.max(v.age,v.ttl-.4);const dx=l.x-v.x,dy=l.y-v.y,d=Math.hypot(dx,dy),q=.36+.08*(v.s<.68);v.idle=d<=q+.02;if(!v.idle){const s=Math.min(d-q,dt*1.050);v.x+=dx/d*s;v.y+=dy/d*s;v.dir=dx-dy;v.up=dx+dy<0}continue}
    if(v.wait>0){v.wait-=dt;continue}
    const gx=v.tx+.5,gy=v.ty+.5,dx=gx-v.x,dy=gy-v.y,d=Math.hypot(dx,dy),st=dt*.75;
    if(!free(Math.floor(v.x),Math.floor(v.y))){v.age=1e9;continue}   // un bâtiment vient d'être posé ici
    if(d<st+.01){
      v.x=gx;v.y=gy;const o=[[1,0],[-1,0],[0,1],[0,-1]].map(([a,b])=>[v.tx+a,v.ty+b]).filter(([a,b])=>free(a,b));
      let k=o.filter(([a,b])=>a!==v.px||b!==v.py);if(!k.length)k=o;const road=k.filter(([a,b])=>occ[a][b]),goal=v.want?shopVisit(v):null;
      v.px=v.tx;v.py=v.ty;if(goal&&k.length&&Math.random()<.75){const h=([a,b])=>Math.abs(a-goal.x-.5)+Math.abs(b-goal.y-.5);[v.tx,v.ty]=k.reduce((m,q)=>h(q)<h(m)?q:m)}else if(k.length)[v.tx,v.ty]=road.length&&Math.random()<.8?pick(road):pick(k);if(Math.random()<.22)v.wait=rnd(1,4);
    }else{v.x+=dx/d*st;v.y+=dy/d*st;v.dir=dx-dy;v.up=dx+dy<0}
  }
  vis=vis.filter(v=>v.age<v.ttl);
}
function drawVisitor(c,v){
  if(v.masc){const[x,y]=P(v.x,v.y),mv=v.wait<=0&&!CALM;ell(c,x,y,13,5,'#1f4a1a40');drawAnimal(c,S.av,x,y,.42,T,{flip:v.dir<0,hop:mv?Math.abs(Math.sin(T*8))*4:0,cos:'echarpe'});if(v.joy>0)ICON.heart(c,x,y-50,6);return}
  const[x,y]=P(v.x,v.y),mv=v.wait<=0&&!v.idle&&!CALM,b=mv?Math.abs(Math.sin(T*7+v.ph))*2.500:0,l=mv?Math.sin(T*7+v.ph)*3:0,f=Math.min(1,v.age*2,(v.ttl-v.age)*2);
  c.save();c.globalAlpha=clamp(f,0,1);c.translate(x,y);ell(c,1,0,8*v.s,3.500*v.s,'#1f4a1a44');c.scale(v.s,v.s);
  const sd=v.dir<0?-1:1;
  if(v.acc==='poussette'){c.save();c.translate(sd*17,0);c.scale(sd,1);c.strokeStyle='#5a5560';c.lineWidth=1.800;c.beginPath();c.moveTo(-13,-15);c.lineTo(-6,-9);c.lineTo(6,-3);c.moveTo(6,-9);c.lineTo(-6,-3);c.stroke();ell(c,-6,-2.500,3,3,'#3d3a44');ell(c,7,-2.500,3,3,'#3d3a44');ell(c,1,-13,5,5,v.skin);c.beginPath();c.arc(0,-11,9.500,0,Math.PI);c.fillStyle='#ff8fb0';c.fill();c.beginPath();c.arc(0,-11,9.500,Math.PI,Math.PI*1.600);c.lineTo(0,-11);c.fillStyle='#e0709a';c.fill();c.restore()}
  if(v.acc==='ballon'){curve(c,[sd*7,-14,sd*12,-28,sd*9,-42],'#ffffffd0',1.200);ell(c,sd*9,-49,7,8.500,v.hair==='#a33d1f'?'#3d9ed1':'#ff5f7e');ell(c,sd*9-2,-52,2,2.800,'#ffffff80')}
  c.fillStyle='#4a5a78';c.fillRect(-4+l*.4,-8,3.500,8);c.fillRect(.8-l*.4,-8,3.500,8);c.translate(0,-b);
  c.fillStyle=v.vip?'#5b379a':v.shirt;rrect(c,-6,-20,12,14,5);c.fill();if(v.cut===2&&!v.vip&&!v.soin)poly(c,[[-6,-12],[6,-12],[8.500,-4],[-8.500,-4]],v.shirt);
  const hand=sd*8.500;c.strokeStyle=v.skin;c.lineWidth=3;c.lineCap='round';c.beginPath();c.moveTo(-6,-16);c.lineTo(-8,-9+l*.5);c.moveTo(6,-16);c.lineTo(8,-9-l*.5);c.stroke();
  if(v.acc==='glace')ICON.glace(c,hand,-17,5);if(v.acc==='sac'){c.fillStyle='#ff9a5c';rrect(c,hand-4,-9,8,8,2);c.fill()}if(v.acc==='canne'){c.strokeStyle='#7c4724';c.lineWidth=1.800;c.beginPath();c.moveTo(hand+1,-12);c.lineTo(hand+2,b);c.stroke()}
  if(v.cut===1)ell(c,-sd*5,-19,4,7,v.hair);if(v.cut===2){ell(c,-6.500,-21,2.600,6,v.hair);ell(c,6.500,-21,2.600,6,v.hair)}if(v.cut===3)ell(c,0,-33,3.500,3.500,v.hair);
  ell(c,0,-25,6.500,6.500,v.skin);
  c.fillStyle=v.hair;c.beginPath();c.arc(0,-26,6.800,Math.PI*.95,Math.PI*2.050);c.fill();if(v.hat){c.fillStyle=v.hat;c.beginPath();c.arc(0,-28,6.500,Math.PI,0);c.fill();c.fillRect(sd>0?0:-10,-29,10,2.200)}if(v.up)ell(c,0,-25.500,6.600,6.400,v.hair);else{const e=v.dir<0?-1.500:1.500;ell(c,e-2.200,-24,.95,1.200,'#2a1c18');ell(c,e+2.200,-24,.95,1.200,'#2a1c18')}
  if(v.vip){c.fillStyle='#2c211d';c.fillRect(-9,-32,18,3);c.fillRect(-6,-43,12,12);c.fillStyle='#ffc62e';c.fillRect(-6,-34,12,2.500)}
  c.restore();
  if((v.on||v.vip)&&!photo)bubble(c,x,y-46*v.s+(CALM?0:Math.sin(T*3+v.ph)*2),v.vip?'coin':'heart',v.vip?15:10,v.vip);
  else if(v.want&&!photo&&(v.age+v.ph)%14<7)bubble(c,x,y-46*v.s,SHOPS[v.want].ic,9);
  if(v.soin&&v.joy>0)ICON.heart(c,x,y-48,6);
}
/* ---------- Bulles à toucher ---------- */
function bubble(c,x,y,icon,r=17,hot=false){
  c.beginPath();c.moveTo(x-r*.35,y+r*.8);c.lineTo(x,y+r*1.450);c.lineTo(x+r*.35,y+r*.8);c.fillStyle=hot?'#ffe48e':'#fff';c.fill();
  ell(c,x,y,r+2.500,r+2.500,'#7c472455');ell(c,x,y,r,r,hot?'#ffe48e':'#fff');ICON[icon](c,x,y,r*.6);
}
/* Flèche verte : ce bâtiment peut être amélioré maintenant */
const canUp=b=>!isDec(b.t)&&b.l&&!b.up&&!!upCost(b)&&upgradeWhy(b)==='';
function upArrow(c,x,y){
  const r=13;ell(c,x,y+1.500,r+3,r+3,'#0003');ell(c,x,y,r+2.500,r+2.500,'#fff');ell(c,x,y,r,r,'#4fae2c');ell(c,x,y-4,r*.75,r*.45,'#ffffff40');
  poly(c,[[x,y-8.500],[x+8,y],[x+3.500,y],[x+3.500,y+7.500],[x-3.500,y+7.500],[x-3.500,y],[x-8,y]],'#fff');
}
/* Quelle bulle montrer sur un bâtiment ? */
function bubbleOf(b){
  if(slot<0||!b.l||pl||photo)return null;
  if(b.t==='clinique')return patients().length?'care':null;
  const cap=capOf(b);
  if(b.t==='accueil'&&S.vip&&VIPS[S.vip.k].c(S.vip)>=S.vip.m)return'chest';
  if(b.t==='jardin')return b.st>=Math.min(12,cap*.3)?'food':null;
  if(b.t==='hq'||b.t==='accueil'||isShop(b.t))return b.st>=Math.max(20,cap*.3)?'coin':null;
  if(isEnc(b.t)&&inside(b).length){if(b.st>=Math.max(20,Math.min(cap*.2,rate(b)*.6)))return'coin';if(b.fed<Date.now())return'bowl';if(propre(b)<.3)return'broom'}
  return null;
}
const bubblePos=b=>{const s=B[b.t].s,[x,y]=P(b.x+s/2,b.y+s/2);return[x,y-({hq:150,clinique:112,silo:120,jardin:52,accueil:118,atelier:112,garage:108,glacier:118,souvenirs:122,resto:118}[b.t]||74)]};

/* ---------- Animaux dans leur enclos : ils marchent, dorment, jouent et se baignent ---------- */
const BATH={foret:[2.150,1],savane:[1.050,2.150],banquise:[1.950,1.200],jungle:[1.900,.9],ferme:[2.050,1.150],volcan:[1.950,1.100],lagon:[1.550,1.550],marais:[1.700,1.500],ocean:[1.550,1.550],montagne:[1.950,1.150],voliere:[2,1.100],nocturne:[1.900,1.100],legende:[1.950,1.150]};
/* Eau vivante : reflets qui glissent et ronds dans l'eau */
const POND={foret:26,savane:28,lagon:104,banquise:46,marais:80,jungle:30,ocean:92,volcan:34,montagne:32,voliere:28,nocturne:32,legende:34};
function drawWater(c,t,ox,oy){
  const R=POND[t];if(!R||CALM)return;const q=t==='lagon'||t==='marais'||t==='ocean'?[t==='marais'?1.700:1.550,t==='marais'?1.500:1.550]:BATH[t],[x,y]=P(ox+q[0],oy+q[1]);
  c.lineCap='round';c.lineWidth=2;c.strokeStyle='#ffffff';const n=R>60?6:3;
  for(let i=0;i<n;i++){const k=(T*.12+i/n)%1,a=i*2.400+ox,u=Math.cos(a)*R*.62+(k-.5)*R*.4,v=Math.sin(a)*R*.3;if(Math.hypot(u/R,v/R*2)>.86)continue;c.globalAlpha=Math.sin(k*3.1416)*.75;const w=5+R*.05;c.beginPath();c.moveTo(x+u-w,y+v);c.quadraticCurveTo(x+u,y+v-3,x+u+w,y+v);c.stroke()}
  const k=(T*.3+ox*.37)%1;c.globalAlpha=(1-k)*.5;c.beginPath();c.ellipse(x+R*.3,y+R*.1,k*R*.4,k*R*.2,0,0,7);c.stroke();c.globalAlpha=1;
}
/* Ombres : elles tournent et s'allongent avec le soleil, et changent de côté la nuit */
function sunShadow(){const t=slot<0||S.tu?.2:Date.now()%DAY/DAY,k=t<.65?t/.65:(t-.65)/.35;return[(k-.5)*-1.900,.12+Math.abs(k-.5)*.35,t<.65?.17:.1]}
const TALL={hq:78,clinique:50,garage:48,accueil:46,atelier:50,silo:62,glacier:50,souvenirs:50,resto:52,arbre:50,cerisier:50,fontaine:22,lampe:44,statue:46,sapinoel:60,manoir:50,trophee:36,parasol:44};
function castShadow(c,b,[u,v,al]){
  const h=TALL[b.t];if(!h||!b.l)return;const s=B[b.t].s,i=isDec(b.t)?.3:.2,q=[P(b.x+i,b.y+i),P(b.x+s-i,b.y+i),P(b.x+s-i,b.y+s-i),P(b.x+i,b.y+s-i)],dx=u*h,dy=v*h;
  c.fillStyle=`rgba(24,60,30,${al})`;c.beginPath();const a=dx>0?[q[0],q[1],[q[1][0]+dx,q[1][1]+dy],[q[2][0]+dx,q[2][1]+dy],q[2],q[3]]:[q[0],q[1],q[2],[q[2][0]+dx,q[2][1]+dy],[q[3][0]+dx,q[3][1]+dy],q[3]];a.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();c.fill();
}
/* Jouets posés dans l'enclos */
function drawToys(c,b,ox,oy){
  for(const k of b.j){
    if(k==='b'){const[x,y]=P(ox+2.250,oy+1.900);ell(c,x,y+1,12,5,'#00000025');ell(c,x,y-9,11,11,'#ff5f7e');c.save();c.beginPath();c.arc(x,y-9,11,0,7);c.clip();c.fillStyle='#ffe05a';c.fillRect(x-3.500,y-22,7,26);c.restore();ell(c,x-4,y-13,3,3,'#ffffff90')}
    if(k==='p'){const[x,y]=P(ox+1.050,oy+2.450);ell(c,x,y+1,27,13,'#2a7fc0');ell(c,x,y-4,27,13,'#58b6e3');ell(c,x,y-4,22,10,'#c4f0fb');if(!CALM)ell(c,x+Math.sin(T)*8,y-5,7,2,'#ffffffa0')}
    if(k==='a'){const[x,y]=P(ox+1.350,oy+.750);c.fillStyle='#8b5429';c.fillRect(x-4,y-44,8,44);c.fillStyle='#c98343';c.fillRect(x-22,y-30,26,6);c.fillRect(x-2,y-46,26,6);ell(c,x-16,y-31,8,3,'#6cc04d');ell(c,x+18,y-47,8,3,'#6cc04d')}
    if(k==='t'){const[x,y]=P(ox+.700,oy+1.950);ell(c,x,y+2,22,8,'#00000025');c.fillStyle='#ff9a3c';rrect(c,x-20,y-20,34,20,10);c.fill();c.fillStyle='#e07a1c';c.fillRect(x-10,y-20,4,20);c.fillRect(x+1,y-20,4,20);ell(c,x+14,y-10,8,10,'#7c4724')}
  }
}
function newMood(a,p){
  const n=night()>.5,doze=NOCT.includes(a.sp)?!n:n,r=Math.random();
  if(slot>=0&&a.bo>Date.now()){p.act=r<.5?'jeu':'';return}
  if(r<(doze?.72:.1)){p.act='dodo';p.w=rnd(12,26);return}
  if(r<(doze?.78:.27)){p.act='jeu';p.w=rnd(6,10);return}
  if(r<(doze?.82:.42)){p.act='va';const q=BATH[AN[a.sp].b];p.tx=clamp(q[0]+rnd(-.15,.15),.8,2.600);p.ty=clamp(q[1]+rnd(-.15,.15),.8,2.600);p.w=0;return}
  p.act='';
}
function petPos(a,dt){
  let p=pets.get(a.id);if(p)p.mv=0;if(!p){p={x:rnd(1,2.500),y:rnd(1,2.500),w:rnd(0,4),ph:rnd(0,9),hop:0};p.tx=p.x;p.ty=p.y;pets.set(a.id,p)}
  if(p.w>0){p.w-=dt;p.hop=p.act==='jeu'&&!CALM?Math.abs(Math.sin(T*6+p.ph))*7:0;if(p.w<=0)p.act=''}else{const dx=p.tx-p.x,dy=p.ty-p.y,d=Math.hypot(dx,dy),s=dt*.35;if(d<s+.01){if(p.act==='va'){p.act='bain';p.w=rnd(8,15)}else{p.w=rnd(1.500,6);p.act='';if(dt)newMood(a,p)}if(p.act!=='va'){p.tx=rnd(.95,2.550);p.ty=rnd(.95,2.550)}}else{p.x+=dx/d*s;p.y+=dy/d*s;p.flip=dx-dy<0;p.mv=1;p.dx=dx;p.dy=dy;p.hop=CALM?0:Math.abs(Math.sin(T*10+p.ph))*2}}
  if(p.joy>0){p.mv=0;p.joy-=dt;p.hop=Math.abs(Math.sin(p.joy*9))*14}
  return p;
}
function drawBuilding(c,b,dt,ox=b.x,oy=b.y){
  const pp=bounce(b.id);if(pp&&!c.pp){const s=B[b.t].s,[x,y]=P(ox+s/2,oy+s);c.save();c.pp=1;c.translate(x,y);c.scale(1-pp*.7,1+pp);c.translate(-x,-y);drawBuilding(c,b,dt,ox,oy);c.restore();c.pp=0;return}
  const s=B[b.t].s,[x,y]=P(ox,oy);
  if(!b.l){ // chantier d'un nouveau bâtiment
    poly(c,[P(ox+.06,oy+.06),P(ox+s-.06,oy+.06),P(ox+s-.06,oy+s-.06),P(ox+.06,oy+s-.06)],'#b98a5a');
    c.save();c.translate(x,y);box(c,s*.3,s*.3,s*.4,s*.4,0,16,'#e8bd85','#cf9a5b','#a87338');scaffold(c,s,30);c.restore();return}
  drawSprite(c,b.t,b.l,x,y,0,b.sk,b.f);
  if(isEnc(b.t)){
    drawWater(c,b.t,ox,oy);if(b.j)drawToys(c,b,ox,oy);
    const dirt=1-propre(b);for(let i=0;i<Math.floor(dirt*9);i++){const[u,v]=P(ox+.8+(i*.73)%1.900,oy+.9+(i*1.170)%1.800);ell(c,u,v,6,3,'#7a5230b0');ell(c,u+6,v+2,4,2,'#a8762fb0',.5)}
    const list=S.a.filter(a=>a.e===b.id).map(a=>[a,petPos(a,dt)]).sort((p,q)=>p[1].x+p[1].y-q[1].x-q[1].y);
    for(const[a,p]of list){const[u,v]=P(ox+p.x,oy+p.y);const kid=a.ne?.62+.3*clamp((Date.now()-a.ne)/GROW,0,1):1,z=artOf(a.sp,a.ra).s*kid;p.sx=u;p.sy=v;p.z=z;ell(c,u,v,17*z,7*z,'#00000026');
      if(p.act==='jeu'&&!CALM){const k=Math.sin(T*3+p.ph);ell(c,u+k*30,v+8,6,2.500,'#00000026');const h=Math.abs(Math.sin(T*6+p.ph))*22;ell(c,u+k*30,v+2-h,7,7,'#ff5f7e');ell(c,u+k*30-2,v-h,2.500,2.500,'#ffffffb0')}
      if(b.t==='lagon'||b.t==='marais'||b.t==='ocean'){c.strokeStyle='#ffffff90';c.lineWidth=2;c.beginPath();c.ellipse(u,v,21,8,0,0,7);c.stroke()}const zz=p.act==='dodo';drawAnimal(c,a.sp,u,v,.56*kid,zz?T*.4:T+p.ph,{flip:p.flip,hop:p.hop,ra:a.ra,cos:a.cos,zz,px:cam.z*dpr,ne:a.ne,v:walkView(p)});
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
  for(let i=0;i<n;i++)parts.push({k:'f',icon,x0:x+rnd(-18,18),y0:y+rnd(-14,14),x1:r.right-18,y1:r.top+r.height/2,cx:x+rnd(-120,120),cy:y-rnd(30,130),t:-i*.05,d:.75});
}
function puff(x,y,cols=['#fff','#ffe48e','#ffc93c']){if(!CALM)for(let i=0;i<22;i++){const a=rnd(0,6.300),v=rnd(40,150);parts.push({k:'p',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.7-50,col:pick(cols),r:rnd(3,7),t:0,d:rnd(.5,1)})}}

/* ---------- Image par image ---------- */
let lastF=0,fr0=0;
function frame(ts){
  requestAnimationFrame(frame);
  if((modalKind||!$('tourne').hidden)&&++fr0%4)return;   // la carte se repose derrière une fenêtre
  const dt=Math.min(.05,(ts-lastF)/1e3||0);lastF=ts;T+=dt;
  if(!S)return;if(!modalKind)pace(Math.min(.25,dt||0));moveCam(dt);if(glide){const k=Math.min(1,dt*7);cam.x+=(glide.x-cam.x)*k;cam.y+=(glide.y-cam.y)*k;if(Math.hypot(glide.x-cam.x,glide.y-cam.y)<1)glide=null}
  updateVisitors(dt);const now=Date.now(),c=W;
  c.setTransform(dpr,0,0,dpr,0,0);const g=c.createLinearGradient(0,0,0,vh);g.addColorStop(0,'#5cccd8');g.addColorStop(1,'#249fb6');c.fillStyle=g;c.fillRect(0,0,vw,vh);
  if(slot<0&&!visit){cam.x=CALM?0:Math.sin(T*.1)*90}
  view=[...toWorld(0,0),...toWorld(vw,vh)];const sky=night();
  c.translate(vw/2,vh/2);c.scale(cam.z,cam.z);c.translate(-cam.x,-cam.y);
  // vaguelettes
  const rs=seeded(5);c.strokeStyle='#ffffff55';c.lineWidth=3;c.lineCap='round';
  for(let i=0;i<46;i++){const x=rs()*3400-1700,y=rs()*2000-660,k=CALM?0:Math.sin(T*.9+i)*8;if(x<view[0]-40||x>view[2]+10||y<view[1]-10||y>view[3]+10)continue;c.beginPath();c.moveTo(x+k,y);c.quadraticCurveTo(x+k+11,y-6,x+k+22,y);c.stroke()}
  drawSea(c);c.drawImage(groundCv,WX,WY,WW,WH);
  if(pl){c.strokeStyle='#ffffff66';c.lineWidth=1.200;c.beginPath();for(let i=0;i<=N;i++){c.moveTo(...P(i,0));c.lineTo(...P(i,N));c.moveTo(...P(0,i));c.lineTo(...P(N,i))}c.stroke()}
  // chemins au sol, puis objets triés par profondeur
  for(const b of S.b)if(b.t==='chemin'&&seen(b))drawSprite(c,'chemin',1,...P(b.x,b.y));
  const moving=pl&&pl.id, L=[], sun=sunShadow();
  for(const b of S.b)if(b.t!=='chemin'&&b.id!==moving&&seen(b))castShadow(c,b,sun);
  for(const b of S.b)if(b.t!=='chemin'&&b.id!==moving&&seen(b))L.push([b.x+b.y+B[b.t].s,b,0]);
  if(slot>=0)for(const t of tokens)L.push([t.x+t.y+1,t,2]);
  for(const v of vis)L.push([v.x+v.y,v,1]);
  L.sort((a,b)=>a[0]-b[0]);
  for(const[,o,k]of L){
    if(k===2)drawToken(c,o,dt);else if(k)drawVisitor(c,o);
    else{if(sel===o.id){const s=B[o.t].s,e=.06+(CALM?0:Math.sin(T*4)*.04);poly(c,[P(o.x-e,o.y-e),P(o.x+s+e,o.y-e),P(o.x+s+e,o.y+s+e),P(o.x-e,o.y+s+e)],'#ffffff55','#fff',4)}drawBuilding(c,o,dt)}
  }
  drawSky(c);drawNight(c,sky);
  if(slot>=0&&!pl&&!photo&&!S.tu)for(const b of S.b)if(upSet.has(b.id)){const[x,y]=bubblePos(b);upArrow(c,x+(bubbleOf(b)?36:0),y+4+(CALM?0:Math.abs(Math.sin(T*2.600+b.id))*-5))}
  for(const b of S.b){if(b.up&&b.id!==moving)progress(c,b,now);const k=bubbleOf(b);if(k&&!b.up){const[x,y]=bubblePos(b),full=k==='chest'||(k==='coin'||k==='food')&&b.st>=capOf(b);bubble(c,x,y+(CALM?0:Math.sin(T*3+b.id)*3),k,19,full)}}
  if(pl&&!pl.paint){
    const s=B[pl.t].s,q=[P(pl.x,pl.y),P(pl.x+s,pl.y),P(pl.x+s,pl.y+s),P(pl.x,pl.y+s)];poly(c,q,pl.ok?'#5fe04e88':'#ff4a3a88',pl.ok?'#fff':'#ffd0c8',3);
    c.globalAlpha=.85;if(pl.id)drawBuilding(c,{...byId(pl.id),up:null},dt,pl.x,pl.y);else{drawSprite(c,pl.t,1,...P(pl.x,pl.y));if(isEnc(pl.t))drawSprite(c,pl.t,1,...P(pl.x,pl.y),1)}c.globalAlpha=1;
  }
  // montgolfière cadeau
  if(balloon){balloon.x+=dt*42;const x=balloon.x,y=balloon.y+(CALM?0:Math.sin(T)*8);if(x>900)balloon=null;else{ell(c,x+40,y+190,26,9,'#1f4a1a33');for(const[r,f]of[[34,'#ff7350'],[22,'#ffc93c'],[9,'#ff7350']])ell(c,x,y,r,38,f);ell(c,x-13,y-16,8,11,'#ffffff55');c.strokeStyle='#7c4724';c.lineWidth=2;c.beginPath();c.moveTo(x-16,y+33);c.lineTo(x-9,y+56);c.moveTo(x+16,y+33);c.lineTo(x+9,y+56);c.stroke();c.fillStyle='#d8574a';c.fillRect(x-12,y+54,24,19);c.fillStyle='#ffe48e';c.fillRect(x-2.500,y+54,5,19);c.fillRect(x-12,y+60,24,4)}}
  drawPapi(c,dt);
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
