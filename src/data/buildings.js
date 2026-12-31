/* =====================================================================
   DONNÉES : bâtiments, décors, atelier, équipe
   s = côté en cases, z = hauteur cliquable, max = nombre autorisé par niveau du Pavillon
   ===================================================================== */
const B={
  hq:{n:'Pavillon du Sanctuaire',s:3,z:120,d:"Le cœur du sanctuaire. L'améliorer débloque biomes, animaux et places dans l'équipe."},
  foret:{n:'Enclos Forêt',s:3,z:12,cat:'enc',cost:100,ub:200,max:[1,1,1,2,2],h:0,t:6,d:'Sapins, mousse et souches creuses.'},
  savane:{n:'Enclos Savane',s:3,z:12,cat:'enc',cost:350,ub:300,max:[0,1,1,1,2],h:20,t:8,d:'Herbes dorées et acacias.'},
  marais:{n:'Enclos Marais',s:3,z:12,cat:'enc',cost:400,ub:320,max:[0,1,1,1,1],h:25,t:8,d:'Roseaux, nénuphars et boue douce.'},
  lagon:{n:'Enclos Lagon',s:3,z:12,cat:'enc',cost:450,ub:350,max:[0,1,1,1,1],h:40,t:8,d:'Une eau claire bordée de sable.'},
  banquise:{n:'Enclos Banquise',s:3,z:12,cat:'enc',cost:900,ub:450,max:[0,0,1,1,1],h:90,t:10,d:'Glace, neige et bains frais.'},
  jungle:{n:'Enclos Jungle',s:3,z:12,cat:'enc',cost:1200,ub:550,max:[0,0,1,1,1],h:110,t:10,d:'Palmiers et bambous géants.'},
  ferme:{n:'Enclos Ferme',s:3,z:12,cat:'enc',cost:300,ub:280,max:[0,1,1,1,1],h:15,t:8,d:'Bottes de foin, grange rouge et bain de boue.'},
  ocean:{n:'Enclos Océan',s:3,z:12,cat:'enc',cost:2600,ub:750,max:[0,0,0,1,1],h:200,t:12,d:'Un grand bassin bleu et ses coraux.'},
  volcan:{n:'Enclos Volcan',s:3,z:12,cat:'enc',cost:4500,ub:950,max:[0,0,0,0,1],h:350,t:14,d:'Roche noire, vapeur et source chaude.'},
  montagne:{n:'Enclos Montagne',s:3,z:12,cat:'enc',cost:7000,ub:1200,max:[0,0,0,0,0,1],h:0,t:14,d:'Rochers, neige et air pur.'},
  voliere:{n:'Grande volière',s:3,z:12,cat:'enc',cost:9000,ub:1400,max:[0,0,0,0,0,0,1],h:0,t:16,d:'Un grand dôme et des branches fleuries.'},
  nocturne:{n:'Enclos Nocturne',s:3,z:12,cat:'enc',cost:12000,ub:1700,max:[0,0,0,0,0,0,0,1],h:0,t:16,d:'Champignons lumineux et lanternes douces.'},
  legende:{n:'Jardin des légendes',s:3,z:12,cat:'enc',cost:1500,ub:700,max:[0,0,1],h:0,t:12,d:'Arc-en-ciel et cristaux. Seules les légendes y viennent.'},
  glacier:{n:'Glacier',s:2,z:56,cat:'bat',cost:180,up:[300,900,2400,5000],max:[0,1],h:0,t:6,d:'Une glace pour chaque visiteur qui a chaud.'},
  souvenirs:{n:'Boutique de souvenirs',s:2,z:56,cat:'bat',cost:350,up:[400,1100,2800,5600],max:[0,1],h:0,t:7,d:'Ballons et peluches à rapporter.'},
  resto:{n:'Restaurant',s:2,z:60,cat:'bat',cost:800,up:[600,1500,3500,7000],max:[0,0,1],h:0,t:8,d:'De bons petits plats, tous végétariens.'},
  jardin:{n:'Ferme à baies et cuisine',s:2,z:14,cat:'bat',cost:80,up:[120,350,900,2200],max:[1,2,3,3,3],h:0,t:5,d:'Produit de la nourriture et prépare des friandises.'},
  clinique:{n:'Clinique vétérinaire',s:2,z:60,cat:'bat',cost:80,up:[300,900,2500,5000],max:[1,1,1,1,1],h:0,t:6,d:'On y soigne les animaux secourus.'},
  garage:{n:"Garage d'expédition",s:2,z:56,cat:'bat',cost:100,up:[250,800,2200,4800],max:[1,1,1,1,1],h:0,t:6,d:"Compose ton équipe et choisis l'équipement."},
  accueil:{n:'Accueil et boutique VIP',s:2,z:60,cat:'bat',cost:150,up:[300,900,2400,5000],max:[1,1,1,1,1],h:0,t:6,d:'Attire des visiteurs et reçoit les demandes VIP.'},
  atelier:{n:'Atelier de skins et décors',s:2,z:60,cat:'bat',cost:200,up:[300,900,2400,5000],max:[1,1,1,1,1],h:0,t:6,d:'Fabrique décors, thèmes, skins et accessoires.'},
  silo:{n:'Entrepôt',s:2,z:70,cat:'bat',cost:200,up:[300,900,2400,5000],max:[1,2,2,3,3],h:0,t:6,d:"Augmente le stockage d'or et de nourriture."},
  chemin:{n:'Chemin',s:1,z:0,cat:'dec',cost:5,joy:0,d:'Les visiteurs adorent le suivre.'},
  fleurs:{n:'Massif de fleurs',s:1,z:8,cat:'dec',cost:30,joy:1},
  arbre:{n:'Grand arbre',s:1,z:50,cat:'dec',cost:50,joy:1},
  banc:{n:'Banc',s:1,z:14,cat:'dec',cost:80,joy:2},
  /* craft : fabriqué à l'Atelier (niveau l), puis posé depuis la réserve */
  lampe:{n:'Lanterne',s:1,z:40,cat:'dec',cost:100,joy:2,craft:1},
  cerisier:{n:'Cerisier',s:1,z:50,cat:'dec',cost:160,joy:3,craft:1},
  tulipes:{n:'Tulipes de printemps',s:1,z:10,cat:'dec',cost:200,joy:4,craft:2},
  parasol:{n:"Parasol d'été",s:1,z:40,cat:'dec',cost:220,joy:4,craft:2},
  citrouille:{n:"Citrouilles d'automne",s:1,z:20,cat:'dec',cost:240,joy:4,craft:2},
  bonhomme:{n:'Bonhomme de neige',s:1,z:44,cat:'dec',cost:260,joy:4,craft:2},
  fontaine:{n:'Fontaine',s:1,z:34,cat:'dec',cost:450,joy:6,craft:3},
  statue:{n:'Statue dorée',s:1,z:50,cat:'dec',cost:1500,joy:10,craft:4},
  /* sea : décor de saison, gagné pendant l'événement ; craft 9 = jamais proposé à l'Atelier */
  champis:{n:'Champignons rigolos',s:1,z:26,cat:'dec',cost:60,joy:1},
  mare:{n:'Petite mare',s:1,z:6,cat:'dec',cost:110,joy:2},
  haie:{n:'Buisson lapin',s:1,z:44,cat:'dec',cost:180,joy:2},
  ballons:{n:'Bouquet de ballons',s:1,z:60,cat:'dec',cost:240,joy:3},
  balance:{n:'Balançoire',s:1,z:44,cat:'dec',cost:350,joy:4},
  trampo:{n:'Trampoline',s:1,z:16,cat:'dec',cost:480,joy:4},
  arche:{n:'Arche fleurie',s:1,z:54,cat:'dec',cost:700,joy:5},
  moulin:{n:'Petit moulin',s:1,z:64,cat:'dec',cost:1200,joy:7},
  sapinoel:{n:'Sapin de Noël',s:1,z:60,cat:'dec',cost:0,joy:5,craft:9,sea:'noel'},
  cadeaux:{n:'Montagne de cadeaux',s:1,z:24,cat:'dec',cost:0,joy:6,craft:9,sea:'noel'},
  nid:{n:"Nid d'œufs",s:1,z:16,cat:'dec',cost:0,joy:5,craft:9,sea:'paques'},
  choco:{n:'Lapin en chocolat',s:1,z:40,cat:'dec',cost:0,joy:6,craft:9,sea:'paques'},
  sable:{n:'Château de sable',s:1,z:34,cat:'dec',cost:0,joy:5,craft:9,sea:'plage'},
  glaces:{n:'Stand de glaces',s:1,z:44,cat:'dec',cost:0,joy:6,craft:9,sea:'plage'},
  lanterne:{n:'Citrouille magique',s:1,z:30,cat:'dec',cost:0,joy:5,craft:9,sea:'halloween'},
  manoir:{n:'Petit manoir',s:1,z:60,cat:'dec',cost:0,joy:6,craft:9,sea:'halloween'},
  trophee:{n:'Trophée du biome',s:1,z:44,cat:'dec',cost:0,joy:7,craft:9,sea:'album'}
};
const TYPES=Object.keys(B);
const ENC=['foret','ferme','savane','marais','lagon','banquise','jungle','ocean','volcan','montagne','voliere','nocturne','legende'];
/* Skins d'enclos : j = points de bonheur */
const SKINS=[{n:'Bois',j:0},{n:'Cascade',j:8,g:500,l:2},{n:'Sanctuaire doré',j:15,g:3000,l:4}];
/* Thèmes saisonniers de toute l'île */
const THEMES={
  ete:{n:'Été',c:['#86c94d','#95d558','#8bcd50','#4f8f35','#6fb23a'],t:['#3f8f34','#5bb544','#8bd362'],f:['#fff','#ffd24a','#ff6f91']},
  printemps:{n:'Printemps',g:300,l:1,c:['#9bd96a','#aae37a','#9edb6e','#5e9f45','#7fc353'],t:['#e87fa5','#ffa9c6','#ffd3e1'],f:['#ff8fb5','#fff','#c58bf0']},
  automne:{n:'Automne',g:600,l:2,c:['#c3b350','#d0c05c','#c6b553','#8a7a30','#a8943a'],t:['#b8501f','#e27a2c','#f5a944'],f:['#e2592c','#ffc23d','#a8431f']},
  hiver:{n:'Hiver',g:900,l:3,c:['#e8f3f8','#f6fbfd','#ebf5fa','#a9c6d4','#c5dde8'],t:['#9cc4d4','#d9edf5','#ffffff'],f:['#8fd0f0','#fff','#c9b6f2']}
};
/* Équipe d'expédition */
const HERO={
  vet:{n:'Vétérinaire',d:l=>`+${10*l} % de cœurs au soin`,coat:'#ffffff',hair:'#5a3322',skin:'#f2c094',hat:''},
  ranger:{n:'Ranger',d:l=>`Missions ${8*l} % plus rapides, races rares +${3*l} %`,coat:'#6f8a3c',hair:'#2c211d',skin:'#c98d5e',hat:'#a9793f'},
  bota:{n:'Botaniste',d:l=>`Missions ${7*l} % moins chères en nourriture`,coat:'#e58f3a',hair:'#d99a3c',skin:'#ffdcb8',hat:'#f0d68a'}
};
const HERO_UP=[150,500,1500,4000];
const MASC_UP=[150,400,1000,2500,5000], MASC_T=[45,35,25,18,12];
const GEAR={
  kit:{n:'Kit médical',d:'+25 % de cœurs au soin',ic:'heart',l:1},
  panier:{n:'Grand panier',d:"L'équipe rapporte de la nourriture",ic:'food',l:1},
  jumelles:{n:'Jumelles',d:'+20 % de chances de race rare',ic:'star',l:2}
};
