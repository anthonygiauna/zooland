/* =====================================================================
   5. DESSINS VECTORIELS (animaux, bâtiments) mis en cache
   ===================================================================== */
const TW=48, TH=24;                 // demi-largeur et demi-hauteur d'une case
const P=(x,y,z=0)=>[(x-y)*TW,(x+y)*TH-z];
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.ceil(w);c.height=Math.ceil(h);return c};
function poly(c,pts,f,s,lw=1.5){c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=lw;c.lineJoin='round';c.stroke()}}
function ell(c,x,y,rx,ry,f,rot=0){c.beginPath();c.ellipse(x,y,rx,ry,rot,0,Math.PI*2);c.fillStyle=f;c.fill()}
function curve(c,pts,s,lw){c.beginPath();c.moveTo(pts[0],pts[1]);c.quadraticCurveTo(pts[2],pts[3],pts[4],pts[5]);c.strokeStyle=s;c.lineWidth=lw;c.lineCap='round';c.stroke()}
function rrect(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}

/* ---------- Animaux : personnage assis, dessiné dans une boîte de 100 unités ---------- */
const ART={
  capybara:{c:'#b07a4b',d:'#8a5a34',b:'#cf9d6c',ear:'tiny',in:'#8a5a34',mz:'#c4905f',big:1,no:'#4a3226',s:1},
  flamant:{c:'#ff93ab',d:'#f0718f',b:'#ffc2cf',ear:'',hook:1,tuft:1,feet:'#ff7f9b',s:1},
  hippo:{c:'#a58ba8',d:'#84698a',b:'#d9b8c6',ear:'tiny',in:'#e9b7c0',mz:'#d9b0c0',big:2,no:'#6b4f70',s:1.16},
  ornitho:{c:'#8a5f45',d:'#6c4630',b:'#d9b48c',ear:'',bill:'#7f8792',feet:'#e08e3a',tail:'beaver',tip:'#6c4630',s:.96},
  lapin:{c:'#cdb49c',d:'#a98d74',b:'#fff4e6',ear:'long',in:'#f3b3ad',mz:'#fff4e6',no:'#e27c86',s:.86},
  renard:{c:'#f27d30',d:'#5a3322',b:'#fff3e2',ear:'point',in:'#5a3322',mz:'#fff3e2',cheek:'#fff3e2',no:'#3a2620',tail:'fox',tip:'#fff3e2',feet:'#5a3322',limb:1,s:.92},
  ours:{c:'#95603a',d:'#74472a',b:'#c6946a',ear:'round',in:'#c6946a',mz:'#dcb288',no:'#3a2620',s:1.1},
  cerf:{c:'#c08450',d:'#8d5b34',b:'#fbe9cd',ear:'side',in:'#f0c9a4',mz:'#fbe9cd',no:'#3a2620',antler:1,spots:'#f4d9b0',s:1.08},
  suricate:{c:'#dcb583',d:'#7a5a3e',b:'#fbeed6',ear:'tiny',in:'#7a5a3e',mz:'#fbeed6',no:'#4a3226',mask:'#7a5a3e',s:.84},
  zebre:{c:'#fbfbf8',d:'#3b3b42',b:'#fbfbf8',ear:'side',in:'#e5b8b0',mz:'#75757f',no:'#2c2c32',stripes:'#3b3b42',crest:'#3b3b42',feet:'#3b3b42',big:1,s:1.04},
  elephant:{c:'#a3b0c0',d:'#7c8a9c',b:'#c3cdd8',ear:'fan',in:'#e3b8bd',trunk:1,s:1.18},
  lion:{c:'#f3bb55',d:'#a85c21',b:'#fdE6b4',ear:'round',in:'#fbdc9e',mz:'#fdeecb',no:'#7a3a20',mane:'#b9621f',tail:'tuft',tip:'#a85c21',s:1.12},
  tortue:{c:'#8ccb62',d:'#55953a',b:'#f5e6a6',ear:'',shell:'#a8693a',s:.92,mouth:1},
  loutre:{c:'#8d6243',d:'#6d4830',b:'#e6cba6',ear:'tiny',in:'#c79b78',mz:'#f1dcbb',no:'#3a2620',wh:1,s:.9},
  dauphin:{c:'#63a7d6',d:'#3f81b3',b:'#e9f7fd',ear:'',fin:1,beakD:1,s:1.02},
  axolotl:{c:'#ffb6c8',d:'#f0809f',b:'#ffdce5',ear:'gill',in:'#ee5c86',s:.9,mouth:1},
  pingouin:{c:'#37455c',d:'#273247',b:'#ffffff',ear:'',face:'#ffffff',beak:'#ffa62b',feet:'#ffa62b',neck:'#ffd95e',s:.92},
  phoque:{c:'#dfe6ec',d:'#a9b7c4',b:'#f8fbfd',ear:'',mz:'#ffffff',no:'#39424d',wh:1,s:.94,spots:'#bccad6'},
  polaire:{c:'#fdfbf4',d:'#d5d9d9',b:'#ffffff',ear:'round',in:'#dcd4cc',mz:'#ffffff',no:'#2d3038',s:1.14},
  panthere:{c:'#dfe1e4',d:'#8f949d',b:'#ffffff',ear:'round',in:'#efc9c4',mz:'#ffffff',no:'#d08088',ros:'#6f757f',tail:'long',tip:'#6f757f',wh:1,s:1.05},
  singe:{c:'#9b6238',d:'#784825',b:'#f2cfa4',ear:'ape',in:'#f2cfa4',face:'#f2cfa4',no:'#784825',tail:'long',tip:'#784825',s:.88},
  roux:{c:'#d35f2b',d:'#4f2b20',b:'#4f2b20',ear:'round',in:'#fff2df',earc:'#fff2df',mz:'#fff2df',cheek:'#fff2df',no:'#33201a',tail:'ring',tip:'#8a3818',feet:'#4f2b20',limb:1,brow:'#fff2df',s:.94},
  panda:{c:'#fffdf7',d:'#33333b',b:'#fffdf7',ear:'round',earc:'#33333b',in:'#33333b',mz:'#fffdf7',no:'#2a2a30',mask:'#33333b',arm:'#33333b',feet:'#33333b',s:1.08},
  tigre:{c:'#ff9436',d:'#3a2a26',b:'#fff4e0',ear:'round',in:'#fff4e0',mz:'#fff4e0',no:'#c85a5a',stripes:'#3a2a26',few:1,tail:'long',tip:'#3a2a26',wh:1,s:1.1},
  poule:{c:'#fffaf0',d:'#e3d2b6',b:'#ffffff',ear:'',beak:'#ffa62b',feet:'#ffa62b',comb:'#e8364f',s:.84},
  cochon:{c:'#ffb6bf',d:'#ee8f9d',b:'#ffd3d8',ear:'flop',in:'#ee8f9d',mz:'#ff96a5',big:1,no:'#c4566a',s:1},
  mouton:{c:'#f8f1e4',d:'#5d4c48',b:'#fffaf0',ear:'side',in:'#e8b9a6',face:'#efcdab',wool:1,no:'#7c5a48',feet:'#5d4c48',s:1.02},
  vache:{c:'#fffdf8',d:'#3b3b42',b:'#ffffff',ear:'side',in:'#f0b8b4',mz:'#ffc2c0',big:1,no:'#b3686a',patches:'#3b3b42',horns:1,feet:'#3b3b42',s:1.14},
  crabe:{c:'#f0583f',d:'#c43c2a',b:'#ff9d7e',ear:'',claws:1,mouth:1,s:.86},
  globe:{c:'#ffd45e',d:'#dd9f22',b:'#fffbe6',ear:'',spikes:1,flip:1,mouth:1,s:.94},
  pieuvre:{c:'#b57be0',d:'#8a50bb',b:'#dcb8f5',ear:'',tent:1,mouth:1,spots:'#d9b0f2',s:1.02},
  baleine:{c:'#4f83c4',d:'#35629c',b:'#dcebf8',ear:'',flip:1,spout:1,belly:1,mouth:1,s:1.2},
  fou:{c:'#8b6f5a',d:'#5f4a3b',b:'#ffffff',ear:'',face:'#fff4e2',beak:'#7fb4cc',feet:'#38a6e2',s:.92},
  iguane:{c:'#6fae5a',d:'#467f38',b:'#cfe39c',ear:'',spine:'#d9643f',tail:'long',tip:'#467f38',spots:'#4f8f3f',mouth:1,s:.98},
  salamandre:{c:'#34343e',d:'#1f1f27',b:'#56565f',ear:'',blobs:'#ffd43b',eyeW:1,tail:'long',tip:'#ffd43b',mouth:1,s:.9},
  komodo:{c:'#8f8062',d:'#665a40',b:'#bdae88',ear:'',tail:'long',tip:'#665a40',spots:'#6f6246',tongue:1,mouth:1,s:1.16},
  bouquetin:{c:'#a88a68',d:'#7b6148',b:'#e9dcc6',ear:'side',in:'#e5bfa6',mz:'#f1e6d4',no:'#4a3226',ibex:'#6b5546',goatee:'#7b6148',feet:'#54433a',s:1.06},
  marmotte:{c:'#a87b4f',d:'#7d5836',b:'#e2c193',ear:'tiny',in:'#7d5836',mz:'#f3e2c4',cheek:'#c79c6c',no:'#3a2620',teeth:1,tail:'beaver',tip:'#7d5836',s:.88},
  lynx:{c:'#d3a873',d:'#9a7448',b:'#fbf0dc',ear:'point',in:'#4a3830',tuftE:'#33261f',mz:'#fff8ec',cheek:'#fff3df',no:'#b3686a',spots:'#8b653d',ros:'#8b653d',wh:1,s:1.02},
  aigle:{c:'#8a5f3c',d:'#6a4629',b:'#b58a5c',ear:'',face:'#c99a5c',beak:'#ffc02e',feet:'#ffc02e',top:'#c99a5c',browE:'#6a4629',s:1.04},
  perroquet:{c:'#f0463c',d:'#2f8fe0',b:'#ffd65a',ear:'',face:'#fff6ea',beak:'#3d3a40',feet:'#6b6570',tuft:1,s:.9},
  toucan:{c:'#2e2f3a',d:'#1e1f28',b:'#ffffff',ear:'',face:'#ffffff',bbill:'#ff9a2e',feet:'#4fa3c9',s:.92},
  colibri:{c:'#2fbf8a',d:'#1b8f72',b:'#e9fff4',ear:'',nbeak:'#3b3b46',neck:'#e0436a',feet:'#5a5560',s:.74},
  paon:{c:'#2a7fd0',d:'#1c5aa0',b:'#3fa3e6',ear:'',face:'#eaf6ff',beak:'#e8b85c',feet:'#9a8a78',crown:'#2a7fd0',roue:'#2fa36b',oeil:'#2a5fc0',s:1.04},
  chauve:{c:'#6b4f63',d:'#4c3648',b:'#c79a6d',ear:'huge',in:'#e7a9b4',mz:'#c79a6d',no:'#33222e',wings:'#4c3648',fang:1,s:.86},
  herisson:{c:'#f0d9b5',d:'#c9a578',b:'#fff3dd',ear:'tiny',in:'#e5b7a0',quill:'#7a5a40',mz:'#fff3dd',no:'#33261f',s:.8},
  hibou:{c:'#9a7550',d:'#74543a',b:'#e0c69c',ear:'',face:'#e0c69c',rings:'#fbeccb',beak:'#e8a02e',feet:'#e8a02e',horn2:'#74543a',s:1},
  fennec:{c:'#f3d9a8',d:'#d3ac6c',b:'#fffaf0',ear:'huge',in:'#f6bfb0',mz:'#fffaf0',cheek:'#fffaf0',no:'#3a2620',tail:'fox',tip:'#7a5a3e',s:.8},
  licorne:{c:'#ffffff',d:'#d9cdf2',b:'#fff6fd',ear:'side',in:'#ffc2dc',mz:'#ffe3ef',big:1,no:'#d98cb0',uni:1,hair:['#ff8fc0','#ffd65a','#7fd6f2','#b98cf0'],feet:'#c9b0f0',s:1.1},
  phenix:{c:'#ff8a2e',d:'#e84a2e',b:'#ffd65a',ear:'',face:'#ffe9a8',beak:'#ffc02e',feet:'#d98a1e',flame:1,s:1.04},
  dragon:{c:'#6f6be0',d:'#4a44b0',b:'#c9c6ff',ear:'',wings:'#8f8bf2',horns:1,spine:'#ffd65a',spots:'#fff0a0',mouth:1,tail:'long',tip:'#ffd65a',s:1.18}
};
/* Retouches des bébés : ni bois, ni cornes, ni crinière, et leur vraie couleur de naissance */
const BABY={cerf:{spots:'#fff',dots:'#fff8e8'},lion:{ros:'#d99a45'},poule:{c:'#ffe05a',d:'#f2bd2e',b:'#fff0a0'},flamant:{c:'#d8cfd0',d:'#b8aaae',b:'#efe8e8',feet:'#8f8489'},pingouin:{c:'#97a5b8',d:'#7d8ba0',neck:0},phoque:{c:'#ffffff',d:'#dbe4ea',spots:0},
  fou:{c:'#ffffff',d:'#dfe4e6',b:'#ffffff'},aigle:{c:'#f2ebdf',d:'#cfc3b0',b:'#ffffff',face:'#ffffff',top:0},hibou:{c:'#efe6d6',d:'#cdbda2',b:'#ffffff',horn2:0},perroquet:{c:'#f58a80',b:'#ffe9a8'},toucan:{bbill:'#ffc98a'},cochon:{ros:'#ee8f9d'},tigre:{},ours:{neck:'#f0dcc0'},
  licorne:{hair:['#ffb8d8','#ffe9a0','#b8e9f7']},phenix:{c:'#ffb36a',d:'#ff7f5c'},paon:{c:'#c9ab7c',d:'#a3875c',b:'#efe0c0'},bouquetin:{goatee:0}};
/* Dessin d'une race = dessin de l'espèce + retouches */
const artCache={};
const artOf=(sp,ra=0,ne=0)=>{const k=sp+ra+(ne?'b':'');return artCache[k]||(artCache[k]={...ART[sp],...(AN[sp].races[ra]?.a||{}),...(ne?{antler:0,horns:0,mane:0,roue:0,ibex:0,comb:0,flame:ART[sp].flame?2:0,baby:1,...(ra?{}:BABY[sp])}:{})})};
/* Plumes, piquants et ailes, communs à toutes les vues */
function paintWings(c,a){
  for(const s of[-1,1]){c.beginPath();c.moveTo(s*12,-30);c.quadraticCurveTo(s*30,-66,s*52,-58);c.quadraticCurveTo(s*48,-44,s*52,-30);c.quadraticCurveTo(s*42,-34,s*38,-20);c.quadraticCurveTo(s*30,-26,s*24,-14);c.closePath();c.fillStyle=a.wings;c.fill();curve(c,[s*14,-30,s*32,-48,s*50,-56],'#ffffff40',2);curve(c,[s*16,-28,s*30,-36,s*38,-24],'#ffffff40',2)}
}
function paintRoue(c,a){for(let i=0;i<13;i++){const t=Math.PI*(1+i/12),x=Math.cos(t),y=Math.sin(t);curve(c,[0,-24,x*24,-24+y*30,x*46,-28+y*64],a.roue,9);ell(c,x*46,-30+y*64,8,9,a.roue,t+1.57);ell(c,x*46,-30+y*64,5,6,'#ffd65a',t+1.57);ell(c,x*45,-29+y*63,3,3.600,a.oeil)}}
function paintFlames(c,k){for(const[x,y,h,f]of[[-26,-34,34,'#ff5a2e'],[26,-34,34,'#ff5a2e'],[-14,-64,34,'#ff8a2e'],[14,-64,34,'#ff8a2e'],[0,-68,k>1?22:38,'#ffd65a']]){c.beginPath();c.moveTo(x-11,y);c.quadraticCurveTo(x-13,y-h*.6,x+x*.35,y-h);c.quadraticCurveTo(x+13,y-h*.5,x+11,y);c.closePath();c.fillStyle=f;c.fill()}}
function paintAnimal(c,sp,blink,ra,cos,ne){
  const a=artOf(sp,ra,ne), E=(x,y,rx,ry,f,r=0)=>ell(c,x,y,rx,ry,f,r);
  const both=fn=>{fn();c.save();c.scale(-1,1);fn();c.restore()};
  if(cos==='cape'){c.beginPath();c.moveTo(-15,-38);c.quadraticCurveTo(-44,-14,-36,2);c.quadraticCurveTo(-18,-4,0,2);c.quadraticCurveTo(18,-4,36,2);c.quadraticCurveTo(44,-14,15,-38);c.closePath();c.fillStyle='#d8323f';c.fill();both(()=>curve(c,[17,-32,30,-16,27,-3],'#a81f2c',2))}
  if(cos==='ailes')both(()=>{E(30,-16,15,13,'#7a3fb0',.5);E(30,-16,11,9,'#ffb0d8',.5);E(35,-44,20,15,'#7a3fb0',-.6);E(34,-44,16,11,'#ff7fc0',-.6);E(40,-48,4.500,4.500,'#ffe05a');E(32,-15,3.500,3.500,'#ffe05a')});
  if(a.roue)paintRoue(c,a);if(a.wings)paintWings(c,a);if(a.flame)paintFlames(c,a.flame);
  if(a.quill){for(let i=0;i<30;i++){const t=i/30*6.283,x=Math.cos(t),y=Math.sin(t);poly(c,[[x*24-y*5,-40+y*32+x*5],[x*39,-41+y*46],[x*24+y*5,-40+y*32-x*5]],i%2?a.quill:'#5a4230')}E(0,-40,32,38,a.quill)}
  if(a.baby){c.save();c.scale(.84,.8)}
  // queue
  if(a.tail==='fox'||a.tail==='ring'){
    c.beginPath();c.moveTo(10,-8);c.bezierCurveTo(52,2,58,-36,34,-52);c.bezierCurveTo(38,-34,26,-28,10,-24);c.closePath();c.fillStyle=a.c;c.fill();
    c.save();c.clip();if(a.tail==='fox')E(35,-50,13,14,a.tip);else for(let i=0;i<4;i++)curve(c,[14+i*9,4-i*9,28+i*7,-10-i*11,14+i*8,-34-i*9],a.tip,4.5);c.restore();
  }
  if(a.tail==='long'||a.tail==='tuft'){curve(c,[12,-8,50,-4,38,-36],a.c,7);E(38,-38,a.tail==='tuft'?7:4.5,a.tail==='tuft'?8:6,a.tip)}
  if(a.tail==='beaver')E(30,-14,20,9,a.tip,-.5);
  if(a.shell){E(0,-26,34,29,'#7d4825');E(0,-28,31,26,a.shell);c.save();c.beginPath();c.ellipse(0,-28,31,26,0,0,7);c.clip();for(const[x,y]of[[-26,-34],[26,-34],[-28,-14],[28,-14]])E(x,y,8,8,a.plate||'#c98b52');c.restore()}
  if(a.wool)for(let i=0;i<11;i++){const t=i/11*6.283;E(Math.cos(t)*20,-22+Math.sin(t)*17,9,9,a.c)}
  if(a.tent)both(()=>{for(const[x,y,u,v]of[[27,-4,33,-14],[19,1,30,-2],[8,3,16,6]])curve(c,[6,-18,x,y+4,u,v],a.d,8)});
  if(a.claws)both(()=>{for(const y of[-22,-15,-8])curve(c,[18,y,30,y-3,32,y+8],a.d,4)});
  if(a.spikes){for(let i=0;i<16;i++){const t=i/16*6.283,x=Math.cos(t),y=Math.sin(t);poly(c,[[x*20-y*4,-21+y*19+x*4],[x*30,-21+y*28],[x*20+y*4,-21+y*19-x*4]],a.d)}for(let i=8;i<17;i++){const t=i/16*6.283,x=Math.cos(t),y=Math.sin(t);poly(c,[[x*26-y*4,-54+y*23+x*4],[x*36,-54+y*33],[x*26+y*4,-54+y*23-x*4]],a.d)}}
  // corps
  E(0,-21,22,21,a.c);E(0,-17,14,15,a.b);
  if(a.neck)E(0,-32,14,7,a.neck);
  if(a.stripes)both(()=>{for(const y of[-30,-22,-14])curve(c,[22,y,16,y-1,12,y+3],a.stripes,3)});
  both(()=>{E(11,-4,9.5,5.5,a.feet||a.d);if(!a.feet)E(11,-5,8,4.4,a.c)});
  if(a.blobs)both(()=>{E(15,-30,4,3,a.blobs);E(18,-18,3.500,4,a.blobs)});
  if(a.patches)E(-13,-28,8,9,a.patches,.4);
  if(a.claws)both(()=>{curve(c,[18,-24,30,-26,33,-36],a.c,7);E(35,-45,10,11,a.c,.3);poly(c,[[33,-60],[37,-45],[43,-59]],'#ffffff00');c.beginPath();c.moveTo(36,-44);c.lineTo(33,-58);c.lineTo(42,-58);c.closePath();c.fillStyle=a.d;c.fill()});
  else both(()=>{if(a.tent)return;if(a.beak||a.fin||a.shell||a.hook||a.flip||sp==='phoque'){E(23,-21,6,14,a.shell?a.c:a.d,-.55)}else E(17,-23,6,12,a.arm||(a.limb?a.feet:a.d),-.35)});
  if(a.dots)both(()=>{for(const[x,y]of[[17,-32],[20,-24],[18,-15],[12,-37]])E(x,y,2.200,2.200,a.dots)});
  if(a.baby){c.restore();c.save();c.translate(0,8)}
  // éléments derrière la tête
  if(a.ibex)both(()=>{curve(c,[8,-73,14,-104,40,-88],a.ibex,8);for(let i=0;i<4;i++)curve(c,[11+i*6,-86-i*2+i*i,14+i*6,-89-i*2+i*i,16+i*6,-84-i*2+i*i],'#ffffff45',1.800)});
  if(a.hair)for(let i=0;i<9;i++){const t=2.500+i/8*3.900;E(Math.cos(t)*27,-55+Math.sin(t)*25,9,10,a.hair[i%a.hair.length])}
  if(a.crown)for(const i of[-2,-1,0,1,2]){curve(c,[i*2,-76,i*4,-86,i*6,-91+Math.abs(i)],a.d,1.800);E(i*6,-93+Math.abs(i),2.800,2.800,a.crown)}
  if(a.horn2)both(()=>poly(c,[[8,-74],[24,-92],[26,-66]],a.horn2,a.horn2,3));
  if(a.mane){for(let i=0;i<14;i++){const t=i/14*6.283;E(Math.cos(t)*29,-54+Math.sin(t)*27,10,10,a.mane)}E(0,-54,33,30,a.mane)}
  if(a.antler)both(()=>{curve(c,[10,-72,16,-88,28,-96],'#8a6239',4.5);curve(c,[16,-84,22,-84,30,-83],'#8a6239',4);curve(c,[13,-78,8,-90,12,-98],'#8a6239',4)});
  if(a.comb)for(const[x,y,r]of[[-8,-78,6],[1,-82,7],[9,-78,6]])E(x,y,r,r+1,a.comb);
  if(a.horns)both(()=>{curve(c,[14,-72,28,-76,28,-90],'#d9c39a',7);curve(c,[14,-72,28,-76,28,-90],'#f6e8c8',4)});
  if(a.spine)for(const[x,y]of[[-14,-76],[-7,-81],[0,-83],[7,-81],[14,-76]])poly(c,[[x-5,y+6],[x*1.100,y-10],[x+5,y+6]],a.spine,a.spine,2);
  if(a.spout){curve(c,[0,-76,-2,-92,-13,-93],'#8fd6f2',4);curve(c,[0,-76,2,-92,13,-93],'#8fd6f2',4);E(-14,-90,3,4,'#8fd6f2');E(14,-90,3,4,'#8fd6f2')}
  if(a.wool)for(let i=7;i<18;i++){const t=i/16*6.283;E(Math.cos(t)*25,-56+Math.sin(t)*22,9.500,9.500,a.c)}
  if(a.fin){c.beginPath();c.moveTo(-8,-74);c.quadraticCurveTo(-4,-96,16,-94);c.quadraticCurveTo(8,-84,12,-72);c.fillStyle=a.d;c.fill()}
  both(()=>{switch(a.ear){
    case'long':E(11,-86,7,19,a.c,.14);E(11,-85,3.6,14,a.in,.14);break;
    case'point':poly(c,[[8,-74],[25,-94],[29,-62]],a.c,a.c,4);poly(c,[[15,-74],[24,-88],[26,-68]],a.in);break;
    case'huge':poly(c,[[4,-72],[30,-108],[33,-60]],a.c,a.c,6);poly(c,[[12,-72],[29,-99],[30,-64]],a.in,a.in,2);break;
    case'flop':poly(c,[[6,-74],[27,-86],[30,-64]],a.c,a.c,5);poly(c,[[16,-72],[27,-82],[31,-60]],a.in,a.in,3);break;
    case'round':E(20,-74,9.5,9.5,a.earc||a.c);E(20,-73,5.5,5.5,a.in);break;
    case'tiny':E(23,-68,6,6,a.c);E(23,-68,3.2,3.2,a.in);break;
    case'side':E(27,-70,6.5,13,a.c,1);E(27.500,-70,3.4,9,a.in,1);break;
    case'fan':E(33,-54,17,21,a.d,-.15);E(33,-53,12,15,a.in,-.15);break;
    case'fanS':E(29,-54,11,15,a.d,-.1);E(29,-53,7.5,11,a.in,-.1);break;
    case'ape':E(28,-54,9,9.5,a.c);E(28,-54,5.5,6,a.in);break;
    case'gill':for(const[x,y,r]of[[33,-70,.9],[38,-56,1.5],[33,-43,2.1]]){E(x,y,5,13,a.d,r);E(x,y,2.4,9,a.in,r)}break}});
  if(a.tuftE)both(()=>curve(c,[24,-90,26,-98,29,-104],a.tuftE,4));
  // tête
  E(0,-54,28,24.500,a.c);
  c.save();c.beginPath();c.ellipse(0,-54,28,24.500,0,0,7);c.clip();
  if(a.cheek)both(()=>E(20,-42,17,14,a.cheek));
  if(a.patches){E(16,-62,14,14,a.patches,.3)}
  if(a.belly){E(0,-33,24,14,a.b);for(const x of[-10,-3.500,3.500,10])curve(c,[x,-38,x*1.050,-34,x*1.100,-30],'#a9c6e0',1.500)}
  if(a.blobs)both(()=>{E(9,-74,5,3.500,a.blobs);E(23,-64,4,4,a.blobs);E(25,-46,3,4,a.blobs)});
  if(a.shag)for(const x of[-12,-6,0,6,12])E(x,-72,5,11,a.shag,x*.02);
  if(a.top)E(0,-70,28,16,a.top);
  if(a.face)both(()=>E(10,-51,14,16,a.face));
  if(a.rings)both(()=>{E(11,-57,12.500,12.500,a.d);E(11,-57,10.500,10.500,a.rings)});
  if(a.stripes){both(()=>{for(const[y,k]of a.few?[[-58,17],[-50,18],[-43,17]]:[[-66,13],[-58,16],[-50,17],[-42,15]])curve(c,[30,y-2,24,y,k,y+2],a.stripes,3.6)});for(const x of[-7,0,7])curve(c,[x,-80,x*.9,-74,x*.6,-68],a.stripes,3.4)}
  if(a.ros){both(()=>{for(const[x,y]of[[8,-73],[18,-67],[24,-56],[25,-46]])E(x,y,2.700,2.300,a.ros)});E(0,-69,2.500,2.500,a.ros)}
  if(a.spots)both(()=>{E(13,-72,2.500,2,a.spots);E(20,-66,2.300,2,a.spots)});
  if(a.mask)both(()=>E(12,-56,8.500,9.500,a.mask,.4));
  c.restore();
  if(a.ros)both(()=>{E(16,-28,2.500,2.200,a.ros);E(18,-17,2.500,2.200,a.ros)});
  if(a.crest)for(let i=-2;i<3;i++)E(i*4,-79+Math.abs(i),3.500,7,a.crest,i*.15);
  if(a.brow)both(()=>E(11,-67,5,3,a.brow,-.2));
  // museau
  if(a.tuft)for(const i of[-1,0,1])curve(c,[i*3,-77,i*6,-86,i*9,-88],a.d,4);
  if(a.mz)E(0,-44,a.big===2?20:a.big?15:12.500,a.big===2?13:a.big?11:9.500,a.mz);
  if(a.big===2)both(()=>{c.fillStyle='#fffdf4';rrect(c,5,-37,5,6,2);c.fill()});
  if(a.wool&&a.mz===undefined)for(const x of[-12,-4,4,12])E(x,-74+Math.abs(x)*.2,7,6,a.c);
  if(a.no){if(a.big)both(()=>E(a.big===2?8:5,a.big===2?-49:-47,2.200,2.800,a.no));else E(0,-48.500,4.300,3.200,a.no);curve(c,[0,-45,0,-41,-5,-40.500],a.no,1.800);curve(c,[0,-45,0,-41,5,-40.500],a.no,1.800)}
  if(a.teeth){c.fillStyle='#fffdf4';rrect(c,-3.500,-41,7,6,2);c.fill()}if(a.fang)both(()=>poly(c,[[3,-41],[6,-41],[4.500,-36.500]],'#fffdf4'));
  if(a.goatee)poly(c,[[-6,-35],[6,-35],[0,-22]],a.goatee,a.goatee,3);
  if(a.nbeak)poly(c,[[-4,-50],[4,-50],[0,-24]],a.nbeak,a.nbeak,2);
  if(a.bbill){c.beginPath();c.moveTo(-13,-52);c.quadraticCurveTo(0,-62,13,-52);c.quadraticCurveTo(15,-32,3,-25);c.quadraticCurveTo(-14,-32,-13,-52);c.fillStyle=a.bbill;c.fill();E(2,-29,5,5,'#3a2a26');curve(c,[-10,-43,0,-38,11,-43],'#00000040',2)}
  if(a.browE)both(()=>curve(c,[5,-65,12,-66,19,-62],a.browE,3.500));
  if(a.mouth)curve(c,[-7,-46,0,-39,7,-46],a.shell?'#386b22':a.eyeW?'#ff9f9f':a.belly?'#2f5a90':'#a8425e',2.200);
  if(a.tongue){curve(c,[0,-42,1,-36,-1,-32],'#ff6f8c',2.500);curve(c,[-1,-32,-3,-30,-5,-29],'#ff6f8c',1.600);curve(c,[-1,-32,1,-30,3,-29],'#ff6f8c',1.600)}
  if(a.wh)both(()=>{curve(c,[14,-44,22,-45,29,-43],'#6d625c',1);curve(c,[14,-41,21,-40,27,-37],'#6d625c',1)});
  if(a.beak){poly(c,[[-7,-50],[7,-50],[0,-39]],a.beak,a.beak,3);poly(c,[[-6,-47],[6,-47],[0,-39]],'#e88511')}
  if(a.beakD){E(0,-42,14,9,a.b);E(0,-46,14,7,a.c);curve(c,[-11,-43,0,-37,11,-43],'#2f668f',2)}
  if(a.bill){E(0,-41,21,9,'#00000030');E(0,-43,21,9,a.bill);E(-5,-46,10,3,'#ffffff50');both(()=>E(4,-45,1.500,1.200,'#33383f'));curve(c,[-15,-41,0,-35,15,-41],'#4b515a',1.800)}
  if(a.hook){c.beginPath();c.moveTo(-8,-51);c.quadraticCurveTo(0,-57,8,-51);c.quadraticCurveTo(10,-40,2,-31);c.quadraticCurveTo(-7,-39,-8,-51);c.fillStyle='#fff1e0';c.fill();c.beginPath();c.moveTo(-6,-41);c.quadraticCurveTo(2,-39,7.500,-42);c.quadraticCurveTo(7,-35,2,-30);c.quadraticCurveTo(-4,-35,-6,-41);c.fillStyle='#2f2a30';c.fill()}
  if(a.trunk){curve(c,[0,-48,2,-26,15,-24],a.d,13);curve(c,[0,-48,1,-27,14,-25],a.c,10);both(()=>curve(c,[9,-40,12,-34,15,-35],'#fffbe8',4))}
  // yeux et joues
  if(a.uni){poly(c,[[-5,-74],[5,-74],[0,-104]],'#ffd65a','#e8b02e',1.500);for(const y of[-80,-87,-94])curve(c,[-3.500,y,0,y+2,3.500,y-2],'#fff6d0',1.600);if(a.hair)for(const[x,y,i]of[[-9,-72,0],[9,-72,1],[0,-70,2]])E(x,y,8,6,a.hair[i%a.hair.length])}
  if(a.baby&&!blink){both(()=>{E(11,-55,6.200,7.200,a.mask||a.eyeW||a.patches||a.rings?'#fff':'#2a1c18');E(11,-55,5.600,6.600,'#2a1c18');E(9.300,-58,2.300,2.600,'#fff');E(13,-52,1.300,1.300,'#fff');E(20,-46,4.600,3,'#ff7f8a80')});curve(c,[0,-77,3,-86,9,-84],a.wool||a.quill?a.b:a.d,3)}
  else both(()=>{if(blink)curve(c,[7,-57,11,-53.500,15,-57],a.eyeW||a.mask&&sp==='panda'||a.patches?'#c9b8a8':'#2a1c18',2.400);else{if(a.mask||a.eyeW||a.patches)E(11,-57,5.800,6.400,'#fff');E(11,-57,4.700,5.600,'#2a1c18');E(9.600,-59.200,1.800,2,'#fff');E(12.400,-55,1,1,'#fff')}E(19,-48,4.200,2.800,'#ff7f8a66')});
  if(cos)paintCos(c,cos);
  if(a.baby)c.restore();
}
/* Accessoires fabriqués à l'Atelier */
function paintCos(c,k){
  const E=(x,y,rx,ry,f,r=0)=>ell(c,x,y,rx,ry,f,r);
  if(k==='echarpe'){c.fillStyle='#d8323f';rrect(c,8,-34,11,24,4);c.fill();c.fillStyle='#fff';c.fillRect(8,-19,11,4);E(0,-32,23,7,'#e8404c');for(const x of[-13,-3,7])E(x,-31.500,2.500,5.500,'#fff')}
  if(k==='fleur'){for(let i=0;i<6;i++)E(18+Math.cos(i*1.047)*7,-76+Math.sin(i*1.047)*7,5,5,'#ff6f9c');E(18,-76,4.500,4.500,'#ffe05a')}
  if(k==='badge'){poly(c,[[-15,-24],[-9,-24],[-7,-10],[-12,-14],[-17,-10]],'#3d7fd8');E(-12,-26,8,8,'#d99a1e');E(-12,-26.500,6.500,6.500,'#ffd65a');paw(c,-12,-27,4,'#b5700c')}
  if(k==='noeud'){poly(c,[[0,-30],[-16,-38],[-16,-23]],'#5a4bd0','#5a4bd0',3);poly(c,[[0,-30],[16,-38],[16,-23]],'#5a4bd0','#5a4bd0',3);E(0,-30.500,4.500,5,'#8a7cf0')}
  if(k==='paille'){E(0,-73,31,8,'#d9a544');E(0,-75,31,8,'#f5cf72');c.fillStyle='#f5cf72';rrect(c,-16,-94,32,20,9);c.fill();c.fillStyle='#e4574a';c.fillRect(-16,-82,32,6)}
  if(k==='bonnet'){c.beginPath();c.moveTo(-23,-72);c.quadraticCurveTo(-10,-104,22,-100);c.quadraticCurveTo(14,-90,23,-72);c.closePath();c.fillStyle='#e0303f';c.fill();c.fillStyle='#fff';rrect(c,-26,-78,52,10,5);c.fill();E(24,-98,7,7,'#fff')}
  if(k==='oreilles'){for(const s of[-1,1]){E(s*11,-90,7,18,'#fff',s*.15);E(s*11,-89,3.600,13,'#ffb0c4',s*.15)}curve(c,[-20,-72,0,-82,20,-72],'#ff8fb0',4)}
  if(k==='lunettes'){for(const s of[-1,1]){E(s*11,-57,9.500,8,'#e0436a');E(s*11,-57,7.500,6.200,'#33303f');E(s*11-2,-59.500,3,1.600,'#ffffff80')}curve(c,[-3,-58,0,-60,3,-58],'#e0436a',2.500)}
  if(k==='sorcier'){poly(c,[[-17,-74],[17,-74],[9,-94],[16,-106],[-3,-98]],'#5b3a94','#5b3a94',4);E(0,-73,31,7,'#4a2d7c');c.fillStyle='#ff9a2e';c.fillRect(-16,-81,32,6);E(4,-90,2.500,2.500,'#ffe05a')}
  if(k==='coeurs'){for(const s of[-1,1])for(const[r,f]of[[1,'#d9265c'],[.68,'#ff8fb4']]){c.save();c.translate(s*11,-57);c.scale(r,r);c.beginPath();c.moveTo(0,10);c.bezierCurveTo(-15,-1,-9,-12,0,-5);c.bezierCurveTo(9,-12,15,-1,0,10);c.fillStyle=f;c.fill();c.restore()}curve(c,[-3,-58,0,-60,3,-58],'#d9265c',2.500)}
  if(k==='fleurs'){curve(c,[-23,-68,0,-84,23,-68],'#4c9f3e',5);const F=['#ff6f91','#ffd24a','#a779e8','#fff','#ff9a5a'];for(let i=0;i<5;i++){const x=-20+i*10,y=-70-(1-Math.abs(i-2)/2)*7;for(let j=0;j<5;j++)E(x+Math.cos(j*1.257)*4,y+Math.sin(j*1.257)*4,3.200,3.200,F[i]);E(x,y,2.400,2.400,i===1?'#ff9a2e':'#ffe05a')}}
  if(k==='casque'){curve(c,[-27,-56,0,-106,27,-56],'#3a3f55',5);for(const s of[-1,1]){E(s*27,-54,6.500,10,'#3a3f55');E(s*28,-54,4,7,'#3fc4e0')}}
  if(k==='pirate'){c.beginPath();c.moveTo(-32,-72);c.quadraticCurveTo(-22,-98,0,-98);c.quadraticCurveTo(22,-98,32,-72);c.quadraticCurveTo(0,-82,-32,-72);c.fillStyle='#2b2a36';c.fill();curve(c,[-32,-72,0,-82,32,-72],'#ffc93c',3);starShape(c,0,-88,6.500,'#fff')}
  if(k==='cape'){E(0,-34,18,4.500,'#e8404c');starShape(c,0,-32,6,'#ffc93c')}
  if(k==='magie'){E(0,-73,27,6,'#1f1d2b');c.fillStyle='#2d2a3d';rrect(c,-16,-104,32,32,4);c.fill();c.fillStyle='#8a5fd0';c.fillRect(-16,-83,32,7);E(0,-104,16,4,'#3d3952')}
  if(k==='licorne'){for(const[x,f]of[[-10,'#ff8fc0'],[10,'#8fd0ff'],[0,'#ffe27a']])E(x,-72,8,6,f);poly(c,[[-6,-73],[6,-73],[0,-106]],'#ffd9f0','#e58fc4',1.500);for(const y of[-80,-88,-96])curve(c,[-4,y,0,y+2,4,y-2],'#e58fc4',1.800)}
  if(k==='astro'){c.beginPath();c.ellipse(0,-58,38,37,0,0,7);c.fillStyle='#bfe8ff3a';c.fill();c.strokeStyle='#f4f6fa';c.lineWidth=5;c.stroke();curve(c,[-25,-72,-20,-84,-8,-88],'#ffffffc0',4);c.fillStyle='#c9d2de';rrect(c,-26,-27,52,8,4);c.fill();E(0,-23,4,3,'#ff7350')}
  if(k==='couronne'){poly(c,[[-17,-72],[-19,-92],[-9,-83],[0,-97],[9,-83],[19,-92],[17,-72]],'#ffc62e','#c98310',2);for(const[x,y]of[[-19,-92],[0,-97],[19,-92]])E(x,y,3,3,'#ff5f7e');E(0,-78,3.500,3.500,'#3fb6e0')}
}
const animalCache={};
/* v : 0 de face, 1 à 4 = pas de profil, 5 et 6 = de dos */
function animalSprite(sp,blink,ra=0,cos='',ne=0,v=0){
  const k=[sp,ra,cos,blink?1:0,ne?1:0,v].join();if(animalCache[k])return animalCache[k];
  const R=2.6, raw=mk(120*R,125*R), c=raw.getContext('2d');c.setTransform(R,0,0,R,60*R,116*R);v?paintWalk(c,sp,ra,cos,ne,v):paintAnimal(c,sp,blink,ra,cos,ne);
  c.globalCompositeOperation='source-atop';const g=c.createLinearGradient(-30,-90,30,0);g.addColorStop(0,'#ffffff4d');g.addColorStop(.45,'#ffffff00');g.addColorStop(1,'#3a10002e');c.fillStyle=g;c.fillRect(-60,-116,120,125);
  // contour façon autocollant
  const sil=mk(raw.width,raw.height),d=sil.getContext('2d');d.drawImage(raw,0,0);d.globalCompositeOperation='source-in';d.fillStyle='#4b2a1c';d.fillRect(0,0,sil.width,sil.height);
  const out=mk(raw.width,raw.height),o=out.getContext('2d');for(let i=0;i<16;i++){const t=i/16*6.283;o.drawImage(sil,Math.cos(t)*1.7*R,Math.sin(t)*1.7*R)}o.drawImage(raw,0,0);
  return animalCache[k]=out;
}
/* Copie légère pour la carte : bien plus rapide à afficher quand l'animal est petit */
const smallCache={};
function smallSprite(sp,bl,ra,cos,ne,v){const k=[sp,ra,cos,bl?1:0,ne?1:0,v].join();return smallCache[k]||(smallCache[k]=(()=>{const s=animalSprite(sp,bl,ra,cos,ne,v),m=mk(s.width*.55,s.height*.55),d=m.getContext('2d');d.imageSmoothingQuality='high';d.drawImage(s,0,0,m.width,m.height);return m})())}
/* Dessine un animal posé en (x,y), h = échelle (1 = 100 px) */
function drawAnimal(c,sp,x,y,h,t=0,o={}){
  const s=h*artOf(sp,o.ra).s, bob=CALM?0:Math.sin(t*2.6)*.025, v=o.v||0,bl=!v&&(!!o.zz||!CALM&&(t%4.3)<.13),sm=o.px&&h*125*o.px<190;if(o.zz)y+=1;
  c.save();c.translate(x,y-(o.hop||0));c.scale(s*(o.flip?-1:1)*(1-bob),s*(1+bob));c.drawImage((sm?smallSprite:animalSprite)(sp,bl,o.ra||0,o.cos||'',o.ne?1:0,v),-60,-116,120,125);c.restore();
}
const urlCache={};
function animalURL(sp,ra=0,cos='',ne=0){const k=sp+ra+cos+(ne?'b':'');return urlCache[k]||(urlCache[k]=(()=>{const cv=mk(200,200),c=cv.getContext('2d');c.drawImage(animalSprite(sp,false,ra,cos,ne),4,0,192,200);return cv.toDataURL()})())}

/* ---------- Volumes isométriques ---------- */
function box(c,x,y,w,d,z,h,t,l,r){
  poly(c,[P(x,y+d,z),P(x+w,y+d,z),P(x+w,y+d,z+h),P(x,y+d,z+h)],l);
  poly(c,[P(x+w,y+d,z),P(x+w,y,z),P(x+w,y,z+h),P(x+w,y+d,z+h)],r);
  poly(c,[P(x,y,z+h),P(x+w,y,z+h),P(x+w,y+d,z+h),P(x,y+d,z+h)],t);
}
const fl=(c,x0,x1,y,z0,z1,f)=>poly(c,[P(x0,y,z0),P(x1,y,z0),P(x1,y,z1),P(x0,y,z1)],f);
const fr=(c,x,y0,y1,z0,z1,f)=>poly(c,[P(x,y0,z0),P(x,y1,z0),P(x,y1,z1),P(x,y0,z1)],f);
function roof(c,x,y,w,d,z,h,o,l,r,ln){
  const A=[x-o,y+d+o],Bb=[x+w+o,y+d+o],C=[x+w+o,y-o],D=[x-o,y-o],m=[x+w/2,y+d/2],T=P(m[0],m[1],z+h),q=p=>P(p[0],p[1],z);
  poly(c,[q(D),q(A),T],l);poly(c,[q(C),q(D),T],r);
  poly(c,[q(A),q(Bb),T],l);poly(c,[q(Bb),q(C),T],r);
  const mix=(p,k)=>{const a=q(p);return[a[0]+(T[0]-a[0])*k,a[1]+(T[1]-a[1])*k]};
  c.strokeStyle=ln;c.lineWidth=1.6;for(const k of[.25,.5,.75]){c.beginPath();c.moveTo(...mix(A,k));c.lineTo(...mix(Bb,k));c.lineTo(...mix(C,k));c.stroke()}
  c.strokeStyle='#ffffff66';c.lineWidth=2.500;c.beginPath();c.moveTo(...q(Bb));c.lineTo(...T);c.stroke();
}
function windowL(c,x,y,z){fl(c,x-.03,x+.31,y,z-2,z+18,'#fff');fl(c,x,x+.28,y,z,z+16,'#7fd0e8');fl(c,x,x+.12,y,z+7,z+16,'#c9f1fb')}
function windowR(c,x,y,z){fr(c,x,y-.03,y+.31,z-2,z+18,'#eadfd0');fr(c,x,y,y+.28,z,z+16,'#4fa9c8');fr(c,x,y,y+.12,z+7,z+16,'#8fd6ea')}
const shadow=(c,x,y,rx)=>{const p=P(x,y);ell(c,p[0]+rx*.25,p[1]+2,rx,rx*.45,'#1f4a1a3d')};
function paw(c,x,y,s,f){ell(c,x,y+s*.3,s*.6,s*.45,f);for(const[a,b]of[[-.7,-.2],[-.25,-.6],[.25,-.6],[.7,-.2]])ell(c,x+a*s,y+b*s,s*.22,s*.27,f)}
/* Végétation et rochers. SEASON colore les feuillages pendant la peinture de l'île */
let SEASON=null;
function tree(c,x,y,k,s=1){
  shadow(c,x,y,20*s);const[p,q]=P(x,y);c.save();c.translate(p,q);c.scale(s,s);
  const trunk=(h,f='#8a5a34')=>{c.fillStyle=f;c.beginPath();c.moveTo(-5,0);c.lineTo(-3,-h);c.lineTo(4,-h);c.lineTo(6,0);c.fill()};
  if(k==='sapin'){trunk(16);for(const[w,b,h]of[[25,-10,32],[20,-28,28],[14,-44,26]]){poly(c,[[-w,b],[w,b],[0,b-h]],'#2f7d47','#2f7d47',5);const f=SEASON===THEMES.hiver?'#eef8fc':'#4ba35e';poly(c,[[-w,b],[-w*.1,b],[0,b-h]],f,f,4)}}
  else if(k==='palmier'){curve(c,[0,0,10,-28,4,-56],'#a8763f',8);for(const[a,b,e,f]of[[-24,-74,-36,-46],[24,-76,42,-50],[-10,-84,-26,-70],[20,-84,34,-72],[2,-62,10,-38],[-8,-66,-16,-40]])curve(c,[4,-57,a,b,e,f],b<-73?'#66bf47':'#3f9636',8);ell(c,2,-54,4,4,'#7a4a22');ell(c,9,-53,4,4,'#7a4a22')}
  else if(k==='acacia'){curve(c,[0,0,3,-24,-8,-42],'#8a5a34',6);curve(c,[1,-18,8,-28,16,-40],'#8a5a34',5);ell(c,2,-44,34,11,'#6f9a34');ell(c,-4,-48,27,9,'#94bd49')}
  else if(k==='bambou'){for(const[a,h]of[[-9,54],[-1,68],[8,58]]){c.fillStyle='#86c64a';c.fillRect(a,-h,6,h);c.fillStyle='#559427';for(let i=12;i<h;i+=14)c.fillRect(a-1,-i,8,2.500);ell(c,a+11,-h+6,11,4,'#5aa833',-.5);ell(c,a-6,-h+12,11,4,'#77c44a',.5)}}
  else{const[f1,f2,f3]=k==='cerisier'?['#e87fa5','#ffa9c6','#ffd3e1']:SEASON?SEASON.t:THEMES.ete.t;trunk(24);ell(c,4,-40,25,22,f1);ell(c,-10,-42,18,16,f2);ell(c,8,-52,18,16,f2);ell(c,-7,-54,14,11,f3);if(k==='cerisier')for(const[a,b]of[[-18,-36],[14,-34],[0,-46],[18,-52]])ell(c,a,b,2.600,2.600,'#fff')}
  c.restore();
}
function rock(c,x,y,s=1,cols=['#b9b4aa','#8f8a82']){const[p,q]=P(x,y);ell(c,p+3,q+1,17*s,8*s,'#1f4a1a33');c.save();c.translate(p,q);c.scale(s,s);poly(c,[[-15,0],[-12,-13],[-2,-19],[10,-14],[16,0],[4,6]],cols[1]);poly(c,[[-15,0],[-12,-13],[-2,-19],[2,-8],[-4,5]],cols[0]);c.restore()}
function bush(c,x,y,s=1,f=['#3f8f34','#6cc04d']){const[p,q]=P(x,y);ell(c,p-7*s,q-5*s,10*s,8*s,f[0]);ell(c,p+8*s,q-5*s,10*s,8*s,f[0]);ell(c,p,q-9*s,12*s,10*s,f[1])}
function flowers(c,x,y,cols,n=5,sp=.3){for(let i=0;i<n;i++){const[a,b]=P(x+Math.cos(i*2.4)*sp*(i/n+.3),y+Math.sin(i*2.4)*sp*(i/n+.3));curve(c,[a,b,a,b-4,a,b-8],'#3f8f34',2);const f=cols[i%cols.length];for(let k=0;k<5;k++)ell(c,a+Math.cos(k*1.257)*3.200,b-9+Math.sin(k*1.257)*3,2.400,2.200,f);ell(c,a,b-9,2,2,'#ffe27a')}}
/* Clôture dont la matière évolue avec le niveau */
function fenceLine(c,x0,y0,x1,y1,l){
  const F=[['#b97a45','#8b5429'],['#d9a066','#a86b35'],['#d4cbbb','#a49a89'],['#efe5d2','#b7a78c'],['#ffe6a0','#d99a1e']][l-1],n=6;
  for(const z of l>=3?[5]:[6,13]){const a=P(x0,y0,z),b=P(x1,y1,z);c.lineCap='round';c.strokeStyle=F[1];c.lineWidth=l>=3?10:5;c.beginPath();c.moveTo(a[0],a[1]+1.500);c.lineTo(b[0],b[1]+1.500);c.stroke();c.strokeStyle=F[0];c.lineWidth=l>=3?7:3;c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke()}
  for(let i=0;i<=n;i++){const[p,q]=P(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n);c.fillStyle=F[1];rrect(c,p-3.500,q-19,8,20,3);c.fill();c.fillStyle=F[0];rrect(c,p-3.500,q-19,5,19,2.500);c.fill();
    if(l>=4&&i%3===0)ell(c,p+.5,q-23,5,5,l===5?'#ffc62e':'#fff2b0');if(l===2&&i%2)ell(c,p,q-19,4,3,'#6cc04d')}
}
/* Chaque fonction peint dans le repère local de son empreinte. part : 0 = fond, 1 = avant */
function paintEnclosure(c,t,lv,part,sk){
  const a=.1,b=2.9,l=lv,F=sk===2?5:lv;
  const fence=(c,x0,y0,x1,y1)=>fenceLine(c,x0,y0,x1,y1,F);
  if(part){fence(c,a,b,b,b,l);fence(c,b,a,b,b,l);
    if(l>=3)for(const[x,y]of[[.35,3],[2.95,.4]])bush(c,x,y,.6);
    // chaque niveau se voit de loin : mangeoire, lanternes, fanions, arche
    if(l>=2){const[u,v]=P(2.550,2.500);ell(c,u,v+2,19,8,'#1f4a1a33');c.fillStyle='#8b5429';rrect(c,u-17,v-11,34,12,4);c.fill();ell(c,u,v-11,17,6,'#c98343');ell(c,u,v-11.500,13,4,t==='banquise'||t==='lagon'||t==='ocean'?'#8fd6f2':'#f3c04a')}
    if(l>=3)for(const[x,y]of[[a,b],[b,a]]){const[u,v]=P(x,y,20);c.fillStyle='#4a5560';c.fillRect(u-2,v-20,4,22);ell(c,u,v-25,9,9,'#ffe78a50');poly(c,[[u-6,v-31],[u+6,v-31],[u+4,v-20],[u-4,v-20]],'#fff0a0','#4a5560',1.500)}
    if(l>=4)for(const[x0,y0,x1,y1]of[[a,b,b,b],[b,b,b,a]])for(let i=0;i<9;i++){const k=(i+.5)/9,[u,v]=P(x0+(x1-x0)*k,y0+(y1-y0)*k,21-Math.sin(k*3.1416)*7);poly(c,[[u-6,v],[u+6,v],[u,v+10]],['#ff7350','#ffc93c','#5fb536','#3d9ed1'][i%4])}
    if(t==='voliere'){c.lineCap='round';const dome=(x0,y0,x1,y1,h)=>{const p=P(x0,y0,18),q=P(x1,y1,18),m=P((x0+x1)/2,(y0+y1)/2,h);c.beginPath();c.moveTo(...p);c.quadraticCurveTo(m[0],m[1]*2-(p[1]+q[1])/2,...q);c.stroke()};for(const[w,f]of[[4,'#7d95a5'],[1.800,'#ffffffb0']]){c.lineWidth=w;c.strokeStyle=f;dome(a,b,b,a,150);dome(b,b,a,a,150);dome(a,1.500,b,1.500,150);dome(1.500,a,1.500,b,150)}const[u,v]=P(1.500,1.500,151);ell(c,u,v,6,6,'#ffc62e')}
    if(sk===2)for(const[x,y]of[[a,b],[b,b],[b,a]]){const[p,q]=P(x,y,20);ell(c,p,q-7,8,8,'#c98310');ell(c,p-1,q-8,7,7,'#ffd65a');ell(c,p-3,q-11,2.500,2,'#fff8d8')}
    const[p,q]=P(1.5,b,24);c.save();c.translate(p,q);c.transform(1,.5,0,1,0,0);c.fillStyle='#7c4724';rrect(c,-20,-12,40,20,5);c.fill();c.fillStyle=sk===2?'#ffd75e':'#ffe9bd';rrect(c,-17,-9,34,14,3);c.fill();paw(c,0,-3,6,'#a5673a');c.restore();return}
  const G={marais:['#9db85a','#8ba84c'],foret:['#8cc152','#7bb145'],savane:['#ecc766','#dfb550'],lagon:['#f6e2a8','#ecd28e'],banquise:['#f3fbff','#dcedf7'],jungle:['#6cb646','#5aa43a'],ferme:['#b9d96c','#a7c95c'],ocean:['#f3dfa6','#e6cd8c'],volcan:['#75645f','#655450'],montagne:['#b9c9a8','#a5b893'],voliere:['#a9dc86','#98cd74'],nocturne:['#5f7f78','#527069'],legende:['#c9edbb','#d8c9f2']}[t];
  poly(c,[P(a,a),P(b,a),P(b,b),P(a,b)],G[0]);poly(c,[P(a,1.5),P(1.5,b),P(a,b)],G[1]);
  const pond=(x,y,rx,f,g)=>{const[p,q]=P(x,y);ell(c,p,q,rx+5,rx*.5+3,g);ell(c,p,q,rx,rx*.5,f);ell(c,p-rx*.25,q-rx*.12,rx*.45,rx*.13,'#ffffff70')};
  if(t==='foret')pond(2.150,1,26,'#5fc3dd','#b9905e');
  if(t==='savane')pond(1.050,2.150,28,'#5fc3dd','#c89a4c');
  if(t==='lagon'){pond(1.550,1.550,104,'#3fc4d6','#fff3cf');const[p,q]=P(1.550,1.550);ell(c,p,q+4,72,32,'#2aa9c2');ell(c,p-30,q-20,26,4,'#ffffff80')}
  if(t==='banquise'){pond(1.950,1.200,46,'#5cc0e6','#ffffff');poly(c,[P(.3,2.3),P(1.2,2.1),P(1.3,2.7),P(.5,2.8)],'#d3ecf8')}
  if(t==='marais'){pond(1.700,1.500,80,'#5fb79a','#8a7448');for(const[x,y,r]of[[1.250,1.900,12],[2.250,1.250,14],[1.500,1.100,10]]){const[p,q]=P(x,y);ell(c,p,q,r,r*.5,'#4f9a3c');ell(c,p-2,q-1,r*.7,r*.3,'#74bd52');if(r>11){ell(c,p+2,q-4,4,3,'#ff9fc0');ell(c,p+2,q-5,2,1.500,'#ffe27a')}}}
  if(t==='jungle')pond(1.900,.9,30,'#58c6b0','#8a6a3c');
  if(t==='ferme')pond(2.050,1.150,32,'#8a6242','#6f4c30');
  if(t==='ocean'){pond(1.550,1.550,92,'#2f8fd0','#fff3cf');const[p,q]=P(1.550,1.550);ell(c,p,q+3,68,30,'#1f6fb4');ell(c,p-28,q-18,24,4,'#ffffff80');ell(c,p+38,q+18,18,3,'#ffffff50')}
  if(t==='volcan'){pond(1.950,1.100,34,'#6fd0c4','#4c3e3a');const[p,q]=P(.95,2.250);ell(c,p,q,24,12,'#3f3230');ell(c,p,q,20,9.500,'#ff7a2b');ell(c,p-3,q-1,13,5.500,'#ffc93c')}
  if(t==='montagne')pond(1.950,1.150,32,'#8fd8f0','#8f9aa5');
  if(t==='voliere')pond(2,1.100,28,'#6fd0ec','#d9c9a0');
  if(t==='nocturne')pond(1.900,1.100,32,'#4a7fc0','#3f5a58');
  if(t==='legende')pond(1.950,1.150,34,'#c9a8ff','#ffe48e');
  if(l>=3){for(const[x,y]of[[1.100,2.750],[1.300,2.450],[1.500,2.200]]){const[p,q]=P(x,y);ell(c,p,q+1,12,6,'#00000025');ell(c,p,q,12,6,'#e9dfca')}}
  fence(c,a,a,b,a,l);fence(c,a,a,a,b,l);
  if(l>=4){box(c,2.150,.180,.6,.5,0,22,'#e3b278','#d9a066','#a86b35');fl(c,2.330,2.550,.680,0,16,'#5a3a22');roof(c,2.150,.180,.6,.5,22,20,.08,l>=5?'#ffbf2e':'#e0604a',l>=5?'#d98f12':'#b03f30','#00000020')}
  if(l>=5){for(const x of[.120,2.880]){const[p,q]=P(x,3-x,0);box(c,x-.060,2.940-x,.120,.120,0,52,'#fff3c4','#ffd65a','#d99a1e');ell(c,p,q-58,7,7,'#ffc62e')}}
  const T=(k,x,y,s)=>tree(c,x,y,k,s);
  if(t==='foret'){T('sapin',.45,.5,.9);T('sapin',.4,1.4,.75);if(l>1)T('rond',1.200,.4,.8);if(l>2){T('sapin',.4,2.200,.9);flowers(c,2.500,.4,['#fff','#ffd24a'])}if(l>3)T('rond',2,.35,.7);bush(c,.8,.9,.7);
    const[p,q]=P(1.050,1.200);ell(c,p,q,11,6,'#7c4a26');ell(c,p,q-5,11,6,'#e2b27c');ell(c,p,q-5,6,3,'#c18a52')}
  if(t==='savane'){T('acacia',.5,.6,1.050);rock(c,1.800,.45,.9,['#d8b184','#b38659']);if(l>1)T('acacia',.4,1.800,.8);if(l>2){rock(c,1.200,.5,1.200,['#d8b184','#b38659']);T('acacia',2.300,.4,.7)}for(const[x,y]of[[.9,1.300],[2.600,1.300],[2.550,2.500]]){const[p,q]=P(x,y);for(const k of[-5,0,5])curve(c,[p,q,p+k*.5,q-7,p+k,q-12],'#b8902e',2.500)}}
  if(t==='lagon'){T('palmier',.4,.5,.8);const coral=(x,y,f)=>{const[p,q]=P(x,y);for(const k of[-8,0,8])curve(c,[p,q,p+k*.4,q-9,p+k,q-16],f,5)};coral(.5,1.500,'#ff7f7a');if(l>1)coral(1.500,.45,'#ffb03a');if(l>2){T('palmier',2.400,.35,.75);coral(.4,2.200,'#c77be0')}rock(c,.95,.45,.7,['#d9d2c4','#b0a898'])}
  if(t==='marais'){const reed=(x,y)=>{const[p,q]=P(x,y);for(const k of[-9,-3,3,9]){curve(c,[p+k*.6,q,p+k*.7,q-18,p+k*1.300,q-32-(k&3)*3],'#5b8a35',2.800);if(k&2)ell(c,p+k*1.300,q-34-(k&3)*3,3,7,'#7c4a26')}};tree(c,.45,.45,'rond',.9);reed(.4,1.200);reed(1.250,.4);if(l>1)reed(.4,2);if(l>2){reed(2.050,.35);rock(c,.9,.8,.8)}if(l>3)reed(2.600,.4);if(l>4)tree(c,.35,2.600,'rond',.55)}
  if(t==='banquise'){const ice=(x,y,w,h)=>box(c,x,y,w,w,0,h,'#ffffff','#c9e8f8','#94cbe8');ice(.25,.3,.6,34);ice(.9,.25,.45,20);if(l>1)ice(.25,1.100,.45,24);if(l>2){ice(1.500,.25,.4,30);ice(.25,1.800,.4,14)}
    if(l>3){const[p,q]=P(.55,2.350);ell(c,p,q-3,22,14,'#fff');ell(c,p-5,q-7,13,7,'#eaf6fd');ell(c,p+4,q,7,7,'#4b7d9a')}}
  if(t==='jungle'){T('palmier',.45,.45,.95);T('bambou',.4,1.300,.8);if(l>1)T('bambou',1.300,.4,.9);if(l>2){T('palmier',.4,2.200,.8);flowers(c,2.550,.45,['#ff6f91','#ffd24a'])}if(l>3)T('palmier',2.200,.35,.7);bush(c,.9,.9,.8,['#2f7d30','#58b13c'])}
  if(t==='ferme'){box(c,.2,.2,.85,.75,0,26,'#e25b45','#e8604a','#b63d2b');fl(c,.45,.8,.95,0,20,'#fff');fl(c,.48,.77,.95,0,18,'#8f2f20');roof(c,.2,.2,.85,.75,26,22,.1,'#8a5a3a','#6a4027','#00000026');
    const hay=(x,y)=>{const[p,q]=P(x,y);ell(c,p,q+1,15,7,'#1f4a1a33');c.fillStyle='#e3b445';rrect(c,p-13,q-17,26,17,6);c.fill();ell(c,p,q-16,13,5.500,'#f8d778');ell(c,p,q-16,6,2.500,'#dba93a')};hay(.45,1.500);if(l>1)hay(1.500,.4);if(l>2){hay(.4,2.050);tree(c,2.250,.4,'rond',.75)}if(l>3)flowers(c,2.650,.45,['#fff','#ffd24a']);bush(c,.4,2.600,.6)}
  if(t==='ocean'){const co=(x,y,f,k=1)=>{const[p,q]=P(x,y);for(const s of[-9,0,9])curve(c,[p,q,p+s*.4,q-11*k,p+s,q-20*k],f,5.500)};rock(c,.45,.55,1.200,['#8fa3b8','#64788e']);co(.9,.4,'#ff7f9a');co(.4,1.200,'#ffb03a');if(l>1)co(1.600,.38,'#c77be0',1.200);if(l>2){rock(c,2.300,.4,.9,['#8fa3b8','#64788e']);co(.38,2.050,'#ff7f7a',1.100)}if(l>3)tree(c,.35,2.600,'palmier',.6)}
  if(t==='volcan'){const[p,q]=P(.65,.65);ell(c,p+4,q+4,56,24,'#2f252440');poly(c,[[p-52,q+4],[p-15,q-62],[p+15,q-62],[p+52,q+4],[p,q+26]],'#5a4744','#5a4744',5);poly(c,[[p+6,q-62],[p+15,q-62],[p+52,q+4],[p,q+26]],'#47373a');ell(c,p,q-62,16,6,'#ff7a2b');ell(c,p,q-62,10,3.500,'#ffd65a');curve(c,[p-6,q-60,p-14,q-34,p-10,q-14],'#ff7a2b',6);curve(c,[p-6,q-60,p-13,q-36,p-10,q-18],'#ffc93c',2.500);
    rock(c,2.300,.45,1,['#8a7672','#5d4d4a']);if(l>1)rock(c,.4,1.800,.9,['#8a7672','#5d4d4a']);if(l>2)tree(c,2.700,.7,'palmier',.6);if(l>3){rock(c,1.700,.4,.8,['#8a7672','#5d4d4a']);bush(c,.4,2.600,.6)}}
  if(t==='montagne'){const pk=(x,y,h,w)=>{const[p,q]=P(x,y);ell(c,p,q+4,w,w*.4,'#1f4a1a30');poly(c,[[p-w,q],[p-w*.15,q-h],[p+w*.2,q-h*.9],[p+w,q],[p,q+w*.35]],'#8d97a8','#8d97a8',4);poly(c,[[p+w*.05,q-h*.95],[p+w*.2,q-h*.9],[p+w,q],[p,q+w*.35]],'#6f798c');poly(c,[[p-w*.4,q-h*.62],[p-w*.15,q-h],[p+w*.2,q-h*.9],[p+w*.42,q-h*.55],[p+w*.1,q-h*.66],[p-w*.1,q-h*.52]],'#fff','#fff',3)};pk(.7,.6,84,46);if(l>1)pk(.42,1.500,54,28);if(l>2)pk(1.500,.42,60,30);T('sapin',.35,2.100,.6);rock(c,1.150,1.250,.8,['#aab3c0','#8089a0'])}
  if(t==='voliere'){tree(c,.65,.65,'cerisier',1.150);const br=(x,y,h)=>{const[p,q]=P(x,y);c.fillStyle='#8b5429';c.fillRect(p-3,q-h,6,h);c.fillRect(p-20,q-h,40,5);ell(c,p,q-h-3,5,4,'#6cc04d')};br(.45,1.700,44);if(l>1)br(1.650,.45,54);if(l>2){flowers(c,2.500,.8,['#ff6f91','#fff','#ffd24a'],7);br(.4,2.350,34)}flowers(c,1.100,1.100,['#ffd24a','#ff8fb5'])}
  if(t==='nocturne'){const mu=(x,y,s,f)=>{const[p,q]=P(x,y);ell(c,p,q-14*s,24*s,18*s,f+'35');c.fillStyle='#efe6d6';rrect(c,p-4*s,q-16*s,8*s,17*s,3);c.fill();c.beginPath();c.ellipse(p,q-15*s,16*s,14*s,0,Math.PI,0);c.fillStyle=f;c.fill();for(const[i,j]of[[-7,-19],[4,-24],[8,-18]])ell(c,p+i*s,q+j*s,2.500*s,2*s,'#ffffffc0')};T('sapin',.45,.5,1);mu(1.150,.6,1.100,'#7fe0e8');mu(.5,1.450,1.300,'#c79bff');if(l>1)mu(1.700,.4,1.200,'#ff9fd0');if(l>2){T('sapin',.4,2.250,.8);mu(.9,1.050,.7,'#9ff0b0')}rock(c,2.450,.9,.7,['#8a93a5','#666f82'])}
  if(t==='legende'){const cr=(x,y,s,f,g)=>{const[p,q]=P(x,y);for(const[k,h]of[[-11,26],[11,22],[0,42]]){poly(c,[[p+(k-7)*s,q],[p+(k-6)*s,q-h*s],[p+k*s,q-(h+11)*s],[p+(k+6)*s,q-h*s],[p+(k+7)*s,q]],f);poly(c,[[p+k*s,q],[p+k*s,q-(h+11)*s],[p+(k+6)*s,q-h*s],[p+(k+7)*s,q]],g)}};
    const[p,q]=P(.9,.9);c.globalAlpha=.8;c.lineWidth=6;['#ff8f9f','#ffc56b','#fff08a','#9fe58f','#8fd0ff','#c9a8ff'].forEach((f,i)=>{c.strokeStyle=f;c.beginPath();c.arc(p,q+6,72-i*6,Math.PI,0);c.stroke()});c.globalAlpha=1;ell(c,p-58,q+6,24,11,'#fff');ell(c,p+58,q+6,24,11,'#fff');cr(.5,1.500,1,'#c9a8ff','#a27fe6');if(l>1)cr(1.600,.42,1,'#8fe0ff','#5fb8e0');if(l>2)cr(.4,2.300,.8,'#ffb0d8','#ea86b8');flowers(c,1.200,1.200,['#ff9fd0','#fff','#ffe05a'],7)}
  if(sk===1){ // cascade
    box(c,.15,.15,.95,.7,0,46,'#8ec15a','#a59b8c','#857b6e');box(c,.15,.85,.6,.35,0,20,'#9acb66','#b1a797','#8d8375');
    fl(c,.4,.8,.85,0,46,'#6fd0ec');fl(c,.46,.54,.85,2,46,'#d3f5ff');fl(c,.66,.72,.85,2,46,'#d3f5ff');poly(c,[P(.4,.4,46),P(.8,.4,46),P(.8,.85,46),P(.4,.85,46)],'#58bfe0');const[p,q]=P(.75,1.250);ell(c,p,q,27,12,'#58bfe0');ell(c,p,q-2,17,6,'#ffffffb0');
  }
  if(l>=5||sk===2){for(const[x,y]of[[.1,.1]]){const[p,q]=P(x,y,20);c.fillStyle='#d99a1e';c.fillRect(p-2,q-46,4,48);poly(c,[[p+2,q-46],[p+30,q-38],[p+2,q-28]],'#ff7350')}}
}
const PAINT={
  hq(c,l){
    const roofs=[['#ff8a5c','#d9562f'],['#ff7a5c','#cf4a33'],['#ef5d74','#b9374f'],['#8a6fe0','#5f45b0'],['#ffbf2e','#d98f12'],['#3fb8a8','#24877b'],['#3d8fe0','#2563ab'],['#e0568f','#ab3163'],['#9a5fe0','#6a37ab'],['#ffcf3f','#e09a12']][l-1],ln='#0000001f';
    box(c,.08,.08,2.840,2.840,0,7,'#ece0c8','#d2c0a0','#b3a081');
    if(l>=3){box(c,.3,.3,.6,.6,7,70,'#fff','#fdeccb','#dcbd90');roof(c,.3,.3,.6,.6,77,40,.1,...roofs,ln)}
    const h=38+l*3;box(c,.55,.55,1.900,1.900,7,h,'#fff','#fff0d2','#e3c398');
    fl(c,.55,2.450,2.450,7,15,'#b98a5a');fr(c,2.450,.55,2.450,7,15,'#946a40');
    windowL(c,.75,2.450,24);windowL(c,1.950,2.450,24);windowR(c,2.450,.8,24);windowR(c,2.450,1.350,24);windowR(c,2.450,1.900,24);
    fl(c,1.250,1.750,2.450,7,36,'#7c4724');fl(c,1.290,1.710,2.450,7,33,'#c47a3f');fl(c,1.480,1.520,2.450,7,33,'#7c4724');
    roof(c,.55,.55,1.900,1.900,7+h,l>=4?46:58,.24,...roofs,ln);
    if(l>=4){box(c,1.100,1.100,.8,.8,h+34,24,'#fff','#fff0d2','#e3c398');windowL(c,1.350,1.900,h+38);windowR(c,1.900,1.350,h+38);roof(c,1.100,1.100,.8,.8,h+58,40,.14,...roofs,ln)}
    if(l>=2){for(const[x,y]of[[.3,2.700],[2.700,.3]]){bush(c,x,y,.75);}flowers(c,2.700,2.300,['#ff6f91','#fff','#ffd24a'])}
    if(l>=3){box(c,2.150,2.150,.5,.5,7,50,'#fff','#fdeccb','#dcbd90');windowL(c,2.260,2.650,30);roof(c,2.150,2.150,.5,.5,57,34,.1,...roofs,ln)}
    const top=l>=4?h+98:h+65,[p,q]=P(1.500,1.500,top);c.fillStyle='#8b5429';c.fillRect(p-1.500,q-22,3,26);poly(c,[[p+1,q-22],[p+26,q-16],[p+1,q-7]],'#5fb536');if(l===5)ell(c,p,q-24,5,5,'#fff3b0');if(l>5)starShape(c,p,q-28,l>8?13:9);
    if(l>=6)for(const[x,y]of[[.3,2.250],[2.250,.3]]){box(c,x,y,.45,.45,7,58,'#fff','#fdeccb','#dcbd90');roof(c,x,y,.45,.45,65,34,.1,...roofs,ln)}
    if(l>=7)for(let i=0;i<8;i++){const[u,v]=P(.6+i*.245,2.460,36);poly(c,[[u-6,v],[u+6,v+3],[u,v+13]],['#ff7350','#ffc93c','#5fb536','#3d9ed1'][i%4])}
    if(l>=8)for(let i=0;i<8;i++){const[u,v]=P(2.460,.6+i*.245,36);poly(c,[[u-6,v+3],[u+6,v],[u,v+13]],['#3d9ed1','#5fb536','#ffc93c','#ff7350'][i%4])}
    if(l>=9)for(const[x,y]of[[2.800,2.800],[.12,2.800],[2.800,.12]]){const[u,v]=P(x,y,7);c.fillStyle='#d99a1e';c.fillRect(u-3,v-26,6,26);ell(c,u,v-31,9,9,'#ffd65a');ell(c,u-3,v-34,3,3,'#fff8d8')}
    const[u,v]=P(1.500,2.620,48);ell(c,u,v,14,14,'#7c4724');ell(c,u,v,11.500,11.500,'#ffe9bd');paw(c,u,v,7,'#ff7350');
  },
  clinique(c,l){
    box(c,.06,.06,1.880,1.880,0,5,'#e9e6dc','#cfc8b8','#b0a894');
    box(c,.25,.25,1.500,1.500,5,34+l*3,'#fff','#ffffff','#cfe3e4');const h=39+l*3;
    fl(c,.25,1.750,1.750,5,12,'#62c3b3');fr(c,1.750,.25,1.750,5,12,'#3f9d90');
    fl(c,.8,1.200,1.750,5,31,'#3f9d90');fl(c,.84,1.160,1.750,5,28,'#aeeaf0');windowL(c,.4,1.750,17);windowL(c,1.330,1.750,17);windowR(c,1.750,.45,17);windowR(c,1.750,1.100,17);
    roof(c,.25,.25,1.500,1.500,h,36,.16,'#5ecab6','#37a08f','#0000001f');
    const[u,v]=P(1,1.900,h+6);ell(c,u,v,14,14,'#fff');c.fillStyle='#f2406a';c.beginPath();c.moveTo(u,v+9);c.bezierCurveTo(u-17,v-3,u-6,v-13,u,v-4);c.bezierCurveTo(u+6,v-13,u+17,v-3,u,v+9);c.fill();c.fillStyle='#fff';c.fillRect(u-1.500,v-4,3,8);c.fillRect(u-4,v-1.500,8,3);
    if(l>1)bush(c,1.850,.25,.6);if(l>2)bush(c,.2,1.850,.6);if(l>3)flowers(c,1.800,1.800,['#ff6f91','#fff']);
  },
  /* Boutiques : même gabarit, une enseigne géante chacune */
  shop(c,l,A,Bc,sign){
    box(c,.06,.06,1.880,1.880,0,5,'#f0dcb8','#d6bd90','#b89c6c');const h=28+l*3;box(c,.25,.25,1.500,1.250,5,h,'#fff','#fffaf0','#e8d5b8');
    fl(c,.4,1.600,1.500,5,15,Bc);fl(c,.44,1.560,1.500,15,28,'#5a4636');fl(c,.48,1.520,1.500,16,27,'#ffe9b0');windowR(c,1.750,.5,14);windowR(c,1.750,1,14);
    for(let i=0;i<9;i++){const x=.32+i*.150;poly(c,[P(x,1.500,36),P(x+.150,1.500,36),P(x+.150,1.830,25),P(x,1.830,25)],i%2?'#fff':A)}
    roof(c,.25,.25,1.500,1.250,5+h,22,.1,A,Bc,'#0000001a');const[p,q]=P(1,.9,h+30);sign(p,q);
    if(l>1)flowers(c,1.780,1.750,['#ff6f91','#fff','#ffd24a']);if(l>2){const[u,v]=P(.3,1.750);c.fillStyle='#8b5429';c.fillRect(u-1.500,v-34,3,34);poly(c,[[u-20,v-32],[u+20,v-32],[u,v-46]],A);ell(c,u,v-11,13,5,'#c98343')}if(l>3)bush(c,1.850,.2,.7);if(l>4)starShape(c,p+24,q-26,9);
  },
  glacier(c,l){PAINT.shop(c,l,'#ff9fc0','#e0709a',(p,q)=>{poly(c,[[p-13,q-14],[p+13,q-14],[p,q+16]],'#e8b566','#b9853a',2);ell(c,p-8,q-20,11,10,'#ff8fb0');ell(c,p+8,q-20,11,10,'#8fe0c9');ell(c,p,q-31,12,11,'#fff6d8');ell(c,p+2,q-42,4.500,4.500,'#e8364f')})},
  souvenirs(c,l){PAINT.shop(c,l,'#8f7be8','#6550c0',(p,q)=>{for(const[x,y,f]of[[-15,-28,'#ff7350'],[14,-30,'#3d9ed1'],[0,-42,'#ffc93c']]){curve(c,[p,q+4,p+x*.4,q+y*.4,p+x,q+y+10],'#ffffffc0',1.500);ell(c,p+x,q+y,10,12,f);ell(c,p+x-3,q+y-4,3,4,'#ffffff70')}ICON.cadeau(c,p,q-2,10)})},
  resto(c,l){PAINT.shop(c,l,'#f28a3a','#c25f18',(p,q)=>{ell(c,p,q-16,22,20,'#fff','#ccc');ell(c,p,q-16,16,14.500,'#f3ece0');ICON.food(c,p,q-14,10);c.fillStyle='#8a97a3';c.fillRect(p-32,q-32,3.500,32);c.fillRect(p+29,q-32,3.500,32);ell(c,p-30,q-33,5,7,'#8a97a3');ell(c,p+31,q-33,4,9,'#8a97a3')})},
  jardin(c,l){
    poly(c,[P(.06,.06),P(1.940,.06),P(1.940,1.940),P(.06,1.940)],'#a9cf5e');
    for(let r=0;r<3;r++){const x=.2+r*.58;box(c,x,.18,.44,1.640,0,6,'#8a5732','#6c4022','#573218');
      for(let i=0;i<4;i++){const y=.36+i*.42;bush(c,x+.22,y,.62+.05*l,['#37802c','#63b944']);const[p,q]=P(x+.22,y,10);const f=['#ee4468','#5b6be0','#ee4468'][r];for(const[a,b]of[[-6,1],[5,2],[0,-5],[7,-4],[-2,4]].slice(0,Math.min(5,l+1)))ell(c,p+a,q+b,2.800,2.800,f)}}
    if(l>=2){const[p,q]=P(.12,.12);c.fillStyle='#8b5429';c.fillRect(p-2,q-44,4,44);c.fillRect(p-16,q-34,32,4);ell(c,p,q-46,8,8,'#f7d9a4');poly(c,[[p-13,q-50],[p+13,q-50],[p,q-66]],'#e0a83c');poly(c,[[p-9,q-36],[p+9,q-36],[p+11,q-16],[p-11,q-16]],'#4a8fd0')}
    if(l>=4){c.globalAlpha=.42;box(c,.12,.1,1.760,.5,0,34,'#d9f7ff','#c5f0fb','#9fdcee');c.globalAlpha=1}
    if(l>=3)fenceLine(c,.05,1.950,1.950,1.950,l>=5?5:2);
  },
  garage(c,l){
    box(c,.06,.06,1.880,1.880,0,4,'#c9c3b4','#aaa392','#8c8574');
    const h=36+l*2;box(c,.2,.2,1.300,1.600,4,h,'#fff','#8fae58','#6b8a3c');roof(c,.2,.2,1.300,1.600,4+h,30,.14,'#e08a3a','#b8641c','#0000001f');
    fr(c,1.500,.45,1.550,4,34,'#fff3d4');fr(c,1.500,.52,1.480,4,31,'#4a3a2e');for(const z of[24,28])fr(c,1.500,.52,1.480,z,z+1.500,'#8a7864');
    windowL(c,.4,1.800,18);windowL(c,.95,1.800,18);
    const[p,q]=P(1.850,1.050);c.save();c.translate(p,q+4);c.scale(-.5,.5);drawJeep(c,0,0,0,true);c.restore();
    if(l>=3){box(c,.25,1.840,.22,.14,4,12,'#e3b278','#c98f52','#a16c36')}
  },
  accueil(c,l){
    box(c,.06,.06,1.880,1.880,0,5,'#f0dcb8','#d6bd90','#b89c6c');
    const h=30+l*2;box(c,.25,.25,1.500,1.200,5,h,'#fff','#fff4dc','#e6c79c');
    fl(c,.4,1.250,1.450,16,32,'#7c4724');fl(c,.44,1.210,1.450,18,31,'#ffdf8e');fl(c,1.350,1.650,1.450,5,30,'#c0455f');windowR(c,1.750,.6,17);
    roof(c,.25,.25,1.500,1.200,5+h,28,.13,'#c0455f','#94304a','#0000001f');
    for(let i=0;i<8;i++){const x=.32+i*.125;poly(c,[P(x,1.450,38),P(x+.125,1.450,38),P(x+.125,1.750,28),P(x,1.750,28)],i%2?'#fff':'#f2557a')}
    const[p,q]=P(1,1,h+36);ell(c,p,q-6,13,13,'#c98310');ell(c,p,q-7,11.500,11.500,'#ffd65a');c.beginPath();for(let k=0;k<10;k++){const a=k*.6283-1.571,r=k%2?3.600:8;c.lineTo(p+Math.cos(a)*r,q-7+Math.sin(a)*r)}c.fillStyle='#fff';c.fill();
    if(l>1)flowers(c,1.750,1.750,['#ff6f91','#fff','#ffd24a']);if(l>2)bush(c,.2,1.800,.6);
  },
  atelier(c,l){
    box(c,.06,.06,1.880,1.880,0,4,'#d9c9ab','#bfab86','#9d8a66');
    const h=34+l*2;box(c,.25,.25,1.500,1.350,4,h,'#fff','#c98f55','#a06c38');for(const z of[12,20,28])fl(c,.25,1.750,1.600,z,z+1.200,'#a8733e');
    fl(c,.8,1.250,1.600,4,30,'#7c4724');fl(c,.84,1.210,1.600,4,28,'#4fa3c9');windowL(c,.4,1.600,16);windowL(c,1.350,1.600,16);windowR(c,1.750,.55,16);windowR(c,1.750,1.100,16);
    roof(c,.25,.25,1.500,1.350,4+h,34,.15,'#4a93d8','#2f6cab','#0000001f');
    const[p,q]=P(1,1.780,h+8);ell(c,p,q,16,14,'#7c4724');ell(c,p,q-1,14,12,'#fff3d4');for(const[a,b,f]of[[-6,-4,'#ff5f5f'],[0,-7,'#ffc93c'],[6,-4,'#5fb536'],[6,3,'#3d9ed1']])ell(c,p+a,q+b,2.800,2.500,f);ell(c,p-3,q+4,3.500,2.800,'#7c4724');
    box(c,1.500,1.650,.3,.22,4,10,'#e3b278','#c98f52','#a16c36');if(l>2)box(c,.2,1.700,.25,.2,4,14,'#ff9f9a','#f2706a','#c74e49');
  },
  tulipes(c){const[p,q]=P(.5,.5);ell(c,p,q,36,18,'#5c9e3a');ell(c,p,q-2,33,16,'#7a5230');for(let i=0;i<9;i++){const[a,b]=P(.25+i%3*.25,.25+Math.floor(i/3)*.25);curve(c,[a,b,a,b-8,a,b-15],'#3f8f34',2.500);const f=['#ff5f7e','#ffd24a','#c58bf0'][Math.floor(i/3)];ell(c,a-2.500,b-17,3,5,f,-.2);ell(c,a+2.500,b-17,3,5,f,.2);ell(c,a,b-17,2.500,5,'#ffffff40')}},
  parasol(c){const[p,q]=P(.5,.5);ell(c,p,q,36,17,'#f6e0a2');shadow(c,.5,.5,30);box(c,.55,.25,.28,.55,0,6,'#58b6e3','#3a8fbd','#2c7099');c.fillStyle='#fff';c.fillRect(p-2,q-54,4,54);for(let i=0;i<6;i++){c.beginPath();c.moveTo(p,q-66);c.lineTo(p-36+i*12,q-42+Math.sin((i)/6*3.142)*7);c.lineTo(p-24+i*12,q-42+Math.sin((i+1)/6*3.142)*7);c.closePath();c.fillStyle=i%2?'#fff':'#ff6b57';c.fill()}ell(c,p,q-66,3,3,'#ffc93c')},
  citrouille(c){shadow(c,.5,.5,30);const pk=(x,y,s)=>{const[p,q]=P(x,y);for(const[k,f]of[[-9,'#d9651a'],[9,'#d9651a'],[-4,'#ee7d26'],[4,'#ee7d26'],[0,'#ff9a42']])ell(c,p+k*s,q-10*s,8*s,10*s,f);c.fillStyle='#5b8a35';c.fillRect(p-2*s,q-25*s,4*s,7*s)};pk(.3,.4,.9);pk(.72,.42,.75);pk(.55,.75,1.150);for(const[x,y,f]of[[.2,.8,'#e2592c'],[.85,.75,'#ffc23d'],[.8,.15,'#a8431f']]){const[p,q]=P(x,y);ell(c,p,q,5,2.500,f,.3)}},
  bonhomme(c){shadow(c,.5,.5,26);const[p,q]=P(.5,.5);ell(c,p,q,30,14,'#eef8fc');ell(c,p,q-12,18,16,'#d6e6ee');ell(c,p-2,q-14,16,14,'#fff');ell(c,p,q-34,13,12,'#d6e6ee');ell(c,p-1,q-35,12,11,'#fff');curve(c,[p-15,q-20,p-24,q-26,p-28,q-34],'#7c4724',2.500);curve(c,[p+15,q-20,p+24,q-24,p+28,q-32],'#7c4724',2.500);c.fillStyle='#e8404c';rrect(c,p-13,q-28,26,6,3);c.fill();c.fillRect(p+5,q-26,6,13);ell(c,p-4,q-37,1.600,2,'#2a1c18');ell(c,p+4,q-37,1.600,2,'#2a1c18');poly(c,[[p,q-35],[p+11,q-32],[p,q-31]],'#ff8a2b');c.fillStyle='#3a3f4a';c.fillRect(p-13,q-46,26,4);c.fillRect(p-8,q-60,16,15)},
  silo(c,l){
    box(c,.06,.06,1.880,1.880,0,4,'#dccaa2','#c0ab80','#a08c64');
    const cyl=(x,y,r,h,f)=>{const[p,q]=P(x,y,4);const g=c.createLinearGradient(p-r,0,p+r,0);g.addColorStop(0,'#f4f7f8');g.addColorStop(.45,'#c8d5da');g.addColorStop(1,'#859aa3');c.fillStyle=g;c.beginPath();c.ellipse(p,q,r,r*.5,0,0,Math.PI);c.lineTo(p-r,q-h);c.lineTo(p+r,q-h);c.fill();c.strokeStyle='#71868f';c.lineWidth=1.500;for(let k=14;k<h;k+=14){c.beginPath();c.ellipse(p,q-k,r,r*.5,0,0,Math.PI);c.stroke()}c.fillStyle=f;c.beginPath();c.ellipse(p,q-h,r+2,r*.5+1,0,0,Math.PI);c.ellipse(p,q-h,r+2,r*.95,0,Math.PI,0);c.fill();ell(c,p-r*.35,q-h-r*.45,r*.3,r*.2,'#ffffff66')};
    cyl(.5,.6,21,44+l*7,'#ff7350');if(l>=3)cyl(1.450,.4,16,34+l*6,'#ffc62e');
    box(c,.55,.85,1.200,.95,4,28+l*2,'#e25b45','#e8604a','#b63d2b');fl(c,.9,1.400,1.800,4,25,'#fff');fl(c,.93,1.370,1.800,4,23,'#8f2f20');const A=P(.93,1.800,4),D=P(1.370,1.800,23);c.strokeStyle='#fff';c.lineWidth=2;c.beginPath();c.moveTo(...A);c.lineTo(...D);c.stroke();
    roof(c,.55,.85,1.200,.95,32+l*2,26,.13,'#8a5a3a','#6a4027','#00000026');
    if(l>=2){box(c,1.600,1.700,.24,.24,4,10,'#e3b278','#c98f52','#a16c36')}if(l>=5)flowers(c,.3,1.800,['#ffd24a','#fff']);
  },
  chemin(c){poly(c,[P(0,0),P(1,0),P(1,1),P(0,1)],'#ecd5a4');for(const[x,y,w]of[[.25,.25,15],[.7,.3,13],[.3,.72,13],[.74,.74,15]]){const[p,q]=P(x,y);ell(c,p,q+1.500,w,w*.5,'#cfb079');ell(c,p,q,w,w*.5,'#f8e8c4')}},
  fleurs(c){const[p,q]=P(.5,.5);ell(c,p,q,36,18,'#5c9e3a');ell(c,p,q-2,33,16,'#7a5230');flowers(c,.42,.42,['#ff6f91','#fff','#ffd24a','#a779e8'],9,.38);flowers(c,.62,.62,['#ffd24a','#ff6f91'],6,.3)},
  arbre(c){tree(c,.5,.5,'rond',1.150);flowers(c,.8,.8,['#fff'],3,.15)},
  cerisier(c){tree(c,.5,.5,'cerisier',1.150);for(const[x,y]of[[.2,.7],[.8,.6],[.6,.9]]){const[p,q]=P(x,y);ell(c,p,q,3,1.800,'#ffb7cf')}},
  banc(c){shadow(c,.5,.5,26);box(c,.2,.35,.6,.08,0,24,'#c98343','#b8733a','#8f5526');box(c,.2,.42,.6,.26,8,4,'#e0a062','#c98343','#a5673a');for(const x of[.24,.7])box(c,x,.58,.06,.06,0,8,'#5b4636','#5b4636','#42322a')},
  lampe(c){shadow(c,.5,.5,14);const[p,q]=P(.5,.5);ell(c,p,q,9,5,'#4a5560');c.fillStyle='#5c6a76';c.fillRect(p-2.500,q-48,5,48);ell(c,p,q-56,20,20,'#ffe78a40');poly(c,[[p-8,q-62],[p+8,q-62],[p+6,q-47],[p-6,q-47]],'#fff0a0','#4a5560',2);poly(c,[[p-11,q-62],[p+11,q-62],[p,q-72]],'#4a5560')},
  fontaine(c){shadow(c,.5,.5,38);const[p,q]=P(.5,.5);ell(c,p,q+1,38,20,'#a49a89');ell(c,p,q-7,38,20,'#d9d0c0');ell(c,p,q-7,32,16,'#4cc0dd');c.fillStyle='#c4baa9';c.fillRect(p-5,q-30,10,24);ell(c,p,q-30,19,8,'#a49a89');ell(c,p,q-33,19,8,'#e3dac9');ell(c,p,q-33,14,5.500,'#6fd4ea');for(const k of[-1,1]){curve(c,[p,q-46,p+k*12,q-50,p+k*15,q-34],'#dff8ffcc',3);curve(c,[p+k*16,q-32,p+k*25,q-26,p+k*24,q-10],'#dff8ffcc',3)}ell(c,p,q-47,4,6,'#e9fbff')},
  champis(c){shadow(c,.5,.5,24);const[p,q]=P(.5,.5);for(const[a,b,s,f]of[[-12,-2,.8,'#a779e8'],[13,0,.7,'#ffb03a'],[1,5,1.200,'#f4553f']]){c.fillStyle='#fff3dc';rrect(c,p+a-5*s,q+b-17*s,10*s,18*s,4*s);c.fill();c.beginPath();c.ellipse(p+a,q+b-15*s,17*s,14*s,0,Math.PI,0);c.closePath();c.fillStyle=f;c.fill();for(const[i,j]of[[-8,-19],[2,-24],[8,-18]])ell(c,p+a+i*s,q+b+j*s,2.600*s,2.200*s,'#fff')}},
  mare(c){const[p,q]=P(.5,.5);ell(c,p,q+1,38,20,'#a89878');ell(c,p,q-1,36,18,'#cbbd9a');ell(c,p,q,31,14,'#3fa9cf');ell(c,p-6,q-3,18,6,'#8fdcf0');for(const[a,b]of[[12,4],[-14,5]]){ell(c,p+a,q+b,8,4,'#4c9f3e');ell(c,p+a,q+b-3,3.500,2.600,'#ff9fc0')}for(const[a,b]of[[-31,-4],[27,-9],[30,5]])ell(c,p+a,q+b,6,4,'#b3aca0')},
  haie(c){shadow(c,.5,.5,24);const[p,q]=P(.5,.5),f='#3f8f3a',g='#66b84c';for(const s of[-1,1]){ell(c,p+s*8,q-54,5.500,15,f,s*.15);ell(c,p+s*8-1,q-54,2.500,10,g,s*.15)}ell(c,p,q-13,21,16,f);ell(c,p,q-34,16,14,f);ell(c,p-6,q-17,11,9,g);ell(c,p-5,q-38,8,6,g);for(const[a,b]of[[9,-10],[-13,-8],[11,-30],[2,-22]])ell(c,p+a,q+b,2.200,2.200,'#ff9fc0');box(c,.3,.3,.4,.4,0,7,'#e0a062','#c98343','#a5673a')},
  ballons(c){shadow(c,.5,.5,16);const[p,q]=P(.5,.5);box(c,.36,.36,.28,.28,0,9,'#ff9fc0','#ff6f91','#d94f70');for(const[a,b,f]of[[-17,-46,'#ff5f7e'],[16,-48,'#3d9ed1'],[-7,-64,'#ffc93c'],[9,-66,'#8a5fd0'],[0,-42,'#5fb536']]){curve(c,[p,q-9,p+a*.4,q-24,p+a,q+b+11],'#7c4724',1.200);ell(c,p+a,q+b,10,12.500,f);ell(c,p+a-3.500,q+b-4.500,2.800,4,'#ffffff90')}},
  balance(c){shadow(c,.5,.5,30);const L=(a,b,d,e,f,w)=>{c.beginPath();c.moveTo(a,b);c.lineTo(d,e);c.strokeStyle=f;c.lineWidth=w;c.lineCap='round';c.stroke()},[a,b]=P(.12,.5),[d,e]=P(.88,.5);for(const[x,y]of[[a,b],[d,e]]){L(x-9,y+3,x,y-44,'#a5673a',5);L(x+9,y-3,x,y-44,'#c98343',5)}L(a,b-44,d,e-44,'#e0a062',6);const[m,n]=P(.5,.5);L(m-8,n-46,m-9,n-13,'#7c4724',1.800);L(m+8,n-42,m+7,n-7,'#7c4724',1.800);poly(c,[[m-13,n-14],[m-5,n-18],[m+11,n-9],[m+3,n-5]],'#f4553f','#b5302a',1.500)},
  trampo(c){shadow(c,.5,.5,36);const[p,q]=P(.5,.5);for(const[a,b]of[[-26,0],[26,0],[0,12],[0,-10]]){c.fillStyle='#5c6a76';c.fillRect(p+a-2,q+b-14,4,14)}ell(c,p,q-13,36,18,'#2a77a3');ell(c,p,q-16,36,18,'#3d9ed1');ell(c,p,q-16,28,13,'#3a3f55');starShape(c,p,q-16,9,'#ffc93c')},
  arche(c){shadow(c,.5,.5,30);const[a,b]=P(.1,.5),[d,e]=P(.9,.5);c.beginPath();c.moveTo(a,b);c.bezierCurveTo(a,b-66,d,e-66,d,e);c.strokeStyle='#3f8f3a';c.lineWidth=10;c.lineCap='round';c.stroke();const F=['#ff6f91','#fff','#ffd24a','#a779e8'];for(let i=0;i<=12;i++){const t=i/12,u=1-t,x=u*u*u*a+3*u*u*t*a+3*u*t*t*d+t*t*t*d,y=u*u*u*b+3*u*u*t*(b-66)+3*u*t*t*(e-66)+t*t*t*e;for(let k=0;k<5;k++)ell(c,x+Math.cos(k*1.257)*3.600,y+Math.sin(k*1.257)*3.600,2.700,2.700,F[i%4]);ell(c,x,y,2,2,'#ffb03a')}},
  moulin(c){shadow(c,.5,.5,26);const[p,q]=P(.5,.5);poly(c,[[p-19,q],[p+19,q],[p+12,q-42],[p-12,q-42]],'#fff3dc','#d8bd90',1.500);poly(c,[[p+3,q],[p+19,q],[p+12,q-42],[p+3,q-42]],'#e6cfa4');poly(c,[[p-16,q-40],[p+16,q-40],[p,q-62]],'#f4553f','#b5302a',1.500);c.fillStyle='#7c4724';rrect(c,p-5,q-15,10,15,4);c.fill();for(let i=0;i<4;i++){c.save();c.translate(p,q-40);c.rotate(.5+i*1.571);c.fillStyle='#a5673a';c.fillRect(-1.500,-31,3,31);poly(c,[[1,-30],[11,-29],[9,-8],[1,-8]],'#fff','#c9ad80',1.200);c.restore()}ell(c,p,q-40,4,4,'#ffc93c')},
  sapinoel(c){shadow(c,.5,.5,28);const[p,q]=P(.5,.5);c.fillStyle='#8a5a34';c.fillRect(p-5,q-14,10,14);for(const[w,b,h]of[[30,-10,34],[24,-30,30],[17,-48,28]]){poly(c,[[p-w,q+b],[p+w,q+b],[p,q+b-h]],'#23713d','#23713d',5);poly(c,[[p-w,q+b],[p,q+b],[p,q+b-h]],'#3b9552','#3b9552',4)}for(const[a,b,f]of[[-18,-14,'#ffc93c'],[2,-16,'#e8364f'],[18,-15,'#5fc3f0'],[-12,-34,'#e8364f'],[10,-36,'#ffc93c'],[-2,-52,'#5fc3f0'],[8,-58,'#e8364f']])ell(c,p+a,q+b,3.800,3.800,f);ell(c,p,q-78,6,6,'#ffd65a')},
  cadeaux(c){shadow(c,.5,.5,30);const g=(x,y,w,z,h,a)=>{box(c,x,y,w,w,z,h,...a);const k=x+w*.42;fl(c,k,k+w*.16,y+w,z,z+h,'#ffe48e')};g(.12,.3,.36,0,18,['#ff7f8f','#e8364f','#b52338']);g(.5,.42,.38,0,22,['#7fd0ff','#3d9ed1','#2a77a3']);g(.35,.2,.3,20,14,['#a5e08a','#5fb536','#3f8521']);const[p,q]=P(.5,.35,36);ell(c,p-5,q-2,5,3,'#ffc93c',.4);ell(c,p+5,q-2,5,3,'#ffc93c',-.4)},
  nid(c){shadow(c,.5,.5,30);const[p,q]=P(.5,.5);ell(c,p,q-3,30,15,'#a8763f');ell(c,p,q-8,27,12,'#7c5428');for(const[a,b,f,g]of[[-12,-14,'#ff9fc0','#fff'],[1,-18,'#8fd6f2','#ffe05a'],[13,-14,'#ffd65a','#ff7f8a'],[-4,-10,'#b9e58a','#fff']]){ell(c,p+a,q+b,8,10.500,f);c.fillStyle=g;c.fillRect(p+a-7,q+b-1.500,14,3)}for(let i=0;i<12;i++)curve(c,[p-28+i*5,q-3,p-24+i*4.500,q+5,p-18+i*4,q+6],i%2?'#d9a860':'#c08a45',3)},
  choco(c){shadow(c,.5,.5,26);const[p,q]=P(.5,.5),f='#7c4724',g='#a5673a';ell(c,p,q-13,17,15,f);ell(c,p,q-33,14,13,f);for(const s of[-1,1])ell(c,p+s*6,q-53,4.500,14,f,s*.12);ell(c,p-5,q-16,7,9,g);ell(c,p-5,q-37,5,4,g);ell(c,p-4,q-34,1.700,2,'#fff');ell(c,p+5,q-34,1.700,2,'#fff');curve(c,[p-14,q-23,p,q-18,p+14,q-23],'#ff6f9c',5);ell(c,p-5,q-20,5,3.500,'#ff9fc0',.4);ell(c,p+5,q-20,5,3.500,'#ff9fc0',-.4)},
  sable(c){shadow(c,.5,.5,32);box(c,.2,.2,.6,.6,0,14,'#fbe6ac','#efcf86','#d3ac5e');for(const[x,y,h]of[[.12,.6,24],[.6,.6,24],[.6,.12,24],[.38,.38,38]]){box(c,x,y,.24,.24,0,h,'#fff0c4','#f4d894','#d9b468');const[p,q]=P(x+.12,y+.12,h);poly(c,[[p-9,q],[p+9,q],[p,q-15]],'#e5be72')}const[p,q]=P(.5,.5,53);c.fillStyle='#7c4724';c.fillRect(p-1,q-14,2,14);poly(c,[[p+1,q-14],[p+13,q-10],[p+1,q-5]],'#ff5f7e')},
  glaces(c){shadow(c,.5,.5,32);box(c,.15,.25,.7,.5,0,22,'#fff','#ffb6cc','#e88fab');for(let i=0;i<4;i++)fl(c,.15+i*.175,.24+i*.175,.75,0,22,'#fff');const[p,q]=P(.5,.5);c.fillStyle='#c98343';c.fillRect(p-1.500,q-56,3,40);for(let i=0;i<6;i++){c.beginPath();c.moveTo(p,q-68);c.lineTo(p-30+i*10,q-50);c.lineTo(p-20+i*10,q-50);c.closePath();c.fillStyle=i%2?'#fff':'#5fc3dd';c.fill()}for(const[a,f]of[[-12,'#ff8fb0'],[0,'#fff0c4'],[12,'#a5673a']]){poly(c,[[p+a-5,q-26],[p+a+5,q-26],[p+a,q-14]],'#e8b566');ell(c,p+a,q-29,6,5.500,f)}},
  lanterne(c){shadow(c,.5,.5,28);const[p,q]=P(.5,.5);ell(c,p,q-16,34,24,'#ffb03a30');for(const[k,f]of[[-14,'#d9651a'],[14,'#d9651a'],[-7,'#ee7d26'],[7,'#ee7d26'],[0,'#ff9a42']])ell(c,p+k,q-16,12,17,f);c.fillStyle='#5b8a35';c.fillRect(p-3,q-40,6,10);for(const s of[-1,1])ell(c,p+s*8,q-20,4,4.500,'#ffe05a');curve(c,[p-10,q-10,p,q-2,p+10,q-10],'#ffe05a',4)},
  manoir(c){shadow(c,.5,.5,32);box(c,.2,.2,.6,.6,0,34,'#8f7bb8','#7a64a8','#5b4784');roof(c,.2,.2,.6,.6,34,30,.09,'#4a3a6e','#372a55','#0000001f');fl(c,.42,.58,.8,0,18,'#2f2348');fl(c,.27,.38,.8,14,25,'#ffe05a');fl(c,.63,.74,.8,14,25,'#ffe05a');fr(c,.8,.4,.58,14,25,'#ffc93c');const[p,q]=P(.85,.85);ell(c,p,q-10,8,9,'#fff');ell(c,p-6,q-2,3,3,'#fff');ell(c,p+6,q-2,3,3,'#fff');ell(c,p,q-1,3,3,'#fff');ell(c,p-3,q-12,1.400,2,'#2a1c18');ell(c,p+3,q-12,1.400,2,'#2a1c18')},
  trophee(c){shadow(c,.5,.5,28);box(c,.24,.24,.52,.52,0,12,'#a5673a','#8b5429','#6f3f1d');const[p,q]=P(.5,.5,12);c.fillStyle='#d99a1e';c.fillRect(p-3,q-14,6,14);ell(c,p,q-1,10,4,'#d99a1e');for(const s of[-1,1])curve(c,[p+s*14,q-38,p+s*27,q-34,p+s*10,q-22],'#e0a020',4);c.beginPath();c.moveTo(p-17,q-44);c.quadraticCurveTo(p-15,q-12,p,q-12);c.quadraticCurveTo(p+15,q-12,p+17,q-44);c.fillStyle='#ffc62e';c.fill();ell(c,p,q-44,17,6,'#ffe48e');paw(c,p,q-29,8,'#c27a06')},
  statue(c){shadow(c,.5,.5,30);box(c,.2,.2,.6,.6,0,16,'#f0e6d3','#d6c8ae','#b5a58a');const cv=mk(300,312),d=cv.getContext('2d');d.drawImage(animalSprite('lion',false),0,0,300,312);d.globalCompositeOperation='source-atop';d.fillStyle='#ffbb1acc';d.fillRect(0,0,300,312);const[p,q]=P(.5,.5,14);c.drawImage(cv,p-37,q-71,74,77)}
};
const SR=2.2, PADT=195;              // résolution des sprites, marge haute
const sprCache={};
function sprite(t,l,part=0,sk=0){
  const k=[t,l,part,sk].join();if(sprCache[k])return sprCache[k];
  const s=B[t].s, w=s*2*TW+60, h=s*2*TH+PADT+24, cv=mk(w*SR,h*SR), c=cv.getContext('2d');
  c.setTransform(SR,0,0,SR,(s*TW+30)*SR,PADT*SR);isEnc(t)?paintEnclosure(c,t,l,part,sk):PAINT[t](c,l);
  if(t==='chemin')return sprCache[k]={cv,ox:s*TW+30,oy:PADT,w,h};
  // lumière du soleil venue de la gauche, puis fin contour assorti aux animaux
  if(!isEnc(t)){c.globalCompositeOperation='source-atop';const g=c.createLinearGradient(-s*TW,-60,s*TW*.8,s*TH*2);g.addColorStop(0,'#fff6d855');g.addColorStop(.5,'#ffffff00');g.addColorStop(1,'#3a103030');c.fillStyle=g;c.fillRect(-s*TW-30,-PADT,w,h)}
  const sil=mk(cv.width,cv.height),d=sil.getContext('2d');d.drawImage(cv,0,0);d.globalCompositeOperation='source-in';d.fillStyle=isEnc(t)?'#4b2a1c60':'#4b2a1c';d.fillRect(0,0,sil.width,sil.height);
  const out=mk(cv.width,cv.height),o=out.getContext('2d'),r=(isEnc(t)?.9:1.100)*SR;for(let i=0;i<8;i++){const a=i*.7854;o.drawImage(sil,Math.cos(a)*r,Math.sin(a)*r)}o.drawImage(cv,0,0);
  return sprCache[k]={cv:out,ox:s*TW+30,oy:PADT,w,h};
}
function drawSprite(c,t,l,x,y,part=0,sk=0,flip=0){const s=sprite(t,l,part,sk);if(flip){c.save();c.translate(x,y);c.scale(-1,1);c.drawImage(s.cv,-s.ox,-s.oy,s.w,s.h);c.restore()}else c.drawImage(s.cv,x-s.ox,y-s.oy,s.w,s.h)}
/* Vignette d'un bâtiment, recadrée sur le dessin */
const thumbCache={};
function thumb(t,l=1,sk=0){
  const k=[t,l,sk].join();if(thumbCache[k])return thumbCache[k];
  const s=B[t].s,tmp=mk(400,420),c=tmp.getContext('2d',{willReadFrequently:true});c.translate(200,230);drawSprite(c,t,l,0,0,0,sk);
  if(isEnc(t)){const a=SPS.find(k=>AN[k].b===t);const[p,q]=P(1.700,1.700);drawAnimal(c,a,p,q,.8);drawSprite(c,t,l,0,0,1,sk)}
  const d=c.getImageData(0,0,400,420).data;let x0=400,y0=420,x1=0,y1=0;
  for(let y=0;y<420;y+=2)for(let x=0;x<400;x+=2)if(d[(y*400+x)*4+3]>20){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
  const w=x1-x0+4,h=y1-y0+4,out=mk(w,h);out.getContext('2d').drawImage(tmp,x0-1,y0-1,w,h,0,0,w,h);
  return thumbCache[k]=out.toDataURL();
}
/* Petites icônes sur canvas pour les bulles et particules */
const ICON={
  glace(c,x,y,r){poly(c,[[x-r*.55,y],[x+r*.55,y],[x,y+r*1.100]],'#e8b566');ell(c,x,y-r*.25,r*.7,r*.65,'#ff8fb0');ell(c,x-r*.2,y-r*.45,r*.2,r*.15,'#ffffffa0')},
  souvenir(c,x,y,r){ell(c,x,y-r*.25,r*.65,r*.8,'#ff7350');ell(c,x-r*.2,y-r*.5,r*.18,r*.25,'#ffffff90');curve(c,[x,y+r*.55,x+r*.3,y+r*.8,x,y+r*1.200],'#7c4724',1.500)},
  coin(c,x,y,r){ell(c,x,y+r*.12,r,r,'#c27a06');ell(c,x,y,r,r,'#ffc62e');ell(c,x,y,r*.72,r*.72,'#ffdf72');paw(c,x,y,r*.42,'#d18a0c')},
  food(c,x,y,r){ell(c,x-r*.3,y-r*.7,r*.45,r*.22,'#58b030',.5);ell(c,x+r*.35,y-r*.7,r*.45,r*.22,'#58b030',-.5);ell(c,x-r*.42,y,r*.48,r*.48,'#d92f55');ell(c,x+r*.42,y,r*.48,r*.48,'#ee4468');ell(c,x,y+r*.42,r*.5,r*.5,'#f8587c')},
  heart(c,x,y,r){c.fillStyle='#f2406a';c.beginPath();c.moveTo(x,y+r*.9);c.bezierCurveTo(x-r*1.700,y-r*.3,x-r*.6,y-r*1.300,x,y-r*.4);c.bezierCurveTo(x+r*.6,y-r*1.300,x+r*1.700,y-r*.3,x,y+r*.9);c.fill()},
  bowl(c,x,y,r){ell(c,x,y-r*.1,r*.7,r*.45,'#a8642f');poly(c,[[x-r,y],[x+r,y],[x+r*.7,y+r*.75],[x-r*.7,y+r*.75]],'#3d9ed1','#3d9ed1',2)},
  broom(c,x,y,r){c.save();c.translate(x,y);c.rotate(.7);c.fillStyle='#a5673a';c.fillRect(-r*.12,-r*1.200,r*.24,r*1.300);c.fillStyle='#e4574a';c.fillRect(-r*.4,0,r*.8,r*.22);poly(c,[[-r*.4,r*.2],[r*.4,r*.2],[r*.65,r],[-r*.65,r]],'#f3c04a');c.restore()},
  chest(c,x,y,r){c.fillStyle='#8b4f25';rrect(c,x-r,y-r*.7,r*2,r*1.500,r*.3);c.fill();c.fillStyle='#ffc62e';c.fillRect(x-r,y-r*.05,r*2,r*.22);c.fillRect(x-r*.22,y-r*.25,r*.44,r*.6)},
  cadeau(c,x,y,r){c.fillStyle='#e8364f';rrect(c,x-r*.85,y-r*.45,r*1.700,r*1.300,r*.2);c.fill();c.fillStyle='#ff6b7f';rrect(c,x-r,y-r*.65,r*2,r*.5,r*.15);c.fill();c.fillStyle='#ffe48e';c.fillRect(x-r*.17,y-r*.65,r*.34,r*1.500);ell(c,x-r*.35,y-r*.85,r*.38,r*.22,'#ffc93c',.5);ell(c,x+r*.35,y-r*.85,r*.38,r*.22,'#ffc93c',-.5)},
  oeuf(c,x,y,r){ell(c,x,y,r*.8,r*1.050,'#ff9fc0');c.fillStyle='#fff';c.fillRect(x-r*.75,y-r*.2,r*1.500,r*.35);for(const k of[-.4,0,.4])ell(c,x+r*k,y+r*.5,r*.13,r*.13,'#ffe05a');ell(c,x-r*.25,y-r*.6,r*.2,r*.15,'#ffffff90')},
  coquillage(c,x,y,r){c.beginPath();c.moveTo(x,y+r*.9);for(let i=0;i<=8;i++){const a=Math.PI+i/8*Math.PI;c.lineTo(x+Math.cos(a)*r*1.050,y+Math.sin(a)*r*.95)}c.closePath();c.fillStyle='#ffc2a0';c.fill();for(const k of[-.6,-.2,.2,.6]){c.beginPath();c.moveTo(x,y+r*.8);c.lineTo(x+r*k*1.300,y-r*.6);c.strokeStyle='#e8896a';c.lineWidth=r*.13;c.stroke()}ell(c,x,y+r*.8,r*.35,r*.2,'#e8896a')},
  bonbon(c,x,y,r){for(const s of[-1,1])poly(c,[[x+s*r*.5,y],[x+s*r*1.200,y-r*.5],[x+s*r*1.200,y+r*.5]],'#ffb03a');ell(c,x,y,r*.7,r*.65,'#ff7a2b');curve(c,[x-r*.3,y-r*.5,x+r*.1,y,x-r*.2,y+r*.5],'#fff',r*.2)},
  dechet(c,x,y,r){c.save();c.translate(x,y);c.rotate(.6);c.fillStyle='#8fd6c4';rrect(c,-r*.4,-r*.6,r*.8,r*1.600,r*.25);c.fill();c.fillStyle='#bff0e4';c.fillRect(-r*.2,-r*.3,r*.2,r*1);c.fillStyle='#e8604a';c.fillRect(-r*.22,-r*1,r*.44,r*.42);c.restore()},
  care(c,x,y,r){ICON.heart(c,x,y,r);c.fillStyle='#fff';c.fillRect(x-r*.13,y-r*.4,r*.26,r*.75);c.fillRect(x-r*.38,y-r*.15,r*.76,r*.26)}
};

/* Décor fixe : l'île entière est peinte une seule fois */
const WX=-1240, WY=-360, WW=2480, WH=1480, WR=1.3;
/* Icône dessinée, sous forme d'image pour l'interface */
const iconURL=k=>urlCache['i'+k]||(urlCache['i'+k]=(()=>{const cv=mk(96,96),c=cv.getContext('2d');ICON[k](c,48,50,34);return cv.toDataURL()})());
let groundCv=null;
/* Portrait d'un spécialiste de l'équipe */
function heroURL(k){return urlCache['h'+k]||(urlCache['h'+k]=(()=>{const h=HERO[k]||CAST[k],cv=mk(200,200),c=cv.getContext('2d');c.scale(2,2);
  c.fillStyle='#bfe6d8';c.fillRect(0,0,100,100);c.fillStyle=h.coat;rrect(c,20,68,60,46,18);c.fill();c.fillStyle='#00000014';c.fillRect(49,70,2,30);ell(c,50,68,11,8,h.skin);
  ell(c,50,40,27,27,h.hair);ell(c,50,46,22,22,h.skin);c.fillStyle=h.hair;c.beginPath();c.arc(50,40,23,Math.PI,0);c.quadraticCurveTo(58,34,44,33);c.quadraticCurveTo(32,34,27,40);c.fill();
  if(h.hat){ell(c,50,28,37,8,h.hat);c.fillStyle=h.hat;rrect(c,31,6,38,24,11);c.fill();c.fillStyle='#00000030';c.fillRect(31,22,38,5)}
  for(const s of[-1,1]){ell(c,50+s*8,47,3,3.800,'#2a1c18');ell(c,49+s*8,45.500,1.200,1.300,'#fff');ell(c,50+s*14,54,4,2.600,'#ff7f8a66')}curve(c,[44,55,50,61,56,55],'#a34b3c',2.400);
  if(k==='zoe'){for(const s of[-1,1]){ell(c,50+s*29,44,8,11,h.hair);ell(c,50+s*25,36,4,4,'#ff7350')}}if(k==='soin'){c.fillStyle='#5fb536';rrect(c,34,74,32,26,6);c.fill();paw(c,50,84,6,'#fff')}
  if(k==='vet'){curve(c,[37,72,38,90,50,90],'#46b39d',3);curve(c,[63,72,62,90,50,90],'#46b39d',3);ell(c,50,91,5,5,'#8a9aa5')}if(k==='bota'){ell(c,64,82,5,9,'#5fb536',.5);ell(c,72,80,5,9,'#8bd362',1)}if(k==='ranger'){ell(c,64,84,7,7,'#ffc62e');paw(c,64,83,4,'#a5673a')}
  return cv.toDataURL()})())}
function paintGround(){
  setGrid();const g=(N-16)/2;
  SEASON=THEMES[S?.th]||THEMES.ete;const K=SEASON.c;
  const cv=mk(WW*WR,WH*WR),c=cv.getContext('2d'),rand=seeded(77);c.setTransform(WR,0,0,WR,-WX*WR,-WY*WR);
  const blob=(R0,dy,f)=>{const R=R0+g;c.beginPath();for(let i=0;i<=120;i++){const t=i/120*Math.PI*2,k=Math.pow(Math.abs(Math.cos(t))**3.400+Math.abs(Math.sin(t))**3.400,-1/3.400),r=(R+Math.sin(t*5+1)*.22+Math.sin(t*9)*.13)*k,[x,y]=P(N/2+Math.cos(t)*r,N/2+Math.sin(t)*r);i?c.lineTo(x,y+dy):c.moveTo(x,y+dy)}c.closePath();c.fillStyle=f;c.fill()};
  blob(11.900,16,'#4cc4d0');blob(11.300,12,'#7ddcdd');blob(10.900,12,'#d6f6ee');blob(10.650,10,'#d9ab63');blob(10.650,0,'#f9e2a4');blob(9.900,5,K[3]);blob(9.900,0,K[0]);
  for(let x=0;x<N;x++)for(let y=0;y<N;y++)poly(c,[P(x,y),P(x+1,y),P(x+1,y+1),P(x,y+1)],(x+y)%2?K[1]:K[2]);
  // reflets de prairie : grandes taches claires et sombres, trèfles et pâquerettes
  for(let i=0;i<26;i++){const[x,y]=P(rand()*N,rand()*N),r=60+rand()*90,g=c.createRadialGradient(x,y*2,0,x,y*2,r);g.addColorStop(0,i%2?'#ffffa018':'#1f6a2a1c');g.addColorStop(1,'#ffffff00');c.save();c.scale(1,.5);c.fillStyle=g;c.fillRect(x-r,y*2-r,r*2,r*2);c.restore()}
  for(let i=0;i<120;i++){const[x,y]=P(rand()*N,rand()*N);if(i%3)ell(c,x,y,2.200,1.300,K[3]+'90');else{for(let k=0;k<4;k++)ell(c,x+Math.cos(k*1.571)*1.900,y+Math.sin(k*1.571)*1.200,1.300,1,SEASON.f[0]);ell(c,x,y,.9,.7,'#ffd24a')}}
  // plage : rides du sable, galets et coquillages
  for(let i=0;i<150;i++){const t=rand()*6.283,k=Math.pow(Math.abs(Math.cos(t))**3.400+Math.abs(Math.sin(t))**3.400,-1/3.400),r=(10.150+g+rand()*.3+Math.sin(t*5+1)*.22+Math.sin(t*9)*.13)*k,[x,y]=P(N/2+Math.cos(t)*r,N/2+Math.sin(t)*r);if(i%5)curve(c,[x-6,y,x,y-2,x+6,y],'#e2c078',1.400);else if(i%2)ell(c,x,y,3,2,'#c9bda8');else ICON.coquillage(c,x,y,3.600)}
  for(let i=0;i<190;i++){const[x,y]=P(rand()*N,rand()*N);curve(c,[x-3,y-5,x-1,y-2,x,y],K[4],1.800);curve(c,[x+3,y-6,x+1,y-2,x,y],K[4],1.800)}
  // ponton d'arrivée des visiteurs
  for(let i=0;i<2;i++){c.save();c.translate(...P(N+i,6));PAINT.chemin(c);c.restore()}
  box(c,N+1.900,6,3.200,1,0,8,'#d59a5c','#a5673a','#7c4724');for(let i=1;i<9;i++){const a=P(N+1.900+i*.36,6,8),b=P(N+1.900+i*.36,7,8);c.strokeStyle='#a5673a';c.lineWidth=1.500;c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke()}
  // ceinture d'arbres derrière, buissons bas devant pour ne rien masquer
  const items=[];
  for(let i=0;i<38;i++)items.push([rand()*(N+1)-1.200,-.55-rand()*1,1]);for(let i=0;i<38;i++)items.push([-.55-rand()*1,rand()*(N+1)-1.200,1]);
  for(let i=0;i<23;i++){const v=rand()*N;if(v<5||v>8)items.push([N+.5+rand()*.8,v,0])}for(let i=0;i<23;i++)items.push([rand()*N,N+.5+rand()*.8,0]);
  items.sort((a,b)=>a[0]+a[1]-b[0]-b[1]);
  for(const[x,y,tall]of items){const r=rand();if(tall)r<.42?tree(c,x,y,'sapin',.8+rand()*.4):r<.8?tree(c,x,y,'rond',.8+rand()*.4):r<.9?tree(c,x,y,'cerisier',.9):rock(c,x,y,1.200);else r<.45?bush(c,x,y,.9):r<.7?rock(c,x,y,.7):flowers(c,x,y,SEASON.f)}
  SEASON=null;return cv;
}
