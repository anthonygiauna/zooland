/* =====================================================================
   9. MINI-JEUX
   ===================================================================== */
/* ---------- Conduite de la jeep ---------- */
let jeep=null;
function startJeep(m){
  const z=ZONES[AN[m.sp].b];
  openModal(`En route : ${z.n}`,`<div class="center"><canvas class="stage" id="jc"></canvas><p>Évite les obstacles et ramasse les baies. Touche le haut ou le bas de la piste, ou utilise les flèches.</p><div class="choices"><button class="btn sun" data-act="lane" data-a="-1" style="min-width:120px" aria-label="Monter">▲ Monter</button><button class="btn sun" data-act="lane" data-a="1" style="min-width:120px" aria-label="Descendre">▼ Descendre</button></div></div>`,
    {kind:'jeep',w:'720px',onClose(){if(jeep&&!jeep.over){m.dur=1e4;m.end=Date.now()+1e4;toast("L'équipe termine le trajet sans toi.")}jeep=null}});
  const cv=$('jc'),c=cv.getContext('2d'),w=640,h=320;cv.width=w*2;cv.height=h*2;c.scale(2,2);
  jeep={m,z,c,w,h,t:0,dur:17,lane:1,y:1,obj:[],next:1,hits:0,ber:0,inv:0,over:false,prev:performance.now()};
  cv.addEventListener('pointerdown',e=>{const r=cv.getBoundingClientRect(),y=(e.clientY-r.top)/r.height*h;lane(y<150+jeep.lane*56?-1:1)});
  requestAnimationFrame(jeepFrame);
}
function lane(d){if(jeep&&!jeep.over){jeep.lane=clamp(jeep.lane+d,0,2);sfx.click()}}
function jeepFrame(ts){
  const j=jeep;if(!j)return;const dt=Math.min(.04,Math.max(0,(ts-j.prev)/1e3));j.prev=ts;j.t+=dt;j.inv-=dt;
  const{c,w,h,z}=j,v=270,ly=l=>168+l*56,jx=110,near=j.t/j.dur;
  j.y+=(j.lane-j.y)*Math.min(1,dt*12);
  if(j.t>j.next&&j.t<j.dur-3){j.next=j.t+rnd(.6,.95)*(1.150-.1*z.risk);const ls=shuffle([0,1,2]);j.obj.push({l:ls[0],x:w+40,k:'rock'});if(Math.random()<.65)j.obj.push({l:ls[1],x:w+40+rnd(0,60),k:'food'})}
  for(const o of j.obj){o.x-=v*dt;if(!o.hit&&Math.abs(o.x-jx)<44&&Math.abs(o.l-j.y)<.55){if(o.k==='food'){o.hit=1;j.ber++;sfx.food()}else if(j.inv<=0){o.hit=1;j.hits++;j.inv=1;sfx.bump()}}}
  j.obj=j.obj.filter(o=>o.x>-50&&!(o.hit&&o.k==='food'));
  // décor
  const g=c.createLinearGradient(0,0,0,130);g.addColorStop(0,z.sky[0]);g.addColorStop(1,z.sky[1]);c.fillStyle=g;c.fillRect(0,0,w,140);ell(c,530,40,22,22,'#fff6c9');
  for(let i=0;i<7;i++)ell(c,((i*150-j.t*30)%1050+1050)%1050-150,142,110,46+i%3*18,z.far);
  c.fillStyle=z.ground;c.fillRect(0,122,w,h);c.fillStyle='#0000001a';c.fillRect(0,134,w,174);c.fillStyle=z.road;c.fillRect(0,130,w,172);
  c.strokeStyle='#ffffff90';c.lineWidth=4;c.setLineDash([26,22]);c.lineDashOffset=j.t*v;for(const y of[188,244]){c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke()}c.setLineDash([]);
  for(let i=0;i<6;i++){const x=((i*140-j.t*150)%840+840)%840-80;c.save();c.translate(x,132);tree(c,0,0,z.tree,.7+i%3*.12);c.restore()}
  for(const o of j.obj)if(o.k==='food')ICON.food(c,o.x,ly(o.l)-10,15);else{c.save();c.translate(o.x,ly(o.l)+4);rock(c,0,0,1.500,z===ZONES.banquise?['#ffffff','#9ccbe4']:undefined);c.restore()}
  // l'animal attend au bout de la piste
  if(j.t>j.dur-2.200){const k=clamp((j.t-j.dur+2.200)/1.600,0,1);drawAnimal(c,j.m.sp,w+70-k*250,ly(1)+20,1.150,j.t);if(k>=1){ell(c,w-180,95,16,16,'#fff');ICON.heart(c,w-180,95,9)}}
  if(j.inv<=0||Math.floor(j.t*12)%2)drawJeep(c,jx,ly(j.y)+12,j.t);
  c.fillStyle='#4a2c1a';rrect(c,120,12,400,16,8);c.fill();c.fillStyle='#ffc93c';rrect(c,122,14,Math.max(12,396*Math.min(1,near)),12,6);c.fill();
  for(let i=0;i<3;i++){c.save();c.translate(30+i*28,20);c.globalAlpha=i<3-Math.min(2,j.hits)?1:.25;c.beginPath();for(let k=0;k<10;k++){const a=k*.6283-1.571,r=k%2?5.500:12;c.lineTo(Math.cos(a)*r,Math.sin(a)*r)}c.fillStyle='#ffc62e';c.fill();c.strokeStyle='#a86a00';c.lineWidth=1.500;c.stroke();c.restore()}
  ICON.food(c,560,20,11);c.font='900 18px '+FONT;c.textAlign='left';c.fillStyle='#4a2c1a';c.fillText(String(j.ber),578,26);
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

/* ---------- Soin à la clinique : nettoyer, soigner, réconforter ---------- */
let care=null;
function openCare(id){
  const a=S.a.find(x=>x.id===id&&!x.e);if(!a)return;
  if(a.h){if(settle(a)){a.n=a.n||pick(NAMES);closeModal();sel=null;toast(`${a.n} découvre son enclos !`,1);save()}else toast(`Plus de place : améliore l'${B[AN[a.sp].b].n} ou construis-en un autre.`);refresh();return}
  if(modalKind==='care'||modalKind)closeModal();
  care={a,step:0};careStep();
}
function careShell(inner){
  const n=['Nettoyer','Soigner','Réconforter'];
  openModal(`Soigner : ${AN[care.a.sp].n}`,`<div class="center"><div class="steps">${n.map((s,i)=>`<span class="${i<care.step?'ok':i===care.step?'on':''}">${i<care.step?ic('ok'):''}${s}</span>`).join('')}</div>${inner}</div>`,{kind:'care',w:'560px',onClose(){}});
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
  }else if(k.step===1){
    const a=rnd(18,52);k.zone=[a,a+30];
    careShell(`<img src="${animalURL(sp,k.a.ra)}" alt="" width="180" height="180"><p id="cmsg">Touche le bouton quand le repère passe dans le vert.</p><div class="gauge"><i style="left:${a}%;width:30%"></i><b id="gm"></b></div><button class="btn coral" data-act="dose" style="min-width:200px">Donner le remède</button>`);
    const t0=performance.now(),el=$('gm');const loop=ts=>{if(care!==k||k.step!==1||!el.isConnected)return;k.pos=50+Math.sin((ts-t0)/650)*48;el.style.left=k.pos+'%';requestAnimationFrame(loop)};requestAnimationFrame(loop);
  }else if(k.step===2){
    const like=AN[sp].like,o=shuffle([like,...shuffle(FOODS.filter(f=>f!==like)).slice(0,3)]);
    careShell(`<div style="position:relative;display:inline-block"><img src="${animalURL(sp,k.a.ra)}" alt="" width="180" height="180"><div id="dream" style="position:absolute;left:150px;top:-6px;width:76px;height:76px;border-radius:50%;background:#fff;padding:16px;box-shadow:0 3px 0 #dfbd83">${foodIcon(like).replace('class="ic"','class="ic" style="width:100%;height:100%"')}</div></div><p id="cmsg">Regarde bien à quoi il rêve...</p><div class="choices" id="foods" style="visibility:hidden">${o.map(f=>`<button class="food" data-act="meal" data-a="${f}" aria-label="${f}">${foodIcon(f)}</button>`).join('')}</div>`);
    const d=$('dream'),f=$('foods');setTimeout(()=>{if(d.isConnected&&care===k){d.style.visibility='hidden';f.style.visibility='';$('cmsg').textContent='Quel repas voulait-il ?'}},1700);
  }else{
    const r=AN[sp].r,cl=S.b.find(b=>b.t==='clinique').l,h=Math.round((R_HEART[r]+k.a.star*2)*(1+.1*(cl-1)+k.a.hb/100));
    k.a.h=1;k.a.n=pick(NAMES.filter(n=>!S.a.some(a=>a.n===n)))||pick(NAMES);S.st.rescued++;const al=S.al[sp]||(S.al[sp]=AN[sp].races.map(()=>0)),isNew=!al[k.a.ra];al[k.a.ra]++;gain('hearts',h);save();sfx.fanfare();setTimeout(()=>sfx.cry(sp),800);
    openModal('Guéri !',`<div class="center"><img src="${animalURL(sp,k.a.ra)}" alt="" width="190" height="190"><p><span class="rar r${r}">${RAR[r]}</span> <b>${raceOf(k.a).n}</b></p><p>${isNew?'Nouvelle race dans ton Carnet ! ':''}<b>+${h}</b> ${ic('heart')}</p><p>${AN[sp].fact}</p><label for="aname">Comment s'appelle-t-il ?</label><input type="text" id="aname" maxlength="14" value="${esc(k.a.n)}" style="max-width:280px;text-align:center"><div><button class="btn" data-act="named" autofocus>${ic('paw')}Rejoindre l'enclos</button></div></div>`,{kind:'named',w:'480px',onClose(){finishCare(k.a)}});
    $('aname').addEventListener('input',e=>{const v=e.target.value.trim().slice(0,14);if(v)k.a.n=v});care=null;
  }
}
function finishCare(a){sel=null;buildOpen=false;if(settle(a))toast(`${a.n} découvre son nouvel enclos !`,1);else toast(`${a.n} attend à la Clinique : il lui faut un ${B[AN[a.sp].b].n} avec de la place.`);save();refresh()}

/* ---------- Défis d'accélération ---------- */
let chal=null;
function openChallenge(target){
  const k=pick(['intrus','compte','calcul']),sps=shuffle([...SPS]);chal={target};let q,html;
  if(k==='intrus'){q="Trouve l'intrus !";const i=Math.floor(rnd(0,9));html=Array.from({length:9},(_,n)=>`<button class="food" data-act="answer" data-a="${n===i?1:0}" aria-label="${AN[n===i?sps[1]:sps[0]].n}"><img src="${animalURL(n===i?sps[1]:sps[0])}" alt=""></button>`).join('')}
  else{
    let n,top='';if(k==='compte'){n=Math.floor(rnd(4,10));const other=Math.floor(rnd(2,5));q=`Combien y a-t-il de : ${AN[sps[0]].n} ?`;top=`<div class="choices" style="max-width:380px;margin:auto">${shuffle([...Array(n).fill(sps[0]),...Array(other).fill(sps[1])]).map(s=>`<img src="${animalURL(s)}" alt="">`).join('')}</div>`}
    else{const a=Math.floor(rnd(2,10)),b=Math.floor(rnd(2,10));n=a+b;q=`${a} baies + ${b} baies = ?`}
    const o=new Set([n]);while(o.size<4)o.add(Math.max(1,n+Math.floor(rnd(-4,5))));html=`${top}</div><div class="choices">`+shuffle([...o]).map(v=>`<button class="food" style="font-size:28px;font-weight:900" data-act="answer" data-a="${v===n?1:0}">${v}</button>`).join('')}
  openModal(q,`<div class="center"><p>Bonne réponse : le travail est terminé tout de suite !</p><div class="choices" style="max-width:${k==='intrus'?270:460}px;margin:12px auto 0">${html}</div></div>`,{kind:'chal',w:'500px'});
}
