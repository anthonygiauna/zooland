/* =====================================================================
   DONNÉES : quêtes guidées et objectifs de famille
   v(S) = [progression, but], go = raccourci proposé, g/f/h = récompense
   ===================================================================== */
const cnt=(S,t)=>S.b.filter(b=>b.t===t&&b.l>0).length;
const isDec=t=>B[t].cat==='dec', isEnc=t=>B[t].cat==='enc';
const hqL=S=>S.b.find(b=>b.t==='hq').l;
const racesOf=S=>SPS.reduce((n,k)=>n+(S.al[k]||[]).filter(Boolean).length,0);
const foundR=(S,r)=>SPS.filter(k=>S.al[k]&&AN[k].r===r).length;
const QUESTS=[
  {id:'jardin',n:'Construis la Ferme à baies',go:'build:bat',g:60,v:S=>[cnt(S,'jardin'),1]},
  {id:'foret',n:'Construis un Enclos Forêt',go:'build:enc',g:60,v:S=>[cnt(S,'foret'),1]},
  {id:'clin',n:'Construis la Clinique',go:'build:bat',g:80,f:30,v:S=>[cnt(S,'clinique'),1]},
  {id:'r1',n:'Sauve et soigne ton 1er animal',go:'missions',g:120,h:3,v:S=>[S.st.rescued,1]},
  {id:'garage',n:"Construis le Garage d'expédition",go:'build:bat',g:120,v:S=>[cnt(S,'garage'),1]},
  {id:'gold',n:"Ramasse l'or d'un enclos",go:'sel:foret',h:3,f:20,v:S=>[S.st.collect,1]},
  {id:'acc',n:"Construis l'Accueil VIP",go:'build:bat',g:150,v:S=>[cnt(S,'accueil'),1]},
  {id:'calin',n:'Caresse un animal',go:'album',g:80,h:2,v:S=>[S.st.hugs,1]},
  {id:'r2',n:'Sauve 2 animaux',go:'missions',g:150,h:5,v:S=>[S.st.rescued,2]},
  {id:'dec',n:'Pose 3 décorations',go:'build:dec',g:120,h:2,v:S=>[S.b.filter(b=>B[b.t].joy).length,3]},
  {id:'treat',n:'Donne une friandise à un animal',go:'kitchen',g:120,h:3,v:S=>[S.st.treats,1]},
  {id:'hq2',n:'Améliore le Pavillon niv. 2',go:'sel:hq',g:250,f:50,v:S=>[hqL(S),2]},
  {id:'enc2',n:"Ouvre un 2e biome",go:'build:enc',g:150,h:5,v:S=>[ENC.filter(t=>cnt(S,t)).length,2]},
  {id:'silo',n:'Construis un Entrepôt',go:'build:bat',g:150,v:S=>[cnt(S,'silo'),1]},
  {id:'atel',n:"Construis l'Atelier",go:'build:bat',g:200,v:S=>[cnt(S,'atelier'),1]},
  {id:'cos',n:'Habille un animal',go:'workshop',g:200,h:4,v:S=>[S.a.filter(a=>a.cos).length,1]},
  {id:'up2',n:'Améliore un enclos niv. 2',go:'sel:foret',g:200,h:5,v:S=>[Math.max(0,...S.b.filter(b=>isEnc(b.t)).map(b=>b.l)),2]},
  {id:'team',n:'Fais progresser un spécialiste',go:'garage',g:200,h:4,v:S=>[Math.max(S.hero.vet,S.hero.ranger,S.hero.bota),2]},
  {id:'photo',n:'Prends une photo du parc',go:'photo',g:200,h:3,v:S=>[S.st.photos,1]},
  {id:'r5',n:'Sauve 5 animaux',go:'missions',g:300,f:100,h:8,v:S=>[S.st.rescued,5]},
  {id:'vip',n:'Réponds à une demande VIP',go:'vip',g:250,h:5,v:S=>[S.st.vip,1]},
  {id:'feed',n:'Donne 5 repas aux animaux',go:'sel:foret',g:200,h:5,v:S=>[S.st.fed,5]},
  {id:'hq3',n:'Améliore le Pavillon niv. 3',go:'sel:hq',g:500,f:100,v:S=>[hqL(S),3]},
  {id:'bebe',n:'Accueille un premier bébé',go:'nest',g:500,h:12,v:S=>[S.st.births,1]},
  {id:'race',n:'Découvre 5 races',go:'album',g:400,h:8,v:S=>[racesOf(S),5]},
  {id:'epic',n:'Sauve un animal Épique',go:'missions',g:600,h:15,v:S=>[foundR(S,2),1]},
  {id:'skin',n:"Change le skin d'un enclos",go:'workshop',g:600,h:10,v:S=>[S.b.filter(b=>b.sk).length,1]},
  {id:'enc4',n:'Ouvre 4 biomes',go:'build:enc',g:700,h:15,v:S=>[ENC.filter(t=>cnt(S,t)).length,4]},
  {id:'r12',n:'Sauve 12 animaux',go:'missions',g:900,f:200,h:20,v:S=>[S.st.rescued,12]},
  {id:'joy',n:"Atteins 25 % d'attractivité",go:'build:dec',g:800,h:10,v:S=>[S.b.reduce((n,b)=>n+(B[b.t].joy||0),0),25]},
  {id:'hq4',n:'Améliore le Pavillon niv. 4',go:'sel:hq',g:1500,f:300,v:S=>[hqL(S),4]},
  {id:'enc7',n:'Ouvre 7 biomes',go:'build:enc',g:1800,h:25,v:S=>[ENC.filter(t=>cnt(S,t)).length,7]},
  {id:'leg',n:'Sauve un animal Légendaire',go:'missions',g:2000,h:30,v:S=>[foundR(S,3),1]},
  {id:'hq5',n:'Améliore le Pavillon niv. 5',go:'sel:hq',g:4000,f:600,v:S=>[hqL(S),5]},
  {id:'shop',n:'Construis un Glacier',go:'build:bat',g:300,h:5,v:S=>[cnt(S,'glacier'),1]},
  {id:'toy',n:'Offre un jouet à un enclos',go:'sel:foret',g:250,h:5,v:S=>[S.b.filter(b=>b.j).length,1]},
  {id:'star3',n:'Obtiens 3 étoiles de parc',go:'etoiles',g:1200,h:15,v:S=>[S.et,3]},
  {id:'leg1',n:'Accueille un animal de légende',go:'legendes',g:3000,h:40,v:S=>[S.a.filter(a=>AN[a.sp].b==='legende').length,1]},
  {id:'hq6',n:"Agrandis l'île : Pavillon niv. 6",go:'sel:hq',g:6000,f:800,v:S=>[hqL(S),6]},
  {id:'hq8',n:'Améliore le Pavillon niv. 8',go:'sel:hq',g:12000,f:1200,v:S=>[hqL(S),8]},
  {id:'hq10',n:'Améliore le Pavillon niv. 10',go:'sel:hq',g:30000,f:3000,h:200,v:S=>[hqL(S),10]},
  {id:'all',n:'Rencontre toutes les espèces',go:'album',g:9000,f:900,h:100,v:S=>[SPS.filter(k=>S.al[k]).length,SPS.length]}
];
/* Objectifs partagés : t = total de tous les profils de la famille */
const FAMILY=[
  {id:'f5',n:'Sauver 5 animaux en famille',k:'rescued',m:5,g:250,h:5},
  {id:'f3r',n:'Rencontrer 3 races différentes',k:'races',m:3,g:250,h:5},
  {id:'f20',n:'Sauver 20 animaux en famille',k:'rescued',m:20,g:900,h:15},
  {id:'f12r',n:'Rencontrer 12 races différentes',k:'races',m:12,g:1000,h:15},
  {id:'fv',n:'Satisfaire 10 demandes VIP',k:'vip',m:10,g:1500,h:20},
  {id:'f60',n:'Sauver 60 animaux en famille',k:'rescued',m:60,g:3000,h:40},
  {id:'f35r',n:'Rencontrer 35 races différentes',k:'races',m:35,g:5000,h:60},
  {id:'fb',n:'Voir naître 10 bébés en famille',k:'births',m:10,g:2500,h:30}
];
/* Une phrase simple pour réussir chaque objectif */
const HOWTO={jardin:'Construire, onglet Bâtiments',foret:'Construire, onglet Enclos',clin:'Construire, onglet Bâtiments',r1:'Missions, puis soigne-le à la Clinique',garage:'Construire, onglet Bâtiments',gold:"Touche la pièce au-dessus d'un enclos",acc:'Construire, onglet Bâtiments',calin:'Touche un animal, puis Caresser',r2:'Missions, puis la Clinique',dec:'Construire, onglet Décorations',treat:'Cuisine à la Ferme, puis touche un animal',hq2:"Gagne de l'or et des cœurs, puis touche le Pavillon",enc2:"Construire, un autre type d'enclos",silo:'Construire, onglet Bâtiments',atel:'Construire, onglet Bâtiments',cos:"Fabrique un accessoire à l'Atelier, puis touche un animal",up2:'Touche un enclos, puis Niveau 2',team:'Garage, Mon équipe, puis Niv. 2',photo:'Menu, Photo',r5:'Missions, puis la Clinique',vip:"Touche l'Accueil, puis Demande VIP",feed:"Touche la gamelle au-dessus d'un enclos",hq3:'Soigne des animaux pour gagner des cœurs',bebe:'Deux animaux de la même espèce, heureux, et une place libre',race:'Sauve des animaux : certains ont une race rare',epic:'Missions dans les zones délicates',skin:"Fabrique un skin à l'Atelier, puis touche un enclos",enc4:"Construire, d'autres types d'enclos",r12:'Missions, puis la Clinique',joy:'Pose des décorations',hq4:'Des cœurs et beaucoup d’or, puis le Pavillon',enc7:"Construire, d'autres types d'enclos",leg:'Missions, animaux légendaires',hq5:'Des cœurs et beaucoup d’or, puis le Pavillon',shop:'Construire, onglet Bâtiments',toy:'Touche un enclos, puis Jouets',star3:'Menu, Mes étoiles : regarde ce qui manque',leg1:'Menu, Légendes : suis une histoire',hq6:'Améliore le Pavillon',hq8:'Améliore le Pavillon',hq10:'Améliore le Pavillon',all:'Regarde ton Carnet : il manque qui ?'};
QUESTS.splice(12,0,QUESTS.splice(QUESTS.findIndex(q=>q.id==='toy'),1)[0]);QUESTS.splice(15,0,QUESTS.splice(QUESTS.findIndex(q=>q.id==='shop'),1)[0]);QUESTS.splice(29,0,QUESTS.splice(QUESTS.findIndex(q=>q.id==='star3'),1)[0]);
