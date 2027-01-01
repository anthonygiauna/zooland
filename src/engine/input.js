/* =====================================================================
   11. COMMANDES SUR LA CARTE (souris, tactile, clavier)
   ===================================================================== */
const ptr=new Map();let drag=null,pinch=0,pinC=null;
function pickBuilding(wx,wy){
  const L=S.b.filter(b=>b.t!=='chemin').sort((a,b)=>b.x+b.y+B[b.t].s-(a.x+a.y+B[a.t].s));
  for(const b of L)for(let z=0;z<=(b.l?B[b.t].z:12);z+=8){const[x,y]=toCell(wx,wy+z),s=B[b.t].s;if(x>=b.x&&y>=b.y&&x<b.x+s&&y<b.y+s)return b}
  const[x,y]=toCell(wx,wy).map(Math.floor);return occ[x]?.[y]||null;
}
function tap(sx,sy){
  const[wx,wy]=toWorld(sx,sy),near=(x,y,r)=>Math.hypot(wx-x,wy-y)<Math.max(r,24/cam.z);
  const petAt=()=>{let a=null,d=26;for(const x of S.a){const p=pets.get(x.id);if(!x.e||p?.sx==null)continue;const k=Math.hypot(wx-p.sx,(wy-(p.sy-24*p.z))*.8);if(k<d){d=k;a=x}}return a};
  if(photo){placeSticker(sx,sy);return}
  if(visit){const a=petAt();if(a){const p=pets.get(a.id);p.joy=1.500;p.act='';p.w=1;sfx.cry(a.sp,a.ne?1.500:1);floatText(p.sx,p.sy-60,a.n)}return}
  if(pl){const s=B[pl.t].s,[x,y]=toCell(wx,wy);if(!pl.paint){pl.x=clamp(Math.round(x-s/2),0,N-s);pl.y=clamp(Math.round(y-s/2),0,N-s);checkPlace();refresh()}return}
  if(tapPap(wx,wy)||tapStar(sx,sy)||tapToken(near))return;
  if(balloon&&near(balloon.x,balloon.y+20,55)){const{x,y}=balloon;balloon=null;if(ev?.k==='ballon')ev.end=0;const k=pick(['gold','food','hearts']),n=gain(k,k==='hearts'?6:k==='gold'?goldCap()*.12:foodCap()*.25);puff(x,y);floatText(x,y,'+'+n);fly(k==='gold'?'coin':k==='food'?'food':'heart',x,y,k==='gold'?'p-gold':k==='food'?'p-food':'p-heart',8);sfx.fanfare();refresh();return}
  for(const v of vis){const[x,y]=P(v.x,v.y);if((v.vip&&near(x,y-34,34))||(v.on&&near(x,y-46*v.s,16))){
    const n=gain('gold',v.vip?Math.max(80,goldCap()*.1):rnd(6,14)*HQ());S.st.tips++;if(v.vip){v.age=v.ttl-.4;if(ev?.k==='vip')ev.end=0;sfx.fanfare();toast(`Le visiteur VIP laisse un gros pourboire : +${fmt(n)} pièces !`,1)}else{v.on=0;v.tip=rnd(25,60);sfx.coin()}
    floatText(x,y-50,'+'+n,'#ffe27a');fly('coin',x,y-40,'p-gold',v.vip?9:2);refresh();return}}
  const onBubble=S.b.some(b=>bubbleOf(b)&&!b.up&&near(...bubblePos(b),32));
  if(!onBubble){const a=petAt();if(a){sfx.click();ACT.animal(a.id);return}}
  const hit=S.b.find(b=>bubbleOf(b)&&!b.up&&near(...bubblePos(b),32))||pickBuilding(wx,wy);
  if(hit){const k=bubbleOf(hit),onB=near(...bubblePos(hit),32);
    if(k&&!hit.up){if(k==='care'&&onB){openCare(patients()[0].id);return}if(k==='bowl'&&onB){feed(hit);return}if(k==='broom'&&onB){clean(hit);return}if(k==='chest'&&onB){ACT.vip();return}if((k==='coin'||k==='food')&&onB){collect(hit);return}}
    sfx.click();if(isEnc(hit.t)&&inside(hit).length)sfx.cry(pick(inside(hit)).sp);select(hit);return}
  if(sel||buildOpen){sel=null;buildOpen=false;refresh()}
  const w=vis.find(v=>v.want&&near(...P(v.x,v.y).map((q,i)=>i?q-24*v.s:q),20));if(w)toast(S.b.some(b=>b.t===w.want&&b.l)?`Ce visiteur cherche ${SHOPS[w.want].w}. Il va à la boutique !`:`Ce visiteur a envie d'${SHOPS[w.want].w}. Construis : ${B[w.want].n} !`);
}
world.addEventListener('pointerdown',e=>{
  if(slot<0&&!visit)return;glide=vel=zGoal=null;try{world.setPointerCapture(e.pointerId)}catch(_){}
  ptr.set(e.pointerId,[e.clientX,e.clientY]);if(ptr.size===2){const[a,b]=[...ptr.values()];pinch=Math.hypot(a[0]-b[0],a[1]-b[1]);pinC=[(a[0]+b[0])/2,(a[1]+b[1])/2];drag=null;return}
  if(ptr.size>2)return;
  drag={x:e.clientX,y:e.clientY,cx:cam.x,cy:cam.y,moved:false,ghost:false,tr:[]};
  // bâtiment déjà choisi : on le glisse directement, comme un vrai jouet
  if(!pl&&sel&&slot>=0&&!photo){const b=byId(sel),[x,y]=toCell(...toWorld(e.clientX,e.clientY)),s=b?B[b.t].s:0;if(b&&x>b.x&&y>b.y&&x<b.x+s&&y<b.y+s)drag.lift={id:b.id,dx:x-b.x,dy:y-b.y}}
  if(pl){const[x,y]=toCell(...toWorld(e.clientX,e.clientY)),s=B[pl.t].s;if(pl.paint){drag.paint=true;drag.last=[x,y];paintPath(Math.floor(x),Math.floor(y))}else if(x>pl.x-.4&&y>pl.y-.4&&x<pl.x+s+.4&&y<pl.y+s+.4)Object.assign(drag,{ghost:true,dx:x-pl.x,dy:y-pl.y})}
});
world.addEventListener('pointermove',e=>{
  if(!ptr.has(e.pointerId))return;ptr.set(e.pointerId,[e.clientX,e.clientY]);
  if(ptr.size===2){const[a,b]=[...ptr.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)zoomAt((a[0]+b[0])/2,(a[1]+b[1])/2,d/pinch);const m=[(a[0]+b[0])/2,(a[1]+b[1])/2];if(pinC){cam.x-=(m[0]-pinC[0])/cam.z;cam.y-=(m[1]-pinC[1])/cam.z;clampCam()}pinC=m;pinch=d;return}
  if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.hypot(dx,dy)>8)drag.moved=true;if(!drag.moved)return;
  if(drag.lift){const l=drag.lift;drag.lift=null;startPlace(byId(l.id).t,l.id);Object.assign(drag,{ghost:true,auto:true,dx:l.dx,dy:l.dy});sfx.click();vib(12)}
  if(drag.paint||drag.ghost){const[x,y]=toCell(...toWorld(e.clientX,e.clientY));if(!pl)return;if(drag.paint){ // relie les points : un doigt rapide ne laisse pas de trou
      const[a,b]=drag.last||[x,y],n=Math.ceil(Math.max(Math.abs(x-a),Math.abs(y-b))*3)||1;for(let i=1;i<=n;i++)paintPath(Math.floor(a+(x-a)*i/n),Math.floor(b+(y-b)*i/n));drag.last=[x,y]}else{const s=B[pl.t].s;pl.x=clamp(Math.round(x-drag.dx),0,N-s);pl.y=clamp(Math.round(y-drag.dy),0,N-s);const o=pl.ok;checkPlace();if(o!==pl.ok)refresh()}return}
  cam.x=drag.cx-dx/cam.z;cam.y=drag.cy-dy/cam.z;clampCam();drag.tr.push([performance.now(),e.clientX,e.clientY]);if(drag.tr.length>6)drag.tr.shift();
});
function up(e){if(!ptr.delete(e.pointerId))return;if(drag&&!drag.moved&&!drag.paint&&!drag.ghost&&e.type==='pointerup')tap(e.clientX,e.clientY);
  if(drag?.auto&&pl){if(pl.ok)ACT['place-ok']();else toast('Cet endroit est pris : glisse-le ailleurs, ou touche Annuler.')}
  else if(drag?.moved&&!drag.paint&&!drag.ghost&&drag.tr.length>1){const[a,b]=[drag.tr[0],drag.tr.at(-1)],dt=(b[0]-a[0])/1e3,now=performance.now();if(dt>.01&&now-b[0]<60){const v={x:-(b[1]-a[1])/dt/cam.z,y:-(b[2]-a[2])/dt/cam.z},m=Math.hypot(v.x,v.y)*cam.z,k=Math.min(1,2600/m);if(m>120&&!CALM)vel={x:v.x*k,y:v.y*k}}}
  drag=null;pinch=0}
world.addEventListener('pointerup',up);world.addEventListener('pointercancel',up);
function zoomAt(x,y,k){const[a,b]=toWorld(x,y);cam.z=clamp(cam.z*k,zMin(),2.200);const[c,d]=toWorld(x,y);cam.x+=a-c;cam.y+=b-d;clampCam()}
world.addEventListener('wheel',e=>{e.preventDefault();if(slot>=0||visit){vel=null;zGoal={x:e.clientX,y:e.clientY,z:clamp((zGoal?.z||cam.z)*Math.exp(-e.deltaY*.0016),zMin(),2.200)}}},{passive:false});
world.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('keyup',e=>{if(e.key===' '&&jeep)jeep.hold=false});
addEventListener('keydown',e=>{
  if((e.key==='Enter'||e.key===' ')&&e.target.matches?.('g[data-act]')){e.preventDefault();ACT[e.target.dataset.act](e.target.dataset.a);return}
  if(e.key==='Escape'){if(modalKind)closeModal();else if(photo)ACT['photo-end']();else if(pl)ACT['place-end']();else if(sel||buildOpen){sel=null;buildOpen=false;refresh()}return}
  if(modalKind==='jeep'&&e.key===' '&&jeep?.mode==='helico'){e.preventDefault();jeep.hold=true;return}
  if(modalKind==='jeep'&&(e.key==='ArrowUp'||e.key==='ArrowDown')){e.preventDefault();if(!e.repeat)lane(e.key==='ArrowUp'?-1:1);return}
  if(modalKind&&e.key==='Tab'){const f=[...document.querySelectorAll('.sheet button,.sheet input,.sheet textarea,.sheet [tabindex="0"]')].filter(x=>x.getClientRects().length),i=f.indexOf(document.activeElement);if(f.length&&(i<0||(e.shiftKey?i===0:i===f.length-1))){e.preventDefault();f[e.shiftKey?f.length-1:0].focus()}return}
  if(modalKind||slot<0||/INPUT|TEXTAREA/.test(e.target.tagName))return;
  const k={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
  if(k){e.preventDefault();if(pl&&!pl.paint){const s=B[pl.t].s;pl.x=clamp(pl.x+k[0],0,N-s);pl.y=clamp(pl.y+k[1],0,N-s);checkPlace();refresh()}else{cam.x+=k[0]*50/cam.z;cam.y+=k[1]*50/cam.z;clampCam()}}
  else if(e.key==='+'||e.key==='=')zoomAt(vw/2,vh/2,1.150);else if(e.key==='-')zoomAt(vw/2,vh/2,.87);
});
