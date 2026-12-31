/* =====================================================================
   DONNÉES : besoins, jouets, boutiques, étoiles, défis, légendes, personnages
   ===================================================================== */
/* Difficulté des mini-jeux. v vitesse, g écart entre obstacles, z largeur du vert, q vitesse du repère, r secondes du rêve */
const AGES=[{n:'3 à 5 ans',v:.72,g:1.5,z:46,q:1000,r:3200,tol:2},{n:'6 à 8 ans',v:1,g:1,z:30,q:650,r:1700,tol:1},{n:'9 ans et plus',v:1.2,g:.86,z:20,q:480,r:1100,tol:1}];
const age=()=>AGES[S?.age??2];
/* Compagnie : g = aime vivre en groupe, s = aime être la vedette. Jouet : b ballon, p bassin, a arbre, t tunnel */
const TOYS={b:{n:'Gros ballon',g:150},p:{n:'Petit bassin',g:300},a:{n:'Arbre à grimper',g:450},t:{n:'Tunnel',g:600}};
const WISH=Object.fromEntries(('lapin gt renard gt ours sa cerf gp suricate gt zebre gb elephant gp lion gb capybara gp flamant gp hippo sp ornitho st tortue sp loutre gb dauphin gb axolotl st pingouin gp phoque gb polaire sp panthere sa singe ga roux sa panda sa tigre sp poule gt cochon gp mouton gb vache gb '+
  'crabe gt globe sb pieuvre st baleine sb fou gb iguane sa salamandre st komodo sb bouquetin ga marmotte gt lynx sa aigle sa perroquet ga toucan ga colibri gp paon sb chauve ga herisson st hibou sa fennec gt licorne sb phenix sa dragon sb').split(' ').reduce((l,x,i,t)=>i%2?l:[...l,[x,t[i+1]]],[]));
/* Boutiques : ce que les visiteurs y cherchent */
const SHOPS={glacier:{w:'une glace',acc:'glace',ic:'glace'},souvenirs:{w:'un souvenir',acc:'ballon',ic:'souvenir'},resto:{w:'un bon repas',acc:'sac',ic:'food'}};
const SHOP_RATE=[25,45,80,130,200], SHOP_CAP=[100,220,450,900,1600];
const isShop=t=>Object.hasOwn(SHOPS,t);
/* Soigneurs du parc : secondes entre deux gestes, par niveau */
const SOIN_UP=[300,800,2000,5000,10000], SOIN_T=[50,35,24,16,10];
const NAT_MAX=20;                   // bonus d'or maximal des retours à la nature (%)

/* Note du parc : une étoile par critère */
const STARS=[
  {n:'Animaux heureux',d:'70 de bonheur en moyenne, avec 3 animaux',v:S=>{const l=S.b.filter(b=>isEnc(b.t)&&inside(b).length);return[S.a.filter(a=>a.e).length<3?0:Math.round(l.reduce((n,b)=>n+mood(b),0)/l.length),70]}},
  {n:'Parc varié',d:'8 espèces différentes sur la carte',v:S=>[new Set(S.a.filter(a=>a.e).map(a=>a.sp)).size,8]},
  {n:'Parc soigné',d:'2 enclos habités, tous propres et nourris',v:S=>{const l=S.b.filter(b=>isEnc(b.t)&&inside(b).length);return[l.length<2?l.filter(b=>propre(b)>.4&&b.fed>Date.now()).length:l.filter(b=>propre(b)>.4&&b.fed>Date.now()).length,Math.max(2,l.length)]}},
  {n:'Joli décor',d:"25 % d'attrait",v:()=>[joy(),25]},
  {n:'Visiteurs choyés',d:'Le glacier, les souvenirs et le restaurant',v:S=>[Object.keys(SHOPS).filter(t=>cnt(S,t)).length,3]}
];
const STAR_G=[[200,5],[600,10],[1500,20],[4000,40],[9000,80]];

/* Défis de la semaine : trois tirés au sort, k = compteur de S.st */
const WEEK=[['missions','Pars 6 fois en mission',6],['births','Accueille 2 bébés',2],['hugs','Caresse 12 animaux',12],['fed','Donne 12 repas',12],['treats','Offre 5 friandises',5],['tips','Récolte 10 pourboires de visiteurs',10],['photos','Prends 2 photos',2],['vip','Contente 3 visiteurs VIP',3],['ventes','Fais 15 ventes en boutique',15],['harvest','Fais 15 récoltes de baies',15],['rescued','Soigne 6 animaux',6]];

/* Les personnages du parc */
const CAST={soin:{n:'Sam, le soigneur',coat:'#ffd65a',hair:'#2c211d',skin:'#8d5a3a',hat:'#5fb536'},vet:{n:'Docteure Lila'},ranger:{n:'Tom, le ranger'},bota:{n:'Flora'},zoe:{n:'Zoé',coat:'#ffc93c',hair:'#a33d1f',skin:'#ffdcb8',hat:''}};
/* Dits une seule fois, dès que la condition est vraie */
const TALK=[
  ['nuit','zoe',()=>night()>.8,'Oh, il fait nuit ! Regarde, le renard et le hibou se réveillent.'],
  ['faim','vet',S=>S.b.some(b=>isEnc(b.t)&&inside(b).length&&b.fed<Date.now()),"Une gamelle au-dessus d'un enclos ? Ses habitants ont un petit creux."],
  ['jouet','bota',S=>S.a.filter(a=>a.e).length>=2,"Chaque animal a son jouet préféré. Touche un animal pour le découvrir !"],
  ['bebe','vet',S=>S.b.some(b=>isEnc(b.t)&&nestWhy(b)==='ok'),'Ces deux-là sont très heureux ensemble. Un bébé se prépare !'],
  ['boutique','zoe',S=>hqL(S)>=2&&!Object.keys(SHOPS).some(t=>cnt(S,t)),"J'ai envie d'une glace ! Tu pourrais construire un Glacier ?"],
  ['soin','ranger',S=>hqL(S)>=2&&cnt(S,'garage')&&!S.hero.soin,'Trop de travail ? Au Garage, tu peux engager un soigneur.'],
  ['legende','zoe',S=>hqL(S)>=3&&!Object.keys(S.leg).length,"Mamie dit qu'une licorne vit près d'ici... Regarde dans Menu, Légendes !"],
  ['etoile','ranger',S=>S.a.filter(a=>a.e).length>=4,'Ton parc gagne des étoiles. Regarde ce qui lui manque dans Menu, Mes étoiles.'],
  ['ile','ranger',S=>hqL(S)>=6,"L'île s'est agrandie ! De la place pour la montagne et ses habitants."],
  ['nature','vet',S=>S.a.length>=14,"Un animal guéri peut retrouver la nature. Le parc en garde un bonus pour toujours."]
];
const TIPS=[['bota','Réunis deux meilleurs amis dans le même enclos : ils rayonnent !'],['ranger','La nuit, conduis toi-même : les races rares se montrent plus souvent.'],['vet','Une caresse toutes les deux minutes, et l’amitié grandit.'],['zoe','J’adore quand il y a des fleurs partout !'],['bota','La friandise préférée double les revenus pendant quelques minutes.'],['zoe','Tu me prends en photo avec les pandas ?'],['ranger','Touche les étoiles filantes, elles portent bonheur.']];

/* Légendes : une histoire en chapitres. v = [progression, but] */
const LEG={
  licorne:{hq:3,who:'zoe',fin:"Au lever du jour, une corne brille entre les arbres. La licorne a choisi ton parc !",ch:[
    ['Zoé a trouvé une mèche de crin arc-en-ciel sur un buisson. « Elle aime les gens qui sauvent les animaux ! »','Sauver 6 animaux',S=>[S.st.rescued,6]],
    ["Des empreintes dorées tournent autour des enclos. La licorne observe si l'on est doux.",'Atteindre 50 % d’amitié avec un animal',S=>[Math.max(0,...S.a.map(a=>a.am)),50]],
    ["Un rire dans les fleurs... Elle cherche un endroit fleuri pour se reposer.",'Poser 5 massifs de fleurs',S=>[S.b.filter(b=>b.t==='fleurs').length,5]]]},
  phenix:{hq:5,who:'ranger',fin:"Une plume de feu tourbillonne et se pose dans ta main. Le phénix est là !",ch:[
    ["Tom a vu une lueur au-dessus du volcan. « Il revient quand la vie renaît. »",'Voir naître 3 bébés',S=>[S.st.births,3]],
    ["Une plume tiède est tombée près de la Clinique. Il admire ceux qui soignent.",'Sauver 20 animaux',S=>[S.st.rescued,20]],
    ["Le ciel rougit. Il attend que la nature retrouve ses enfants.",'Rendre 2 animaux à la nature',S=>[S.nat,2]]]},
  dragon:{hq:8,who:'vet',fin:"Une ombre douce passe devant la lune. Le dragon des étoiles atterrit, tout timide !",ch:[
    ['La docteure Lila a trouvé une écaille qui scintille. « Il compte les étoiles... et celles du parc ! »','Obtenir 4 étoiles de parc',S=>[S.et,4]],
    ["Il est curieux de tout et voudrait rencontrer le monde entier.",'Rencontrer 30 espèces',S=>[SPS.filter(k=>S.al[k]).length,30]],
    ["Il a sommeil et cherche une île où l'on rit beaucoup.",'Faire 40 ventes en boutique',S=>[S.st.ventes,40]]]}
};
Object.assign(FACT2,{bouquetin:"Ses sabots souples collent à la roche comme des ventouses.",marmotte:"Elle siffle pour prévenir toute la famille d'un danger.",lynx:"Les pinceaux de ses oreilles l'aident à mieux entendre.",aigle:"Il garde souvent le même nid toute sa vie.",perroquet:"Il tient sa nourriture avec une patte, comme nous avec la main.",toucan:"Il replie son bec sur son dos pour dormir.",colibri:"Son cœur peut battre plus de mille fois par minute.",paon:"Ses plumes tombent et repoussent chaque année.",
  chauve:"C'est le seul mammifère qui vole vraiment.",herisson:"Il se roule en boule quand il a peur.",hibou:"Ses plumes douces rendent son vol silencieux.",fennec:"C'est le plus petit renard du monde.",licorne:"Elle adore qu'on lui raconte des histoires.",phenix:"Ses plumes éclairent sans jamais brûler.",dragon:"Il ronfle en faisant de petites étoiles."});
Object.assign(TUNES,{montagne:{s:[0,2,4,7,9,12,16,19],b:82,w:'triangle',r:294},voliere:{s:PENTA,b:122,w:'sine',r:392},nocturne:{s:MINOR,b:72,w:'sine',r:247},legende:{s:[0,2,4,6,7,11,12,14],b:86,w:'sine',r:349}});
/* Le Pavillon va jusqu'au niveau 10 : les limites de construction sont prolongées */
Object.assign(B.foret,{max:[1,1,1,2,2,3]});Object.assign(B.savane,{max:[0,1,1,1,2,2,3]});for(const t of['marais','lagon','ferme'])B[t].max=[0,1,1,1,1,2];for(const t of['banquise','jungle'])B[t].max=[0,0,1,1,1,1,2];B.ocean.max=[0,0,0,1,1,1,1,2];B.volcan.max=[0,0,0,0,1,1,1,1,2];
for(const t in B)if(B[t].max)while(B[t].max.length<10)B[t].max.push(B[t].max.at(-1));
