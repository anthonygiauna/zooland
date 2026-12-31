/* =====================================================================
   4. SONS (Web Audio, tout est synthétisé)
   ===================================================================== */
let AC=null, muted=store.get('mute')==='1';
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
  coin(){tone(990,990,0,.07,'square',.03);tone(1320,1320,.07,.18,'square',.03)},
  food(){tone(420,640,0,.09,'sine',.1);tone(560,840,.08,.12,'sine',.1)},
  heart(){tone(660,880,0,.15,'sine',.08);tone(880,1180,.12,.22,'sine',.08)},
  build(){[0,.16,.32].forEach(t=>{noise(t,.07,1400,.22);tone(190,120,t,.09,'square',.05)})},
  done(){[523,659,784].forEach((f,i)=>tone(f,f,i*.09,.2,'triangle',.09))},
  fanfare(){[[523,0],[523,.13],[659,.26],[784,.39],[1047,.58]].forEach(([f,t],i)=>{tone(f,f,t,i===4?.6:.18,'triangle',.1);tone(f/2,f/2,t,i===4?.6:.18,'square',.025)})},
  no(){tone(260,190,0,.16,'triangle',.08)},
  bump(){noise(0,.15,500,.3);tone(150,70,0,.16,'square',.05)},
  brush(){noise(0,.06,3200,.05)},
  rain(){noise(0,2.5,1800,.05)},
  cry(sp){const[w,a,b,d,n]=AN[sp].cry;for(let i=0;i<n;i++)tone(a*rnd(.95,1.05),b,i*(d+.05),d,w,w==='sine'?.09:w==='triangle'?.08:.035)}
};
