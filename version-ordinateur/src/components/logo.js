/* =====================================================================
   INTERFACE : logo « Zooland » dessiné en vectoriel (aucune police requise)
   Chaque lettre est un tracé épais, empilé en couches : ombre, relief, contour, couleur, reflets
   ===================================================================== */
function logoSVG(){
  const L=[ // tracé, x, y, rotation, couleurs haut / bas / relief
    ['M14 14H86L14 116H88',44,66,-7,'#ffe25a','#ff9d1c','#b85a08'],
    ['O',166,60,3,'#8fe05c','#35a336','#1f6b28'],
    ['O',310,66,-3,'#ffc14d','#ff7a2a','#ad3f10'],
    ['M16 10V116H78',462,60,4,'#6fdcf5','#1f93d8','#125a94'],
    ['M4 118L54 10L104 118M32 90H76',560,66,-4,'#ff9ac0','#f0407c','#98204f'],
    ['M14 118V12L88 118V12',700,58,3,'#c4a2ff','#7d4fe0','#472a94'],
    ['M16 14V116H40C106 116 106 14 40 14Z',828,66,6,'#ffe25a','#ff9d1c','#b85a08']];
  const O='M66 8A57 57 0 1 1 65.900 8Z', S=(d,w,c,x='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
  const C=(x,y,r,f,e='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${e}/>`;
  // oreilles et crinière, derrière les deux « o »
  const back=[null,
    [2,130].map(x=>C(x,-10,33,'#4a2412')+C(x,-10,25,'#34343d')+C(x,-8,12,'#6a6a78')).join(''),
    Array.from({length:14},(_,i)=>{const a=i/14*6.283;return C((66+Math.cos(a)*93).toFixed(1),(65+Math.sin(a)*92).toFixed(1),25,'#4a2412')}).join('')+Array.from({length:14},(_,i)=>{const a=i/14*6.283;return C((66+Math.cos(a)*93).toFixed(1),(65+Math.sin(a)*92).toFixed(1),17,i%2?'#c4601c':'#dd7a24')}).join('')];
  const eye=x=>C(x,62,7.500,'#2a1c18')+C(x-2.300,59,2.700,'#fff')+C(x+2,65,1.300,'#fff');
  const face=[null,
    C(66,65,42,'#fffdf7')+`<ellipse cx="48" cy="63" rx="12" ry="14" fill="#34343d" transform="rotate(20 48 63)"/><ellipse cx="84" cy="63" rx="12" ry="14" fill="#34343d" transform="rotate(-20 84 63)"/>`+C(49,62,7,'#fff')+C(83,62,7,'#fff')+eye(50).replace('r="7.5"','r="5.5"')+eye(82).replace('r="7.5"','r="5.5"')+'<ellipse cx="66" cy="76" rx="6" ry="4.500" fill="#34343d"/>'+S('M57 84Q62 90 66 83Q70 90 75 84',3,'#34343d')+C(38,80,6,'#ff9fb0','opacity=".7"')+C(94,80,6,'#ff9fb0','opacity=".7"'),
    C(66,65,42,'#ffd884')+'<ellipse cx="66" cy="82" rx="19" ry="14" fill="#fff4d8"/>'+eye(48)+eye(84)+'<path d="M58 72h16l-8 9z" fill="#7a3a20" stroke="#7a3a20" stroke-width="3" stroke-linejoin="round"/>'+S('M56 87Q62 93 66 85Q70 93 76 87',3,'#7a3a20')+C(35,79,6,'#ff8f7a','opacity=".7"')+C(97,79,6,'#ff8f7a','opacity=".7"')];
  const defs=L.map((l,i)=>`<linearGradient id="lg${i}" gradientUnits="userSpaceOnUse" x1="0" y1="-6" x2="0" y2="132"><stop offset="0" stop-color="${l[4]}"/><stop offset="1" stop-color="${l[5]}"/></linearGradient>`).join('');
  const G=(fn)=>L.map((l,i)=>`<g transform="translate(${l[1]} ${l[2]}) rotate(${l[3]} 50 65)">${fn(l[0]==='O'?O:l[0],i,l)}</g>`).join('');
  const leaf=(x,y,r,s=1)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M0 0C8-26 36-30 52-20C46 2 22 14 0 0Z" fill="#4fae3a" stroke="#4a2412" stroke-width="6" stroke-linejoin="round"/><path d="M2-1C16-6 28-12 44-17" stroke="#b7ec8a" stroke-width="3.500" fill="none" stroke-linecap="round"/></g>`;
  return`<svg viewBox="0 -34 976 306" role="img" aria-label="Zooland"><defs>${defs}</defs>
  <g opacity=".28" transform="translate(0 26)">${G(d=>S(d,72,'#0d3340'))}</g>
  ${leaf(36,86,-150)}${leaf(924,92,-20)}${leaf(918,104,35,.8)}
  ${G((d,i)=>back[i]||'')}
  <g transform="translate(0 15)">${G(d=>S(d,68,'#4a2412'))}</g>${G(d=>S(d,68,'#4a2412'))}
  ${G(d=>S(d,54,'#fffaf0'))}
  <g transform="translate(0 6)">${G((d,i,l)=>S(d,38,l[6]))}</g>
  ${G((d,i)=>S(d,38,`url(#lg${i})`)+(face[i]||'')+S(d,6,'#fff',`opacity=".62" transform="translate(-6 -9)" stroke-dasharray="${i===1||i===2?'74 400':'44 15 9 500'}" ${i===1||i===2?'stroke-dashoffset="-268"':''}`))}
  </svg>`;
}
