/* =====================================================================
   CIEL : jour et nuit, météo, étoiles filantes, objets de fête sur la carte
   ===================================================================== */
/* 0 = plein jour, 1 = nuit. Les premiers pas se font toujours au soleil */
function night(){
  if(slot<0||S?.tu)return 0;const t=Date.now()%DAY/DAY;
  return t<.6?0:t<.7?(t-.6)*10:t<.92?1:(1-t)/.08;
}
/* La météo change toutes les 2 minutes 30 et suit la saison choisie pour l'île */
function weather(){
  if(ev?.k==='pluie')return'pluie';if(slot<0||S.tu)return'';
  const h=seeded(Math.floor(Date.now()/15e4)*7919|0);h();const r=h();
  return S.th==='hiver'?(r<.55?'neige':''):r<.16?'pluie':r<.42?(S.th==='automne'?'feuilles':S.th==='printemps'?'petales':'pollen'):'';
}
let glowCv=null;
function glow(c,x,y,r,a=1){
  if(!glowCv){glowCv=mk(128,128);const g=glowCv.getContext('2d'),k=g.createRadialGradient(64,64,4,64,64,64);k.addColorStop(0,'#ffe9a0dd');k.addColorStop(.35,'#ffc85a66');k.addColorStop(1,'#ffb03a00');g.fillStyle=k;g.fillRect(0,0,128,128)}
  c.globalAlpha=a;c.drawImage(glowCv,x-r,y-r,r*2,r*2);c.globalAlpha=1;
}
/* Voile de nuit puis lumières, dans le repère du monde */
function drawNight(c,k){
  if(slot>=0&&!S.tu){ // lueur orangée du soir, rose du matin
    const t=Date.now()%DAY/DAY,o=Math.max(0,1-Math.abs(t-.62)/.07),m=Math.max(0,1-Math.min(Math.abs(t-.97),Math.abs(t+.03))/.06);
    if(o>0||m>0){c.save();c.setTransform(dpr,0,0,dpr,0,0);const g=c.createLinearGradient(0,0,0,vh);g.addColorStop(0,o>0?`rgba(255,120,60,${.3*o})`:`rgba(255,150,170,${.24*m})`);g.addColorStop(1,o>0?`rgba(255,190,80,${.1*o})`:`rgba(255,220,180,${.08*m})`);c.fillStyle=g;c.fillRect(0,0,vw,vh);c.restore()}
  }
  if(k<=0)return;
  c.save();c.setTransform(dpr,0,0,dpr,0,0);c.fillStyle=`rgba(14,24,84,${.46*k})`;c.fillRect(0,0,vw,vh);c.restore();
  c.save();c.globalCompositeOperation='lighter';
  for(const b of S.b){if(!b.l||b.t==='chemin'||!seen(b))continue;const s=B[b.t].s,[x,y]=P(b.x+s/2,b.y+s/2);
    if(b.t==='lampe')glow(c,x,y-50,80,.8*k);else if(['lanterne','manoir','sapinoel'].includes(b.t))glow(c,x,y-26,60,.65*k);else if(b.t==='volcan')glow(c,x-90,y-20,70,.6*k);else if(b.t==='nocturne'||b.t==='legende')glow(c,x-20,y-20,110,.55*k);else if(!isDec(b.t)&&!isEnc(b.t))glow(c,x,y-14,s*40,.45*k)}
  if(!CALM)for(let i=0;i<16;i++){const a=T*.25+i*2.400,x=Math.sin(a+i)*560+Math.sin(T*.7+i)*40,y=N*TH+Math.cos(a*.8+i*3)*300,f=.5+.5*Math.sin(T*2+i*1.700);ell(c,x,y,2.600,2.600,`rgba(200,255,120,${f*k})`);glow(c,x,y,13,.35*f*k)}
  c.restore();
}
/* Météo, dans le repère de l'écran */
function drawWeather(c){
  const w=weather();if(!w)return;const t=CALM?0:T;
  if(w==='pluie'){c.fillStyle='#1e4f7a33';c.fillRect(0,0,vw,vh);c.strokeStyle='#d5f1ffaa';c.lineWidth=2;c.beginPath();for(let i=0;i<70;i++){const x=(i*137.500+t*80)%(vw+60),y=(i*91.300+t*760)%(vh+40)-20;c.moveTo(x,y);c.lineTo(x-4,y+17)}c.stroke();return}
  if(w==='neige'){c.fillStyle='#ffffffe0';c.beginPath();for(let i=0;i<60;i++){const r=1.500+i%4*.8,x=(i*137.500+Math.sin(t+i)*22)%(vw+20),y=(i*91.300+t*(38+i%5*9))%(vh+20)-10;c.moveTo(x+r,y);c.arc(x,y,r,0,7)}c.fill();return}
  const col={feuilles:['#e27a2c','#f5a944','#b8501f'],petales:['#ffb7cf','#ffd3e1','#ff9fc0'],pollen:['#ffffffb0','#fff6c9b0','#ffffff90']}[w],n=w==='pollen'?16:22;
  for(let i=0;i<n;i++){const x=(i*173+t*(46+i%4*12))%(vw+40)-20,y=(i*97+t*(w==='pollen'?6:26)+Math.sin(t*1.500+i)*18)%(vh+30)-15;w==='pollen'?ell(c,x,y,2.200,2.200,col[i%3]):ell(c,x,y,6,3,col[i%3],t*1.500+i)}
}
/* ---------- Étoiles filantes (événement de nuit) ---------- */
let stars=[],starAt=0;
function drawStars(c,dt){
  if(ev?.k!=='aurore'){stars=[];return}
  if(T>starAt){starAt=T+rnd(1,2.200);stars.push({x:rnd(vw*.25,vw*.95),y:-20,v:rnd(90,150),r:rnd(13,17)})}
  for(const s of stars){s.y+=s.v*dt;s.x-=s.v*.45*dt;c.strokeStyle='#fff3b066';c.lineWidth=6;c.lineCap='round';c.beginPath();c.moveTo(s.x,s.y);c.lineTo(s.x+30,s.y-66);c.stroke();starShape(c,s.x,s.y,s.r)}
  stars=stars.filter(s=>s.y<vh+30);
}
function starShape(c,x,y,r,f='#ffc62e'){c.beginPath();for(let k=0;k<10;k++){const a=k*.6283-1.571,q=k%2?r*.46:r;c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}c.closePath();c.fillStyle=f;c.fill();c.strokeStyle='#a86a00';c.lineWidth=1.500;c.stroke()}
function tapStar(sx,sy){const s=stars.find(s=>Math.hypot(s.x-sx,s.y-sy)<38);if(!s)return false;stars=stars.filter(x=>x!==s);const n=gain('gold',Math.max(8,goldCap()*.012));gain('hearts',1);const[x,y]=toWorld(sx,sy);floatText(x,y,'+'+n,'#ffe27a');puff(x,y);sfx.coin();return true}

/* ---------- Objets de fête cachés sur la carte ---------- */
let tokens=[],tokenAt=0;
function feteTick(now){
  const f=feteNow(now);if(!f||S.tu){tokens=[];return}
  if(tokens.length&&tokens[0].k!==f.it)tokens=[];
  if(now>tokenAt&&tokens.length<4){tokenAt=now+rnd(18,35)*1e3;const c=[];for(let x=0;x<N;x++)for(let y=0;y<N;y++)if(free(x,y)&&!tokens.some(t=>t.x===x&&t.y===y))c.push([x,y]);if(c.length){const[x,y]=pick(c);tokens.push({x,y,k:f.it,t:0})}}
}
function drawToken(c,t,dt){t.t+=dt;const[x,y]=P(t.x+.5,t.y+.5),k=Math.min(1,t.t*2),h=CALM?0:Math.abs(Math.sin(T*2.500+t.x))*6;ell(c,x,y,12,5,'#1f4a1a40');glow(c,x,y-14-h,26,.45);ICON[t.k](c,x,y-15-h,13*k)}
function tapToken(near){
  const t=tokens.find(t=>{const[x,y]=P(t.x+.5,t.y+.5);return near(x,y-14,24)});if(!t)return false;
  const f=feteNow();tokens=tokens.filter(x=>x!==t);if(!f)return true;S.sea[f.k]=(S.sea[f.k]||0)+1;const[x,y]=P(t.x+.5,t.y+.5);puff(x,y-14);floatText(x,y-20,`${S.sea[f.k]} ${f.its}`);sfx.heart();vib(12);save();
  const go=f.shop.find(([,c])=>c===S.sea[f.k]);if(go||S.sea[f.k]===1)toast(go?`Assez de ${f.its} pour une surprise ! Regarde dans Menu, Fête.`:f.d,1);refresh();return true;
}
