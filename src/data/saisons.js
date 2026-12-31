/* =====================================================================
   DONNÉES : fêtes de l'année, cadeaux du jour, secrets des espèces, musiques
   ===================================================================== */
/* Dimanche de Pâques (algorithme grégorien) */
function easter(y){const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),n=h+l-7*m+114;return new Date(y,Math.floor(n/31)-1,n%31+1)}
/* it = objet à ramasser, shop = [récompense, prix en objets] */
const FETES={
  noel:{n:'Noël des animaux',it:'cadeau',its:'cadeaux',d:'Des cadeaux sont tombés du traîneau. Retrouve-les sur la carte !',shop:[['dec:sapinoel',8],['cos:bonnet',12],['dec:cadeaux',18]],when:y=>[[new Date(y,11,10),new Date(y+1,0,7)]]},
  paques:{n:'Chasse aux œufs',it:'oeuf',its:'œufs',d:'Des œufs décorés sont cachés sur toute l’île !',shop:[['dec:nid',8],['cos:oreilles',12],['dec:choco',18]],when:y=>{const e=easter(y),j=n=>new Date(y,e.getMonth(),e.getDate()+n);return[[j(-12),j(9)]]}},
  plage:{n:"Fête de l'été",it:'coquillage',its:'coquillages',d:'La marée a déposé de jolis coquillages. Ramasse-les !',shop:[['dec:sable',8],['cos:lunettes',12],['dec:glaces',18]],when:y=>[[new Date(y,6,1),new Date(y,8,1)]]},
  halloween:{n:'Halloween tout doux',it:'bonbon',its:'bonbons',d:'Des bonbons brillent dans la nuit. Attrape-les !',shop:[['dec:lanterne',8],['cos:sorcier',12],['dec:manoir',18]],when:y=>[[new Date(y,9,15),new Date(y,10,4)]]}
};
function feteNow(t=Date.now()){const y=new Date(t).getFullYear();for(const k in FETES)for(const yy of[y-1,y])for(const[a,b]of FETES[k].when(yy))if(t>=a&&t<b)return{k,end:+b,...FETES[k]};return null}
function feteNext(t=Date.now()){const y=new Date(t).getFullYear(),l=[];for(const k in FETES)for(const yy of[y,y+1])for(const[a]of FETES[k].when(yy))if(a>t)l.push({k,at:+a,n:FETES[k].n});return l.sort((a,b)=>a.at-b.at)[0]}

/* Cadeau du jour : 7 cases, un jour manqué ne fait rien perdre. gold et food sont des fractions du stockage */
const GIFTS=[{gold:.1},{food:.35},{tr:1},{hearts:5},{gold:.2},{tr:2},{gold:.3,hearts:10}];

/* Deuxième anecdote, dévoilée quand on a sauvé l'espèce deux fois */
const FACT2={
  lapin:"Ses yeux sur les côtés lui permettent de voir presque tout autour de lui.",renard:"Il entend une souris bouger sous la neige.",ours:"Avant l'hiver, il mange énormément pour faire des réserves.",cerf:"Le petit du cerf s'appelle le faon et naît avec des taches.",
  suricate:"Les adultes apprennent aux petits à attraper leur nourriture.",zebre:"Ses rayures gênent les mouches qui veulent se poser.",elephant:"Il se rafraîchit en battant des oreilles.",lion:"Un lion peut dormir jusqu'à vingt heures par jour.",
  capybara:"Des oiseaux et des singes viennent souvent s'asseoir sur son dos.",flamant:"Il mange la tête à l'envers, le bec dans l'eau.",hippo:"Sa peau fabrique un liquide rosé qui la protège du soleil.",ornitho:"Son bec sent les petits courants électriques de ses proies.",
  tortue:"La chaleur du sable décide si le bébé sera un garçon ou une fille.",loutre:"Elle garde parfois son caillou préféré dans une poche de peau.",dauphin:"Chaque dauphin a un sifflement à lui, comme un prénom.",axolotl:"À l'état sauvage, il ne vit que près de Mexico.",
  pingouin:"Il ne vole pas, mais il « vole » sous l'eau avec ses ailerons.",phoque:"Il peut dormir sous l'eau et remonter respirer.",polaire:"Il peut nager pendant des heures dans l'eau glacée.",panthere:"Sa longue queue lui sert d'écharpe et de balancier.",
  singe:"Le capucin sait se servir de pierres pour casser des noix.",roux:"Il a été découvert avant le panda géant.",panda:"À la naissance, il ne pèse qu'une centaine de grammes.",tigre:"Ses rayures sont aussi dessinées sur sa peau.",
  poule:"Elle « parle » à ses poussins avant même leur éclosion.",cochon:"Il est très intelligent et peut apprendre son prénom.",mouton:"Sa laine pousse toute sa vie.",vache:"Elle passe environ huit heures par jour à ruminer.",
  crabe:"Il change de carapace quand il grandit.",globe:"Certains mâles dessinent de grands cercles dans le sable.",pieuvre:"Elle change de couleur en un clin d'œil.",baleine:"Son cœur pèse aussi lourd qu'un petit cheval.",
  fou:"Il plonge dans la mer comme une flèche.",iguane:"Il se fait bronzer pour se réchauffer.",salamandre:"Ses taches sont uniques, comme une empreinte.",komodo:"Il sent les odeurs avec sa langue fourchue."
};
/* Musiques : gamme en demi-tons, tempo, timbre, note de base */
const PENTA=[0,2,4,7,9,12,14,16], MINOR=[0,3,5,7,10,12,15,17];
const TUNES={
  foret:{s:PENTA,b:96,w:'triangle',r:262},ferme:{s:PENTA,b:116,w:'triangle',r:294},savane:{s:PENTA,b:108,w:'sine',r:220},marais:{s:MINOR,b:84,w:'triangle',r:196},lagon:{s:PENTA,b:88,w:'sine',r:330},
  banquise:{s:[0,2,4,7,11,12,14,19],b:76,w:'sine',r:392},jungle:{s:MINOR,b:120,w:'triangle',r:233},ocean:{s:[0,2,4,6,9,12,14,18],b:70,w:'sine',r:262},volcan:{s:MINOR,b:104,w:'triangle',r:175},accueil:{s:PENTA,b:100,w:'triangle',r:262}
};
