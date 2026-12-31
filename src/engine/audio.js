/* =====================================================================
   4. SONS (Web Audio, tout est synthétisé)
   ===================================================================== */
let AC=null, muted=store.get('mute')==='1';
const opt=(()=>{const d={mus:1,vib:1,amb:1,voix:0,gau:0,txt:0,obj:1};try{const o=JSON.parse(store.get('opt'));for(const k in d)if(o&&k in o)d[k]=k==='txt'?clamp(Math.round(+o[k])||0,0,2):o[k]?1:0}catch(e){}return d})();
const setOpt=(k,v)=>{opt[k]=v;store.set('opt',JSON.stringify(opt))};
const vib=p=>{if(opt.vib&&navigator.userActivation?.hasBeenActive!==false)try{navigator.vibrate?.(p)}catch(e){}};
function audio(){
  if(muted)return null;
  try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume().catch(()=>{})}catch(e){return null}
  return AC;
}
function tone(f0,f1,at,dur,type='sine',vol=.09){
  const a=audio();if(!a)return;const t=a.currentTime+at,o=a.createOscillator(),g=a.createGain();
  o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  o.connect(g).connect(a.destination);o.start(t);o.stop(t+dur+.02);
}
function noise(at,dur,freq,vol=.1){
  const a=audio();if(!a)return;const n=Math.floor(a.sampleRate*dur),buf=a.createBuffer(1,n,a.sampleRate),d=buf.getChannelData(0);
  for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n);
  const s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=buf;f.type='lowpass';f.frequency.value=freq;g.gain.value=vol;
  s.connect(f).connect(g).connect(a.destination);s.start(a.currentTime+at);
}
const sfx={
  click(){tone(520,620,0,.06,'triangle',.05)},
  coin(){vib(8);tone(990,990,0,.07,'square',.03);tone(1320,1320,.07,.18,'square',.03)},
  food(){tone(420,640,0,.09,'sine',.1);tone(560,840,.08,.12,'sine',.1)},
  heart(){tone(660,880,0,.15,'sine',.08);tone(880,1180,.12,.22,'sine',.08)},
  build(){[0,.16,.32].forEach(t=>{noise(t,.07,1400,.22);tone(190,120,t,.09,'square',.05)})},
  splash(){noise(0,.25,2600,.09);tone(700,300,0,.18,'sine',.04)},
  photo(){noise(0,.05,5000,.2);noise(.09,.06,3000,.16)},
  done(){vib(15);[523,659,784].forEach((f,i)=>tone(f,f,i*.09,.2,'triangle',.09))},
  fanfare(){vib([20,40,30]);[[523,0],[523,.13],[659,.26],[784,.39],[1047,.58]].forEach(([f,t],i)=>{tone(f,f,t,i===4?.6:.18,'triangle',.1);tone(f/2,f/2,t,i===4?.6:.18,'square',.025)})},
  no(){vib([25,30,25]);tone(260,190,0,.16,'triangle',.08)},
  bump(){vib(45);noise(0,.15,500,.3);tone(150,70,0,.16,'square',.05)},
  brush(){noise(0,.06,3200,.05)},
  rain(){noise(0,2.5,1800,.05)},
  /* k = hauteur : 1.5 pour un bébé. Le nombre de cris, la hauteur et la courbe changent à chaque fois */
  cry(sp,k=1){const[w,a,b,d,n]=AN[sp].cry,m=Math.max(1,n+pick([-1,0,0,1])),h=k*rnd(.92,1.1),v=w==='sine'?.09:w==='triangle'?.08:.035,r=pick([1,1,1.120,.9]);let t=0;
    for(let i=0;i<m;i++){const l=d*rnd(.85,1.2);tone(a*h*(i%2?r:1),b*h*(i%2?r:1),t,l,w,v*(1-i*.08));if(w==='sawtooth'){tone(a*h*.5,b*h*.5,t,l,'triangle',.05);noise(t,l*.8,500,.05)}t+=l+rnd(.03,.09)}}
};
/* ---------- Musique : une petite mélodie par biome, composée à la volée ---------- */
let mNext=0,mStep=0,mWho='';
function nearBiome(){
  if(slot<0)return'accueil';let k='foret',d=1e9;const s=sel&&byId(sel);if(s&&isEnc(s.t))return s.t;
  for(const b of S.b)if(isEnc(b.t)&&b.l){const[x,y]=P(b.x+1.500,b.y+1.500),e=Math.hypot(x-cam.x,(y-cam.y)*1.500);if(e<d){d=e;k=b.t}}return k;
}
function music(){
  if(muted||!opt.mus||!AC||AC.state!=='running'||document.hidden)return;
  const now=AC.currentTime;if(mNext<now){mNext=now+.08}
  while(mNext<now+.7){
    if(mStep%16===0)mWho=nearBiome();
    const m=TUNES[mWho],i=mStep%16,bar=Math.floor(mStep/16)%4,r=seeded(mWho.length*97+mWho.charCodeAt(0)*13+(bar%2)*7+bar),l=60/m.b/2,at=mNext-now,soft=night()>.5?.7:1;
    let v=0;for(let k=0;k<=i;k++)v=r();const f=n=>m.r*2**(n/12);
    if(i%8===0){const b=f([0,-3,-5,0][bar])/2;tone(b,b,at,l*5,'sine',.045*soft)}if(i%8===4)tone(f([7,4,2,7][bar])/2,f([7,4,2,7][bar])/2,at,l*2.500,'sine',.025*soft);
    if(v<(i%2?.34:.72)){const n=m.s[Math.floor(v*1000)%m.s.length];tone(f(n),f(n),at,l*(v<.2?2.600:1.300),m.w,.024*soft)}
    mNext+=l;mStep++;
  }
}
