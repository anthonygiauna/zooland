/* =====================================================================
   9. MINI-JEUX
   ===================================================================== */
/* ---------- Trajet de mission : jeep, bateau ou hélicoptère, de jour ou de nuit ---------- */
let jeep=null;
function startJeep(m){
  const z=ZONES[AN[m.sp].b],mode=rideOf(m.sp),nuit=night()>.5,air=mode==='helico';
  openModal(`${nuit?'Mission de nuit':'En route'} : ${z.n}`,`<div class="drive"><canvas class="stage" id="jc"></canvas><div class="pad">${air?'<button class="btn sun" id="hold" aria-label="Monter">▲<br>Tiens pour monter</button>':`<button class="btn sun" data-act="lane" data-a="-1" aria-label="Monter">▲</button><button class="btn sun" data-act="lane" data-a="1" aria-label="Descendre">▼</button>`}</div><p>${air?"Garde le doigt appuyé pour monter, relâche pour descendre. Évite les nuages gris et attrape les baies.":mode==='bateau'?'Évite les rochers et repêche les déchets : chacun te rapporte de la nourriture.':'Évite les rochers et ramasse les baies. Touche le haut ou le bas de la piste.'}</p></div>`,
    {kind:'jeep',w:'860px',onClose(){if(jeep&&!jeep.over){m.dur=1e4;m.end=Date.now()+1e4;toast("L'équipe termine le trajet sans toi.")}jeep=null}});
  const cv=$('jc'),c=cv.getContext('2d'),w=640,h=320;cv.width=w*2;cv.height=h*2;c.scale(2,2);
  jeep={m,z,c,w,h,mode,nuit,vy:0,hold:false,t:0,dur:17,lane:1,y:1,obj:[],next:1,hits:0,ber:0,inv:0,over:false,prev:performance.now()};
  if(air){const on=e=>{e.preventDefault();if(jeep)jeep.hold=true},off=()=>{if(jeep)jeep.hold=false};for(const x of[cv,$('hold')]){x.addEventListener('pointerdown',on);for(const k of['pointerup','pointercancel','pointerleave'])x.addEventListener(k,off);x.addEventListener('contextmenu',e=>e.preventDefault())}}
  else cv.addEventListener('pointerdown',e=>{const r=cv.getBoundingClientRect(),y=(e.clientY-r.top)/r.height*h;lane(y<150+jeep.lane*56?-1:1)});
  requestAnimationFrame(jeepFrame);
}
function lane(d){if(jeep&&!jeep.over){if(jeep.mode==='helico'){jeep.vy+=d*1.600;return}jeep.lane=clamp(jeep.lane+d,0,2);sfx.click()}}
function jeepFrame(ts){
  const j=jeep;if(!j)return;const dt=Math.min(.04,Math.max(0,(ts-j.prev)/1e3));j.prev=ts;j.t+=dt;j.inv-=dt;
  const{c,w,h,z}=j,A=age(),v=270*A.v,jx=110,near=j.t/j.dur,sea=j.mode==='bateau',air=j.mode==='helico',ly=air?l=>96+l*78:l=>168+l*56;
  if(air){j.vy=clamp(j.vy+(j.hold?-7.500:5)*dt,-2.300,2.100);j.y+=j.vy*dt;if(j.y<0||j.y>2){j.y=clamp(j.y,0,2);j.vy=0}}else j.y+=(j.lane-j.y)*Math.min(1,dt*12);
  if(j.t>j.next&&j.t<j.dur-3){j.next=j.t+rnd(.6,.95)*(1.150-.1*z.risk)*A.g;const ls=shuffle([0,1,2]);j.obj.push({l:ls[0],x:w+40,k:'rock'});if(Math.random()<.65)j.obj.push({l:ls[1],x:w+40+rnd(0,60),k:'food'})}
  for(const o of j.obj){o.x-=v*dt;if(!o.hit&&Math.abs(o.x-jx)<44&&Math.abs(o.l-j.y)<(air&&o.k==='rock'?.42:.55)){if(o.k==='food'){o.hit=1;j.ber++;sfx.food()}else if(j.inv<=0){o.hit=1;j.hits++;j.inv=1;sfx.bump()}}}
  j.obj=j.obj.filter(o=>o.x>-50&&!(o.hit&&o.k==='food'));
  // décor
  const g=c.createLinearGradient(0,0,0,130);g.addColorStop(0,z.sky[0]);g.addColorStop(1,z.sky[1]);c.fillStyle=g;c.fillRect(0,0,w,air?h:140);ell(c,530,40,22,22,j.nuit?'#f3f6ff':'#fff6c9');
  if(air){
    for(let i=0;i<7;i++)ell(c,((i*170-j.t*40)%1190+1190)%1190-200,h+20,130,80+i%3*26,z.far);for(let i=0;i<9;i++)ell(c,((i*110-j.t*90)%990+990)%990-120,h+16,80,36+i%3*10,z.ground);
    for(let i=0;i<5;i++){const x=((i*190-j.t*60)%950+950)%950-120,y=50+i*47%150;ell(c,x,y,34,11,'#ffffff70');ell(c,x+16,y-7,20,11,'#ffffff70')}
  }else{
  for(let i=0;i<7;i++)ell(c,((i*150-j.t*30)%1050+1050)%1050-150,142,110,46+i%3*18,z.far);
  if(sea){c.fillStyle='#3fb4d2';c.fillRect(0,122,w,h);c.fillStyle='#2f9fc2';c.fillRect(0,130,w,172);c.strokeStyle='#ffffff70';c.lineWidth=2.500;c.lineCap='round';c.beginPath();for(let i=0;i<26;i++){const x=((i*97-j.t*(150+i%3*60))%720+720)%720-40,y=140+i*37%158;c.moveTo(x,y);c.quadraticCurveTo(x+9,y-6,x+18,y)}c.stroke();for(let i=0;i<4;i++){const x=((i*230-j.t*60)%920+920)%920-100;ell(c,x,130,60,8,'#f3dfa6');c.save();c.translate(x,130);tree(c,0,0,'palmier',.6);c.restore()}}
  else{
  c.fillStyle=z.ground;c.fillRect(0,122,w,h);c.fillStyle='#0000001a';c.fillRect(0,134,w,174);c.fillStyle=z.road;c.fillRect(0,130,w,172);
  c.strokeStyle='#ffffff90';c.lineWidth=4;c.setLineDash([26,22]);c.lineDashOffset=j.t*v;for(const y of[188,244]){c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke()}c.setLineDash([]);
  for(let i=0;i<6;i++){const x=((i*140-j.t*150)%840+840)%840-80;c.save();c.translate(x,132);tree(c,0,0,z.tree,.7+i%3*.12);c.restore()}
  }}
  for(const o of j.obj)if(o.k==='food')ICON[sea?'dechet':'food'](c,o.x,ly(o.l)-(air?0:10),15);else if(air){const x=o.x,y=ly(o.l);ell(c,x,y+4,38,15,'#5d6678');ell(c,x-14,y-6,20,16,'#7c8699');ell(c,x+12,y-9,23,19,'#8f99ab');ell(c,x+8,y-15,11,7,'#b3bccb')}else{if(sea)ell(c,o.x,ly(o.l)+6,34,11,'#ffffff60');c.save();c.translate(o.x,ly(o.l)+4);rock(c,0,0,1.500,undefined);c.restore()}
  // l'animal attend au bout de la piste
  if(j.t>j.dur-2.200){const k=clamp((j.t-j.dur+2.200)/1.600,0,1);if(sea||air)ell(c,w+70-k*250,ly(1)+22,72,16,sea?'#f3dfa6':'#ffffffd0');drawAnimal(c,j.m.sp,w+70-k*250,ly(1)+20,1.150,j.t);if(k>=1){ell(c,w-180,95,16,16,'#fff');ICON.heart(c,w-180,95,9)}}
  if(j.inv<=0||Math.floor(j.t*12)%2)(sea?drawBoat:air?drawHeli:drawJeep)(c,jx,ly(j.y)+(air?0:12),j.t);
  if(j.nuit){c.fillStyle='#0c1650a8';c.beginPath();c.rect(0,0,w,h);const y=ly(j.y)-12;c.moveTo(jx+30,y-10);c.lineTo(jx+30,y+14);c.lineTo(w,y+92);c.lineTo(w,y-88);c.closePath();c.fill('evenodd');glow(c,jx+44,y+2,34,.8);for(const o of j.obj)if(o.k==='food')glow(c,o.x,ly(o.l)-8,30,.5)}
  c.fillStyle='#4a2c1a';rrect(c,120,12,400,16,8);c.fill();c.fillStyle='#ffc93c';rrect(c,122,14,Math.max(12,396*Math.min(1,near)),12,6);c.fill();
  for(let i=0;i<3;i++){c.save();c.translate(30+i*28,20);c.globalAlpha=i<3-Math.min(2,j.hits)?1:.25;c.beginPath();for(let k=0;k<10;k++){const a=k*.6283-1.571,r=k%2?5.500:12;c.lineTo(Math.cos(a)*r,Math.sin(a)*r)}c.fillStyle='#ffc62e';c.fill();c.strokeStyle='#a86a00';c.lineWidth=1.500;c.stroke();c.restore()}
  ICON[sea?'dechet':'food'](c,560,20,11);c.font='900 18px '+FONT;c.textAlign='left';c.fillStyle='#4a2c1a';c.fillText(String(j.ber),578,26);
  if(j.t>=j.dur){j.over=true;endMission(j.m,3-Math.min(2,j.hits),j.ber);return}
  requestAnimationFrame(jeepFrame);
}
function drawJeep(c,x,y,t){
  c.save();c.translate(x,y-(CALM?0:Math.abs(Math.sin(t*14))*2));ell(c,0,4,48,9,'#00000030');
  c.fillStyle='#3d6b35';rrect(c,-44,-34,88,28,8);c.fill();c.fillStyle='#5a9a48';rrect(c,-44,-34,88,15,8);c.fill();
  c.strokeStyle='#3d2a20';c.lineWidth=4;c.beginPath();c.moveTo(-38,-34);c.lineTo(-34,-60);c.lineTo(12,-60);c.lineTo(24,-34);c.stroke();c.fillStyle='#bfeaf588';poly(c,[[10,-58],[22,-34],[-4,-34],[-4,-58]],'#bfeaf5aa');
  ell(c,-2,-44,9,9,'#f2c094');c.fillStyle='#c98343';c.fillRect(-15,-52,26,4);rrect(c,-10,-60,17,10,4);c.fill();ell(c,3,-44,1.500,1.800,'#2a1c18');
  c.fillStyle='#fff3d4';c.fillRect(-60+30,-30,24,16);ICON.heart(c,-18,-22,6);ell(c,42,-24,5,5,'#ffe48e');
  for(const k of[-26,27]){ell(c,k,-4,13,13,'#2c211d');ell(c,k,-4,6,6,'#d9d0c0');c.save();c.translate(k,-4);c.rotate(t*12);c.fillStyle='#8b8172';c.fillRect(-1.200,-6,2.400,12);c.restore()}
  c.restore();
}

function pilot(c,x,y){ell(c,x,y,9,9,'#f2c094');c.fillStyle='#c98343';c.fillRect(x-13,y-8,26,4);rrect(c,x-8,y-16,17,10,4);c.fill();ell(c,x+5,y,1.500,1.800,'#2a1c18')}
function drawBoat(c,x,y,t){
  c.save();c.translate(x,y+(CALM?0:Math.sin(t*4)*2.500));c.rotate(CALM?0:Math.sin(t*3)*.03);ell(c,-6,4,58,10,'#ffffff80');
  pilot(c,2,-42);c.fillStyle='#fff3d4';rrect(c,-34,-46,26,28,5);c.fill();ell(c,-21,-34,6,6,'#7fd0e8');
  c.beginPath();c.moveTo(-52,-24);c.lineTo(56,-28);c.quadraticCurveTo(48,4,28,5);c.lineTo(-36,5);c.quadraticCurveTo(-50,0,-52,-24);c.fillStyle='#e8604a';c.fill();c.beginPath();c.moveTo(-52,-24);c.lineTo(56,-28);c.lineTo(53,-18);c.lineTo(-51,-14);c.fillStyle='#fff';c.fill();ICON.heart(c,4,-6,7);
  c.strokeStyle='#7c4724';c.lineWidth=3;c.beginPath();c.moveTo(-42,-24);c.lineTo(-42,-64);c.stroke();poly(c,[[-41,-64],[-18,-57],[-41,-50]],'#5fb536');c.restore();
}
function drawHeli(c,x,y,t){
  c.save();c.translate(x,y+(CALM?0:Math.sin(t*5)*2));c.rotate(jeep?clamp(jeep.vy*.06,-.14,.14):0);
  c.strokeStyle='#ffb03a';c.lineWidth=8;c.lineCap='round';c.beginPath();c.moveTo(-18,-2);c.lineTo(-58,-10);c.stroke();c.save();c.translate(-60,-12);c.rotate(t*22);c.fillStyle='#fff';c.fillRect(-2,-12,4,24);c.restore();
  ell(c,0,0,34,21,'#ffc93c');ell(c,0,7,30,13,'#ffb03a');c.save();c.beginPath();c.ellipse(13,-3,18,14,0,0,7);c.fillStyle='#bfeaf5';c.fill();c.clip();pilot(c,12,0);c.restore();ICON.heart(c,-15,2,6);
  c.strokeStyle='#5c4632';c.lineWidth=3;c.beginPath();c.moveTo(-20,28);c.lineTo(24,28);c.moveTo(-10,18);c.lineTo(-12,28);c.moveTo(12,18);c.lineTo(14,28);c.stroke();c.fillRect(-2,-30,4,12);
  const k=CALM?1:Math.abs(Math.cos(t*26));c.fillStyle='#4a5560';c.fillRect(-2,-32,4,12);ell(c,0,-32,52*Math.max(.25,k),3.500,'#4a5560c0');c.restore();
}

/* ---------- Soin à la clinique : nettoyer, soigner, réconforter ---------- */
let care=null;
function openCare(id){
  const a=S.a.find(x=>x.id===id&&!x.e);if(!a)return;
  if(a.h){if(settle(a)){a.n=a.n||pick(NAMES);closeModal();sel=null;toast(`${a.n} découvre son enclos !`,1);save()}else toast(`Plus de place : améliore l'${B[AN[a.sp].b].n} ou construis-en un autre.`);refresh();return}
  if(modalKind==='care'||modalKind)closeModal();
  // chaque animal a son soin : remède, radio, pansements ou biberon
  care={a,step:0,kind:S.st.rescued?['dose','radio','bandage','biberon'][a.id%4]:'dose'};careStep();
}
function careShell(inner){
  const n=['Nettoyer',{dose:'Soigner',radio:'Radio',bandage:'Pansements',biberon:'Biberon'}[care.kind],'Réconforter'];
  openModal(`Soigner : ${AN[care.a.sp].n}`,`<div class="center"><div class="steps">${n.map((s,i)=>`<span class="${i<care.step?'ok':i===care.step?'on':''}">${i<care.step?ic('ok'):''}${s}</span>`).join('')}</div>${inner}</div>`,{kind:'care',w:'560px',onClose(){}});
  const p=$('mbody').querySelector('p');if(p)say(p.textContent);
}
function careStep(){
  const k=care,sp=k.a.sp;
  if(k.step===0){
    careShell(`<p>Frotte les taches de boue pour nettoyer son pelage.</p><canvas class="stage" id="cc" style="max-width:340px" tabindex="0" aria-label="Frotte, ou appuie sur Espace"></canvas>`);
    const cv=$('cc'),c=cv.getContext('2d');cv.width=cv.height=680;c.scale(2,2);
    k.mud=[[130,110],[205,95],[165,150],[125,205],[210,200],[170,245],[225,140]].map(([x,y])=>({x:x+rnd(-8,8),y:y+rnd(-8,8),r:rnd(17,25),hp:1}));k.fx=[];k.p=null;
    const rub=e=>{const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*340,y=(e.clientY-r.top)/r.height*340,o=k.p;k.p=[x,y];if(!(e.buttons||e.pointerType==='touch')||!o)return;const d=Math.min(30,Math.hypot(x-o[0],y-o[1]));for(const m of k.mud)if(m.hp>0&&Math.hypot(m.x-x,m.y-y)<m.r+18){m.hp-=d*.011;if(Math.random()<.35){k.fx.push({x:x+rnd(-12,12),y:y+rnd(-12,12),t:0});sfx.brush()}}};
    cv.addEventListener('pointerdown',e=>{try{cv.setPointerCapture(e.pointerId)}catch(_){}rub(e)});cv.addEventListener('pointermove',rub);
    cv.addEventListener('keydown',e=>{if(e.key===' '){e.preventDefault();const m=k.mud.find(m=>m.hp>0);if(m){m.hp=0;sfx.brush()}}});
    let pv=performance.now();const loop=ts=>{if(care!==k||k.step||!cv.isConnected)return;const dt=Math.min(.05,Math.max(0,(ts-pv)/1e3));pv=ts;
      const g=c.createLinearGradient(0,0,0,340);g.addColorStop(0,'#d6f3f0');g.addColorStop(1,'#a4dcd3');c.fillStyle=g;c.fillRect(0,0,340,340);c.fillStyle='#e8c892';c.fillRect(0,288,340,52);ell(c,170,296,110,16,'#00000022');
      drawAnimal(c,sp,170,300,2.250/artOf(sp,k.a.ra).s,T,{ra:k.a.ra});
      for(const m of k.mud)if(m.hp>0){c.globalAlpha=clamp(m.hp+.15,0,1);ell(c,m.x,m.y,m.r,m.r*.8,'#7a5230');ell(c,m.x+m.r*.7,m.y+5,m.r*.5,m.r*.4,'#7a5230');ell(c,m.x-m.r*.3,m.y-3,m.r*.35,m.r*.22,'#a37a50');c.globalAlpha=1}
      for(const f of k.fx){f.t+=dt;c.strokeStyle='#ffffffcc';c.lineWidth=2;c.beginPath();c.arc(f.x,f.y-f.t*40,5+f.t*9,0,7);c.stroke()}k.fx=k.fx.filter(f=>f.t<.7);
      if(k.p){const[x,y]=k.p;c.save();c.translate(x,y);c.rotate(-.5);c.fillStyle='#e4574a';rrect(c,-24,-14,48,15,7);c.fill();c.fillStyle='#fff3d4';for(let i=-20;i<20;i+=6)c.fillRect(i,0,4,10);c.restore()}
      if(k.mud.every(m=>m.hp<=0)){sfx.done();k.step=1;careStep();return}
      requestAnimationFrame(loop)};requestAnimationFrame(loop);
  }else if(k.step===1&&k.kind!=='dose'){careExtra(k)
  }else if(k.step===1){
    const A=age(),a=rnd(14,86-A.z);k.zone=[a,a+A.z];
    careShell(`<img src="${animalURL(sp,k.a.ra)}" alt="" width="180" height="180"><p id="cmsg">Touche le bouton quand le repère passe dans le vert.</p><div class="gauge"><i style="left:${a}%;width:${A.z}%"></i><b id="gm"></b></div><button class="btn coral" data-act="dose" style="min-width:200px">Donner le remède</button>`);
    const t0=performance.now(),el=$('gm');const loop=ts=>{if(care!==k||k.step!==1||!el.isConnected)return;k.pos=50+Math.sin((ts-t0)/A.q)*48;el.style.left=k.pos+'%';requestAnimationFrame(loop)};requestAnimationFrame(loop);
  }else if(k.step===2){
    const like=AN[sp].like,o=shuffle([like,...shuffle(FOODS.filter(f=>f!==like)).slice(0,3)]);
    careShell(`<div style="position:relative;display:inline-block"><img src="${animalURL(sp,k.a.ra)}" alt="" width="180" height="180"><div id="dream" style="position:absolute;left:150px;top:-6px;width:76px;height:76px;border-radius:50%;background:#fff;padding:16px;box-shadow:0 3px 0 #dfbd83">${foodIcon(like).replace('class="ic"','class="ic" style="width:100%;height:100%"')}</div></div><p id="cmsg">Regarde bien à quoi il rêve...</p><div class="choices" id="foods" style="visibility:hidden">${o.map(f=>`<button class="food" data-act="meal" data-a="${f}" aria-label="${f}">${foodIcon(f)}</button>`).join('')}</div>`);
    const d=$('dream'),f=$('foods');setTimeout(()=>{if(d.isConnected&&care===k){d.style.visibility='hidden';f.style.visibility='';$('cmsg').textContent='Quel repas voulait-il ?'}},age().r);
  }else{
    const r=AN[sp].r,cl=S.b.find(b=>b.t==='clinique').l,h=Math.round((R_HEART[r]+k.a.star*2)*(1+.1*(cl-1)+k.a.hb/100));
    k.a.h=1;k.a.n=pick(NAMES.filter(n=>!S.a.some(a=>a.n===n)))||pick(NAMES);S.st.rescued++;const al=S.al[sp]||(S.al[sp]=AN[sp].races.map(()=>0)),isNew=!al[k.a.ra];al[k.a.ra]++;gain('hearts',h);save();sfx.fanfare();setTimeout(()=>sfx.cry(sp),800);
    openModal('Guéri !',`<div class="center"><img src="${animalURL(sp,k.a.ra)}" alt="" width="190" height="190"><p><span class="rar r${r}">${RAR[r]}</span> <b>${raceOf(k.a).n}</b></p><p>${isNew?'Nouvelle race dans ton Carnet ! ':''}<b>+${h}</b> ${ic('heart')}</p><p class="small">${al[k.a.ra]>1||al.reduce((x,y)=>x+y,0)>1?FACT2[sp]:AN[sp].fact}</p><label for="aname">Comment s'appelle-t-il ?</label><input type="text" id="aname" maxlength="14" value="${esc(k.a.n)}" style="max-width:280px;text-align:center"><div><button class="btn" data-act="named" autofocus>${ic('paw')}Rejoindre l'enclos</button></div></div>`,{kind:'named',w:'480px',onClose(){finishCare(k.a)}});
    $('aname').addEventListener('input',e=>{const v=e.target.value.trim().slice(0,14);if(v)k.a.n=v});care=null;
  }
}
function finishCare(a){sel=null;buildOpen=false;if(settle(a))toast(`${a.n} découvre son nouvel enclos !`,1);else toast(`${a.n} attend à la Clinique : il lui faut un ${B[AN[a.sp].b].n} avec de la place.`);save();refresh()}

/* ---------- Défis d'accélération ---------- */
/* Radio : on cherche le bobo avec la loupe. Pansements : on touche chaque griffure. Biberon : on verse juste ce qu'il faut */
function careExtra(k){
  const sp=k.a.sp,A=age(),next=()=>{sfx.heart();vib(15);k.step=2;careStep()};
  if(k.kind==='biberon'){
    const g=rnd(48,88-A.z*.8);k.zone=[g,g+A.z*.8];k.lv=0;k.hold=false;
    careShell(`<img src="${animalURL(sp,k.a.ra)}" alt="" width="170" height="170"><p id="cmsg">Garde le doigt appuyé pour verser le lait. Relâche dans le vert.</p><div class="gauge"><i style="left:${k.zone[0]}%;width:${A.z*.8}%"></i><b id="gm" style="left:0;margin:0;width:0;background:#fff;border-right:4px solid var(--ink)"></b></div><button class="btn coral" id="milk" style="min-width:200px;touch-action:none">Verser</button>`);
    const b=$('milk'),el=$('gm'),on=e=>{e.preventDefault();k.hold=true},off=()=>{if(!k.hold||k.step!==1)return;k.hold=false;if(k.lv>=k.zone[0]&&k.lv<=k.zone[1])next();else{sfx.no();$('cmsg').textContent=k.lv<k.zone[0]?'Encore un peu de lait !':'Trop plein ! On recommence.';if(k.lv>k.zone[1])k.lv=0}};
    b.addEventListener('pointerdown',on);for(const t of['pointerup','pointercancel','pointerleave'])b.addEventListener(t,off);b.addEventListener('keydown',e=>{if(e.key===' '&&!e.repeat)on(e)});b.addEventListener('keyup',e=>{if(e.key===' ')off()});b.addEventListener('contextmenu',e=>e.preventDefault());
    let pv=performance.now();const loop=ts=>{if(care!==k||k.step!==1||!el.isConnected)return;const dt=Math.min(.05,(ts-pv)/1e3);pv=ts;if(k.hold){k.lv=Math.min(100,k.lv+dt*30*A.v);if(k.lv>=100){k.hold=false;k.lv=0;sfx.no();$('cmsg').textContent='Ça déborde ! On recommence.'}}el.style.width=k.lv+'%';requestAnimationFrame(loop)};requestAnimationFrame(loop);return;
  }
  const rad=k.kind==='radio';
  careShell(`<p id="cmsg">${rad?'Promène la loupe et reste sur le point rouge pour trouver son bobo.':'Touche chaque griffure pour y mettre un pansement.'}</p><canvas class="stage" id="cc" style="max-width:340px" tabindex="0" aria-label="${rad?'Cherche avec le doigt':'Touche les griffures'}, ou appuie sur Espace"></canvas>`);
  const cv=$('cc'),c=cv.getContext('2d');cv.width=cv.height=680;c.scale(2,2);const spots=shuffle([[125,95],[215,100],[170,165],[135,215],[205,220],[170,250]]).slice(0,rad?1:3+S.age).map(([x,y])=>({x,y,ok:0}));
  k.p=[60,60];k.hot=0;const pos=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*340,(e.clientY-r.top)/r.height*340]};
  const hit=p=>{const s=spots.find(s=>!s.ok&&Math.hypot(s.x-p[0],s.y-p[1])<34);if(s){s.ok=1;sfx.heart();if(spots.every(s=>s.ok))setTimeout(()=>{if(care===k&&k.step===1)next()},450)}};
  cv.addEventListener('pointerdown',e=>{try{cv.setPointerCapture(e.pointerId)}catch(_){}k.p=pos(e);if(!rad)hit(k.p)});cv.addEventListener('pointermove',e=>{k.p=pos(e)});
  cv.addEventListener('keydown',e=>{if(e.key===' '){e.preventDefault();const s=spots.find(s=>!s.ok);if(s){k.p=[s.x,s.y];if(!rad)hit(k.p)}}});
  const ske=mk(680,680),d=ske.getContext('2d');d.scale(2,2);if(rad){drawAnimal(d,sp,170,300,2.250/artOf(sp,k.a.ra).s,1,{ra:k.a.ra});d.globalCompositeOperation='source-atop';d.fillStyle='#17405e';d.fillRect(0,0,340,340);d.globalCompositeOperation='source-over';ell(d,170,150,52,44,'#cfeefc60');for(const s of[-1,1]){ell(d,170+s*22,145,13,15,'#17405e');curve(d,[170+s*8,212,170+s*40,214,170+s*44,240],'#dff5ff',7);curve(d,[170+s*8,228,170+s*32,230,170+s*36,252],'#dff5ff',6)}d.fillStyle='#dff5ff';for(let i=0;i<6;i++){rrect(d,163,196+i*14,14,10,4);d.fill()}}
  let pv=performance.now();const loop=ts=>{if(care!==k||k.step!==1||!cv.isConnected)return;const dt=Math.min(.05,Math.max(0,(ts-pv)/1e3));pv=ts;
    c.fillStyle=rad?'#c9e6ee':'#d6f3f0';c.fillRect(0,0,340,340);c.fillStyle='#e8c892';c.fillRect(0,288,340,52);drawAnimal(c,sp,170,300,2.250/artOf(sp,k.a.ra).s,T,{ra:k.a.ra});
    if(rad){const[x,y]=k.p,s=spots[0],on=Math.hypot(s.x-x,s.y-y)<30;c.save();c.beginPath();c.arc(x,y,52,0,7);c.clip();c.fillStyle='#0c2538';c.fillRect(0,0,340,340);c.drawImage(ske,0,0,340,340);const q=1+Math.sin(ts/140)*.2;ell(c,s.x,s.y,15*q,15*q,'#ff4a5e80');ell(c,s.x,s.y,8,8,'#ff4a5e');c.restore();c.beginPath();c.arc(x,y,52,0,7);c.strokeStyle='#7c4724';c.lineWidth=9;c.stroke();c.strokeStyle='#ffc93c';c.lineWidth=5;c.stroke();
      if(on){k.hot+=dt;c.beginPath();c.arc(x,y,60,-1.571,-1.571+Math.min(1,k.hot)*6.283);c.strokeStyle='#5fb536';c.lineWidth=7;c.stroke();if(k.hot>=1&&!s.ok){s.ok=1;next();return}}else k.hot=0}
    else for(const s of spots)if(s.ok){c.save();c.translate(s.x,s.y);c.rotate(.6);c.fillStyle='#f6d2a8';rrect(c,-24,-9,48,18,9);c.fill();c.strokeStyle='#c9996a';c.lineWidth=1.500;c.stroke();c.fillStyle='#fff3e0';c.fillRect(-9,-8,18,16);ICON.heart(c,0,0,5);c.restore()}else{ell(c,s.x,s.y,21,17,'#ff9a9a90');for(const o of[-8,0,8])curve(c,[s.x+o-5,s.y-9,s.x+o,s.y,s.x+o+3,s.y+10],'#d8404e',3)}
    requestAnimationFrame(loop)};requestAnimationFrame(loop);
}
let chal=null;
function openChallenge(target){
  const g=S.age,k=pick(g?['intrus','compte','calcul','calcul']:['intrus','compte']),nI=g?9:4,sps=shuffle([...SPS]);chal={target};let q,html;
  if(k==='intrus'){q="Trouve l'intrus !";const i=Math.floor(rnd(0,nI));html=Array.from({length:nI},(_,n)=>`<button class="food" data-act="answer" data-a="${n===i?1:0}" aria-label="${AN[n===i?sps[1]:sps[0]].n}"><img src="${animalURL(n===i?sps[1]:sps[0])}" alt=""></button>`).join('')}
  else{
    let n,top='';if(k==='compte'){n=Math.floor(g?rnd(4,8+g*2):rnd(2,6));const other=Math.floor(rnd(1,3+g));q=`Combien y a-t-il de : ${AN[sps[0]].n} ?`;top=`<div class="choices" style="max-width:380px;margin:auto">${shuffle([...Array(n).fill(sps[0]),...Array(other).fill(sps[1])]).map(s=>`<img src="${animalURL(s)}" alt="">`).join('')}</div>`}
    else{const a=Math.floor(rnd(2,10)),b=Math.floor(rnd(2,10));n=a+b;q=`${a} baies + ${b} baies = ?`;if(g===2&&Math.random()<.65){if(Math.random()<.5){n=a*b;q=`${a} animaux mangent ${b} carottes chacun. Combien de carottes ?`}else{const c=a*7+b;n=c-a;q=`Il y avait ${c} baies, ${a} sont mangées. Combien en reste-t-il ?`}}}
    const o=new Set([n]);while(o.size<4)o.add(Math.max(1,n+Math.floor(rnd(-4,5))));html=`${top}</div><div class="choices">`+shuffle([...o]).map(v=>`<button class="food" style="font-size:28px;font-weight:900" data-act="answer" data-a="${v===n?1:0}">${v}</button>`).join('')}
  openModal(q,`<div class="center"><p>Bonne réponse : le travail est terminé tout de suite !</p><div class="choices" style="max-width:${k==='intrus'?270:460}px;margin:12px auto 0">${html}</div></div>`,{kind:'chal',w:'500px'});say(q);
}
