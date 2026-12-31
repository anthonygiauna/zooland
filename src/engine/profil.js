/* =====================================================================
   ANIMAUX EN MARCHE : vue de profil (4 pas) et vue de dos (2 pas)
   Même boîte de 100 unités que la vue de face, regard vers la droite
   ===================================================================== */
const BIRD=['pingouin','poule','fou','flamant','aigle','perroquet','toucan','colibri','paon','hibou','phenix','chauve'];
const SWIM=['dauphin','baleine','phoque','globe'];
const FRONT=['crabe','pieuvre'];      // ils avancent de face, comme en vrai
function paintWalk(c,sp,ra,cos,ne,v){
  if(FRONT.includes(sp)){paintAnimal(c,sp,false,ra,cos,ne);return}
  if(v>=5){paintBack(c,sp,ra,cos,ne,v-5);return}
  const a=artOf(sp,ra,ne),f=v-1,k=[0,1,0,-1][f];
  c.save();if(ne)c.scale(.86,.86);
  if(SWIM.includes(sp))sideSwim(c,a,sp,k);else if(BIRD.includes(sp))sideBird(c,a,sp,k);else sideQuad(c,a,sp,k,ne);
  c.restore();if(cos){c.save();c.translate(ne?12:14,ne?5:0);c.scale(.86,.92);paintCos(c,cos);c.restore()}
}
const eyeS=(c,x,y,ne,w)=>{const r=ne?1.250:1;if(w)ell(c,x,y,5.600*r,6.200*r,'#fff');ell(c,x,y,4.300*r,5.200*r,'#2a1c18');ell(c,x+1.200,y-2,1.700*r,1.900*r,'#fff');ell(c,x-4,y+9,4,2.600,'#ff7f8a66')};
/* Quadrupède : corps allongé, quatre pattes, tête tournée vers la droite */
function sideQuad(c,a,sp,k,ne){
  const E=(x,y,rx,ry,f,r=0)=>ell(c,x,y,rx,ry,f,r),leg=(x,d,back)=>{const s=k*d*6;c.lineCap='round';c.beginPath();c.moveTo(x,-20);c.quadraticCurveTo(x+s*.3,-10,x+s,-4);c.strokeStyle=back?a.d:a.arm||(a.limb?a.feet:a.c);c.lineWidth=11;c.stroke();E(x+s+1.500,-3,6.500,4,a.feet||a.d)};
  if(a.wings){c.save();c.translate(-14,-14);c.scale(.8,.8);c.beginPath();c.moveTo(6,-24);c.quadraticCurveTo(-8,-70,-44,-72);c.quadraticCurveTo(-34,-52,-40,-40);c.quadraticCurveTo(-24,-42,-10,-22);c.closePath();c.fillStyle=a.wings;c.fill();c.restore()}
  // queue
  const T=a.tail,wag=k*3;
  if(T==='fox'||T==='ring'){c.save();c.beginPath();c.moveTo(-20,-30);c.bezierCurveTo(-40,-50,-58,-40+wag,-54,-14+wag);c.bezierCurveTo(-44,-8,-30,-10,-20,-20);c.closePath();c.fillStyle=a.c;c.fill();c.clip();if(T==='fox')E(-54,-16+wag,13,12,a.tip);else for(let i=0;i<4;i++)curve(c,[-28-i*8,-48,-26-i*8,-28,-30-i*8,-6],a.tip,4);c.restore()}
  else if(T==='beaver')E(-38,-14+wag*.5,18,7,a.tip,.3);
  else if(T){curve(c,[-22,-28,-46,-20,-46,-42+wag],a.c,7);E(-46,-44+wag,T==='tuft'?7:4.500,T==='tuft'?8:6,a.tip)}
  else if(a.hair)for(let i=0;i<4;i++)curve(c,[-24,-34+i*2,-44-i*2,-34+i*4,-42-i*3,-10+i*2+wag],a.hair[i%a.hair.length],6);
  else if(['side','flop','fan'].includes(a.ear)){curve(c,[-25,-32,-36,-24,-34,-12+wag],a.d,4);E(-34,-11+wag,3.500,5,a.d)}else E(-29,-30,7,7,a.ear==='long'?a.b:a.c);
  leg(-10,-1,1);leg(18,1,1);
  // corps
  if(a.wool)for(let i=0;i<12;i++){const t=i/12*6.283;E(-3+Math.cos(t)*25,-27+Math.sin(t)*14,9,9,a.c)}
  E(-3,-26,29,17,a.c);E(-1,-13,19,4.500,a.b);
  if(a.quill){for(let i=0;i<15;i++){const t=2.900+i/14*3.300;poly(c,[[-4+Math.cos(t-.12)*28,-26+Math.sin(t-.12)*22],[-4+Math.cos(t)*42,-27+Math.sin(t)*34],[-4+Math.cos(t+.12)*28,-26+Math.sin(t+.12)*22]],i%2?a.quill:'#5a4230')}E(-6,-31,29,20,a.quill)}
  if(a.shell){E(-4,-30,30,23,'#7d4825');E(-4,-32,28,20,a.shell);for(const[x,y]of[[-18,-34],[-3,-42],[12,-34],[-4,-27]])E(x,y,6.500,5.500,a.plate||'#c98b52');}
  if(a.stripes)for(const x of[-22,-13,-4,5,14])curve(c,[x,-42,x-3,-34,x+1,-25],a.stripes,3.600);
  if(a.ros||a.dots||a.spots)for(const[x,y]of[[-22,-32],[-13,-37],[-4,-33],[5,-38],[-17,-25],[-7,-26]])E(x,y,2.700,2.300,a.dots||a.ros||a.spots);
  if(a.blobs)for(const[x,y]of[[-20,-34],[-6,-38],[8,-33],[-12,-25]])E(x,y,5,3.500,a.blobs);
  if(a.patches){E(-14,-32,10,9,a.patches,.3);E(6,-37,7,5,a.patches)}
  if(sp==='panda'){E(13,-28,9,17,a.d)}
  if(a.spine)for(let i=0;i<6;i++){const x=-24+i*8,y=-42-Math.sin((i+.5)/6*3.140)*3;poly(c,[[x-5,y+5],[x-2,y-9],[x+5,y+4]],a.spine,a.spine,2)}
  leg(-18,1);leg(11,-1);
  // cou et tête
  c.save();c.translate(20,-2);const h=ne?1.080:1;c.translate(0,-52);c.scale(h,h);c.translate(0,52);
  if(a.mane){for(let i=0;i<12;i++){const t=i/12*6.283;E(-2+Math.cos(t)*23,-52+Math.sin(t)*23,9,9,a.mane)}E(-2,-52,25,25,a.mane)}
  if(a.hair)for(let i=0;i<7;i++)E(-15-Math.sin(i/6*3.140)*5,-74+i*7,8,8,a.hair[i%a.hair.length]);
  if(a.crest)for(let i=0;i<5;i++)E(-13-i*2,-72+i*7,5,6,a.crest);
  if(a.antler){curve(c,[-2,-70,-14,-88,-8,-104],'#8a6239',4.500);curve(c,[-9,-84,2,-90,4,-100],'#8a6239',4);curve(c,[-10,-90,-20,-94,-22,-102],'#8a6239',3.500)}
  if(a.ibex)curve(c,[0,-70,-12,-104,-34,-78],a.ibex,8);
  if(a.horns){curve(c,[-2,-70,-4,-84,6,-90],'#e6d2a6',6)}
  if(a.wool)for(let i=5;i<14;i++){const t=i/14*6.283+.6;E(-2+Math.cos(t)*19,-54+Math.sin(t)*18,8,8,a.c)}
  if(a.ear==='gill')for(const[x,y,r]of[[-14,-70,-.8],[-20,-56,-1.500],[-14,-43,-2.100]]){E(x,y,5,13,a.d,r);E(x,y,2.400,9,a.in,r)}
  if(a.ear==='point'||a.ear==='huge'){const H=a.ear==='huge'?18:0;poly(c,[[-14,-66],[-12-H*.3,-90-H],[4,-72]],a.d,a.d,4)}
  E(0,-52,23,21,a.c);
  c.save();c.beginPath();c.ellipse(0,-52,23,21,0,0,7);c.clip();if(a.cheek)E(8,-40,17,13,a.cheek);if(a.face)E(12,-49,15,17,a.face);if(a.stripes)for(const[x,y]of[[-16,-60],[-18,-50],[-14,-41]])curve(c,[x-6,y,x,y+1,x+9,y+3],a.stripes,3.500);if(a.patches)E(2,-60,13,13,a.patches);if(a.ros)for(const[x,y]of[[-10,-64],[-14,-54],[-2,-68]])E(x,y,2.600,2.200,a.ros);if(a.mask)E(8,-54,9,9.500,a.mask,-.3);if(a.blobs){E(-10,-62,6,5,a.blobs);E(-14,-46,4,5,a.blobs)}c.restore();
  if(a.quill)for(let i=0;i<8;i++){const t=2.300+i/7*2.500;poly(c,[[Math.cos(t-.16)*20,-52+Math.sin(t-.16)*19],[Math.cos(t)*34,-53+Math.sin(t)*31],[Math.cos(t+.16)*20,-52+Math.sin(t+.16)*19]],i%2?a.quill:'#5a4230')}
  // museau
  if(a.bill){E(27,-43,17,6,a.bill);E(29,-46,9,2,'#ffffff50')}
  else if(a.trunk){c.beginPath();c.moveTo(14,-54);c.quadraticCurveTo(34,-50,30,-18+k*2);c.strokeStyle=a.d;c.lineWidth=13;c.lineCap='round';c.stroke();c.strokeStyle=a.c;c.lineWidth=9;c.stroke();curve(c,[13,-40,22,-34,27,-38],'#fffbe8',4)}
  else if(a.mz||a.no){const b=a.big||0;E(b?20:17,-44,b===2?17:b?14:11,b===2?13:b?11:9,a.mz||a.c);E(b?30:26,-48,b?2.400:4,b?3:3.200,a.no||'#3a2620');curve(c,[13,-39,19,-35,25,-39],a.no||'#3a2620',1.800);if(b===2){c.fillStyle='#fffdf4';rrect(c,22,-36,5,6,2);c.fill()}}
  else{E(16,-46,11,9,a.c);curve(c,[9,-42,17,-37,25,-43],a.shell?'#386b22':a.eyeW?'#ff9f9f':'#a8425e',2.200);if(a.tongue)curve(c,[24,-42,30,-42,33,-39+k],'#ff6f8c',2.500)}
  if(a.goatee)poly(c,[[12,-34],[21,-35],[15,-22]],a.goatee,a.goatee,3);
  if(a.wh){curve(c,[10,-42,3,-41,-3,-43],'#6d625c',1);curve(c,[10,-39,3,-37,-2,-37],'#6d625c',1)}
  // oreilles proches
  const e=a.ear;if(e==='long'){E(-8,-84,7,19,a.c,-.35);E(-8,-83,3.500,14,a.in,-.35)}else if(e==='point'||e==='huge'){const H=e==='huge'?20:0;poly(c,[[-10,-66],[0,-92-H],[10,-68]],a.c,a.c,4);poly(c,[[-5,-68],[0,-86-H],[5,-69]],a.in);if(a.tuftE)curve(c,[0,-92,-1,-98,-3,-104],a.tuftE,4)}else if(e==='round'){E(-8,-71,9,9,a.earc||a.c);E(-7,-70,5,5,a.in)}else if(e==='tiny'||e==='ape'){const r=e==='ape'?9:6;E(-11,-62,r,r,a.c);E(-11,-62,r*.55,r*.55,a.in)}else if(e==='side'||e==='flop'){E(-14,-66,6.500,12,a.d===a.stripes?a.c:a.d,-.9);E(-14,-66,3.400,8,a.in,-.9)}else if(e==='fan'||e==='fanS'){const r=e==='fan'?1:.7;E(-14,-50,18*r,22*r,a.d,.15);E(-13,-49,13*r,16*r,a.in,.15)}
  if(a.uni)poly(c,[[2,-71],[11,-69],[14,-98]],'#ffd65a','#e8b02e',1.500);if(a.brow)E(9,-65,5,3,a.brow,.2);
  if(ne)curve(c,[-2,-72,0,-81,7,-80],a.d,3);
  eyeS(c,9,-54,ne,a.mask||a.eyeW||a.patches);c.restore();
}
/* Oiseau : debout sur deux pattes, bec et queue de profil */
function sideBird(c,a,sp,k){
  const E=(x,y,rx,ry,f,r=0)=>ell(c,x,y,rx,ry,f,r),long=sp==='flamant',up=long?12:0;
  c.lineCap='round';for(const d of[-1,1]){const s=k*d*7;c.beginPath();c.moveTo(-1,-14-up);c.lineTo(s,-3);c.strokeStyle=a.feet||a.d;c.lineWidth=long?3.500:4.500;c.stroke();E(s+4,-2.500,7,3,a.feet||a.d)}
  c.save();c.translate(0,-up);
  if(a.roue){for(let i=0;i<9;i++)curve(c,[-10,-28,-32,-34+i*3,-54,-22+i*3+k],a.roue,6);for(let i=0;i<4;i++){E(-54,-22+i*7,5,5,'#ffd65a');E(-54,-22+i*7,2.600,2.600,a.oeil)}}
  else if(a.flame)for(const[y,f]of[[-20,'#ff5a2e'],[-30,'#ff8a2e'],[-26,'#ffd65a']])curve(c,[-12,-26,-36,y+k*2,-52,y-12],f,9);
  else poly(c,[[-14,-32],[-42,-22+k*2],[-36,-10+k*2],[-10,-16]],a.d,a.d,4);
  E(-2,-26,22,19,a.c,-.2);E(5,-22,14,14,a.b);if(a.neck)E(8,-37,13,6,a.neck);
  if(a.wings){c.beginPath();c.moveTo(2,-36);c.quadraticCurveTo(-20,-70-k*6,-48,-50-k*8);c.quadraticCurveTo(-38,-40,-40,-28);c.quadraticCurveTo(-22,-32,-10,-18);c.closePath();c.fillStyle=a.wings;c.fill()}else{E(-7,-27,14,10,a.d,.35+k*.1);curve(c,[-16,-26,-8,-20,2,-24],'#ffffff40',2)}
  c.translate(8,0);
  if(a.comb)for(const[x,y]of[[-6,-74],[1,-78],[8,-74]])E(x,y,6,7,a.comb);
  if(a.crown)for(const i of[-1,0,1]){curve(c,[-2,-70,-3+i*4,-80,-4+i*6,-87],a.d,1.800);E(-4+i*6,-89,2.800,2.800,a.crown)}
  if(a.tuft)for(const i of[0,1,2])curve(c,[-4,-70,-10-i*4,-78+i*2,-16-i*3,-76+i*6],a.d,4);if(a.flame)for(const[x,f]of[[-10,'#ff5a2e'],[0,'#ffd65a']])poly(c,[[x-6,-68],[x-10,-94],[x+8,-70]],f,f,4);
  if(a.horn2)poly(c,[[-10,-66],[-10,-88],[4,-70]],a.horn2,a.horn2,3);if(a.ear==='huge'){poly(c,[[-12,-64],[-10,-102],[8,-68]],a.c,a.c,5);poly(c,[[-7,-68],[-8,-94],[3,-69]],a.in)}
  // bec
  if(a.bbill){c.beginPath();c.moveTo(14,-62);c.quadraticCurveTo(46,-66,50,-44);c.quadraticCurveTo(34,-44,14,-42);c.closePath();c.fillStyle=a.bbill;c.fill();E(47,-46,5,5,'#3a2a26')}
  else if(a.nbeak)poly(c,[[16,-55],[16,-49],[52,-50]],a.nbeak,a.nbeak,2);
  else if(a.hook){c.beginPath();c.moveTo(16,-58);c.quadraticCurveTo(38,-56,36,-34);c.quadraticCurveTo(28,-42,16,-44);c.closePath();c.fillStyle='#fff1e0';c.fill();E(34,-39,4,6,'#2f2a30',-.3)}
  E(0,-52,22,20.500,a.c);c.save();c.beginPath();c.ellipse(0,-52,22,20.500,0,0,7);c.clip();if(a.top)E(0,-68,24,16,a.top);if(a.face)E(12,-49,14,16,a.face);if(a.rings)E(9,-54,12,12,a.rings);c.restore();
  if(a.beak)poly(c,[[18,-56],[35,-48],[18,-42]],a.beak,a.beak,3);if(a.mz){E(18,-45,9,7,a.mz);E(26,-48,3,2.600,a.no)}
  if(a.browE)curve(c,[2,-63,9,-64,16,-59],a.browE,3.500);
  eyeS(c,9,-54,a.baby,a.rings);c.restore();
}
/* Nageurs : corps couché, queue qui ondule */
function sideSwim(c,a,sp,k){
  const E=(x,y,rx,ry,f,r=0)=>ell(c,x,y,rx,ry,f,r),y=-26,w=k*5;
  if(sp==='globe'){for(let i=0;i<16;i++){const t=i/16*6.283;poly(c,[[Math.cos(t-.12)*28,y-6+Math.sin(t-.12)*26],[Math.cos(t)*40,y-6+Math.sin(t)*37],[Math.cos(t+.12)*28,y-6+Math.sin(t+.12)*26]],a.d)}poly(c,[[-26,y-8],[-46,y-22+w],[-46,y+8+w]],a.d,a.d,5);E(0,y-6,32,29,a.c);E(3,y+8,24,14,a.b);E(-6,y,9,7,a.d,.3+k*.2);eyeS(c,15,y-14,a.baby);curve(c,[20,y,27,y+3,31,y-3],'#a8425e',2.200);return}
  poly(c,[[-34,y-4],[-54,y-20+w],[-48,y-4+w],[-56,y+8+w]],a.d,a.d,5);
  if(a.fin){c.beginPath();c.moveTo(-10,y-18);c.quadraticCurveTo(-10,y-42,-24,y-40);c.quadraticCurveTo(-22,y-28,-26,y-14);c.fillStyle=a.d;c.fill()}
  c.beginPath();c.moveTo(-42,y-4+w*.5);c.quadraticCurveTo(-20,y-26,12,y-24);c.quadraticCurveTo(44,y-20,42,y);c.quadraticCurveTo(36,y+20,6,y+19);c.quadraticCurveTo(-22,y+18,-42,y-4+w*.5);c.fillStyle=a.c;c.fill();
  c.save();c.clip();E(10,y+16,36,13,a.b);if(a.spots)for(const[p,q]of[[-20,-10],[-8,-15],[4,-14],[-14,-2]])E(p,y+q,2.800,2.400,a.spots);c.restore();
  if(a.beakD){E(42,y,14,5,a.c);E(43,y+3.500,12,3.500,a.b)}if(a.mz){E(38,y-1,9,8,a.mz);E(45,y-4,3,2.600,a.no);if(a.wh)for(const d of[0,4])curve(c,[36,y+d,29,y+1+d,25,y-1+d],'#6d625c',1)}else curve(c,[24,y+3,33,y+9,41,y+3],'#2f5a90',2.200);
  if(a.spout){curve(c,[8,y-24,6,y-42,-4,y-43],'#8fd6f2',4);curve(c,[8,y-24,10,y-42,20,y-43],'#8fd6f2',4)}
  E(4,y+15,15,6,a.d,.5+k*.25);eyeS(c,25,y-8,a.baby);
}
/* Vue de dos : le corps devant la tête, sans visage */
function paintBack(c,sp,ra,cos,ne,f){
  const a=artOf(sp,ra,ne),E=(x,y,rx,ry,g,r=0)=>ell(c,x,y,rx,ry,g,r),k=f?1:-1,both=fn=>{fn(1);c.save();c.scale(-1,1);fn(-1);c.restore()};
  c.save();if(ne)c.scale(.88,.88);
  if(a.antler)both(()=>{curve(c,[10,-70,16,-88,28,-96],'#8a6239',4.500);curve(c,[16,-84,22,-84,30,-83],'#8a6239',4)});if(a.ibex)both(()=>curve(c,[8,-73,14,-104,40,-88],a.ibex,8));if(a.horns)both(()=>curve(c,[14,-72,28,-76,28,-90],'#e6d2a6',7));
  if(a.flame)paintFlames(c,a.flame);if(a.fin||a.shell||a.hook||a.beak||a.flip||sp==='phoque')both(()=>E(23,-23,6,14,a.shell?a.c:a.d,-.55));
  // pattes
  both(s=>{const u=k*s>0?3:0;E(11,-4-u,9.500,6,a.feet||a.d)});
  if(a.mane)E(0,-56,34,32,a.mane);
  both(()=>{switch(a.ear){case'long':E(11,-86,7,19,a.c,.14);break;case'point':poly(c,[[8,-74],[25,-94],[29,-62]],a.d,a.d,4);if(a.tuftE)curve(c,[24,-90,26,-98,29,-104],a.tuftE,4);break;case'huge':poly(c,[[4,-72],[30,-108],[33,-60]],a.c,a.c,6);break;case'flop':poly(c,[[6,-74],[27,-86],[30,-64]],a.c,a.c,5);break;case'round':E(20,-74,9.500,9.500,a.earc||a.c);break;case'tiny':E(23,-68,6,6,a.c);break;case'side':E(27,-70,6.500,13,a.d,1);break;case'fan':E(33,-54,17,21,a.d,-.15);break;case'ape':E(28,-54,9,9.500,a.c);break;case'gill':for(const[x,y,r]of[[33,-70,.9],[38,-56,1.500],[33,-43,2.100]])E(x,y,5,13,a.d,r)}});
  if(a.horn2)both(()=>poly(c,[[8,-74],[24,-92],[26,-66]],a.horn2,a.horn2,3));if(a.comb)for(const x of[-8,1,9])E(x,-79,6,7,a.comb);if(a.crown)for(const i of[-1,0,1]){curve(c,[0,-76,i*4,-86,i*8,-90],a.d,1.800);E(i*8,-92,2.800,2.800,a.crown)}
  E(0,-54,27,24,a.mane&&!ne?a.mane:a.top||a.c);
  if(a.wool)for(let i=0;i<16;i++){const t=i/16*6.283;E(Math.cos(t)*23,-55+Math.sin(t)*20,9,9,a.c)}
  if(a.patches)E(12,-60,12,12,a.patches);if(a.hair)for(let i=0;i<7;i++)E(Math.sin(i*2)*5,-78+i*8,10,8,a.hair[i%a.hair.length]);if(a.crest)for(let i=0;i<6;i++)E(0,-78+i*8,5,6,a.crest);
  if(a.stripes)for(const y of[-66,-57,-48])both(()=>curve(c,[25,y,16,y-2,8,y+2],a.stripes,3.500));if(a.ros)for(const[x,y]of[[-12,-64],[0,-68],[12,-64],[-14,-52],[14,-52],[0,-56]])E(x,y,2.700,2.300,a.ros);if(a.blobs)for(const[x,y]of[[-10,-64],[12,-60],[0,-48]])E(x,y,6,5,a.blobs);
  E(0,-22,24,21,a.c);if(a.wool)for(let i=0;i<12;i++){const t=i/12*6.283;E(Math.cos(t)*19,-23+Math.sin(t)*16,9,9,a.c)}
  if(a.stripes)for(const y of[-32,-23,-14])both(()=>curve(c,[23,y,15,y-2,7,y+2],a.stripes,3.500));if(a.ros||a.dots||a.spots)for(const[x,y]of[[-13,-30],[13,-30],[0,-34],[-15,-19],[15,-19]])E(x,y,2.700,2.300,a.dots||a.ros||a.spots);if(a.blobs)for(const[x,y]of[[-12,-28],[11,-20]])E(x,y,6,5,a.blobs);if(a.patches)E(-10,-27,9,8,a.patches);if(sp==='panda')E(0,-34,24,8,a.d);
  if(a.shell){E(0,-27,31,28,'#7d4825');E(0,-28,28,25,a.shell);for(const[x,y]of[[0,-28],[-15,-37],[15,-37],[-15,-18],[15,-18]])E(x,y,7,6.500,a.plate||'#c98b52')}
  if(a.quill){E(0,-38,31,36,a.quill);for(let i=0;i<34;i++){const t=i*2.400,r=Math.sqrt(i/34)*30,x=Math.cos(t)*r,y=-38+Math.sin(t)*r*1.150;poly(c,[[x-3,y+4],[x+Math.cos(t)*7,y+Math.sin(t)*7-4],[x+3,y+4]],i%2?'#5a4230':'#a8845f')}}
  if(a.spine)for(let i=0;i<7;i++){const y=-80+i*11;poly(c,[[-5,y+6],[0,y-6],[5,y+6]],a.spine,a.spine,2)}
  if(a.wings)paintWings(c,a);if(a.roue)paintRoue(c,a);
  c.globalAlpha=.16;c.lineWidth=3;c.beginPath();c.arc(0,-55,25,.55,2.590);c.strokeStyle='#2a1008';c.stroke();c.globalAlpha=1;
  // queue
  const w=k*4;if(a.tail==='fox'||a.tail==='ring'){c.save();c.beginPath();c.moveTo(-5,-14);c.bezierCurveTo(-18+w,-30,-14+w,-52,w,-58);c.bezierCurveTo(16+w,-50,18+w,-28,5,-14);c.closePath();c.fillStyle=a.c;c.fill();c.lineWidth=2;c.strokeStyle='#00000025';c.stroke();c.clip();if(a.tail==='fox')E(w,-56,14,14,a.tip);else for(let i=0;i<4;i++)curve(c,[-18+w,-20-i*10,w,-16-i*10,18+w,-20-i*10],a.tip,4.500);c.restore()}
  else if(a.tail==='beaver')E(w*.5,-9,9,17,a.tip);else if(a.tail){curve(c,[0,-14,16+w,-12,10+w,-32],a.d===a.stripes?a.c:a.d,6);E(10+w,-34,a.tail==='tuft'?7:4.500,a.tail==='tuft'?8:6,a.tip)}
  else if(BIRD.includes(sp)&&!a.roue)poly(c,[[-8,-16],[8,-16],[12,-3],[-12,-3]],a.d,a.d,3);else if(a.hair)for(let i=0;i<4;i++)curve(c,[0,-26,(i-1.500)*9+w,-18,(i-1.500)*5+w,-3],a.hair[i],6);
  else if(['side','flop','fan'].includes(a.ear)){curve(c,[0,-24,w,-16,w,-8],a.d,4);E(w,-7,3.500,5,a.d)}else if(!a.shell&&!a.quill&&!a.flip&&!a.fin)E(0,-13,7,7,a.ear==='long'?a.b:a.ear==='round'?a.earc||a.c:a.c);
  c.restore();if(cos&&!['badge','noeud','lunettes'].includes(cos))paintCos(c,cos);
}
/* Vue à afficher selon la direction de marche */
const walkView=p=>{if(!p.mv)return 0;const x=(p.dx-p.dy)*TW,y=(p.dx+p.dy)*TH;if(Math.abs(x)<Math.abs(y)*1.100)return y<0?5+(Math.floor(T*5+p.ph)%2):0;return 1+Math.floor(T*7+p.ph)%4};
