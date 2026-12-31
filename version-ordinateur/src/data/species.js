/* =====================================================================
   DONNÉES : 6 biomes, 24 espèces, 57 races
   ===================================================================== */
const ZONES={
  foret:{n:'Forêt brûlée',risk:1,sky:['#ffcf9a','#ffe9c4'],far:'#a88468',ground:'#8d7a4e',road:'#c9a878',tree:'sapin'},
  savane:{n:'Désert assoiffé',risk:2,sky:['#ffc06b','#ffe8ae'],far:'#dd9654',ground:'#e9bd6c',road:'#f6dca2',tree:'acacia'},
  marais:{n:'Marais asséché',risk:1,sky:['#b9e3c4','#eef7d8'],far:'#6f9c78',ground:'#8fa353',road:'#cdb787',tree:'rond'},
  lagon:{n:'Récif pollué',risk:2,sky:['#7fd8ea','#d2f5f2'],far:'#4d9fb5',ground:'#e7cf97',road:'#f7e8c0',tree:'palmier'},
  banquise:{n:'Glaciers fondants',risk:3,sky:['#a3cff2','#e6f5ff'],far:'#8ab4d8',ground:'#e3f2fa',road:'#b9dcee',tree:'sapin'},
  jungle:{n:'Jungle déboisée',risk:3,sky:['#9edc9c','#e4f7c4'],far:'#4d9150',ground:'#6fae48',road:'#c39a64',tree:'palmier'}
};
const RISK=['','Calme','Délicate','Périlleuse'];
const BIO={foret:'Forêt',savane:'Savane',marais:'Marais',lagon:'Lagon',banquise:'Banquise',jungle:'Jungle'};

/* Régimes : la friandise préférée découle du régime */
const DIET={herbi:{n:'Herbivore',t:'feuille'},carni:{n:'Carnivore',t:'poisson'},omni:{n:'Omnivore',t:'baies'}};
const TREATS={
  baies:{n:'Baies glacées',f:20,q:2,ic:'food'},
  poisson:{n:'Brochette de poissons',f:30,q:2,ic:'poisson'},
  feuille:{n:'Feuilles dorées',f:25,q:2,ic:'feuille'}
};

/* n nom, b biome, r rareté, hq niveau du Pavillon, diet régime, like repas préféré, amis = duos,
   cry = [onde, fréquence début, fin, durée, répétitions], why = détresse, fact = anecdote,
   races = variantes {n nom, g bonus d'or %, j bonus de bonheur, a retouches du dessin} ; la première est la plus courante */
const AN={
  lapin:{n:'Lapin',b:'foret',r:0,hq:1,diet:'herbi',like:'carotte',amis:['cerf'],cry:['sine',900,1300,.09,3],why:"Son terrier est couvert de cendres, il ne retrouve plus la sortie.",fact:"Un lapin heureux fait des bonds en l'air en se tortillant.",
    races:[{n:'Lapin de garenne'},{n:'Angora blanc',j:6,a:{c:'#fdfaf4',d:'#dcd3c8',b:'#ffffff'}},{n:'Lapin noisette',g:15,a:{c:'#a86d42',d:'#7e4d2b',b:'#f0d3b0'}}]},
  renard:{n:'Renard',b:'foret',r:1,hq:1,diet:'omni',like:'baies',amis:['ours'],cry:['triangle',700,420,.16,2],why:"Une branche tombée lui bloque la patte près du ruisseau.",fact:"Le renard se sert de sa queue comme d'une couverture pour dormir.",
    races:[{n:'Renard roux'},{n:'Renard polaire',j:6,a:{c:'#f7fafc',d:'#b9c6d0',in:'#b9c6d0',feet:'#d5dee5',tip:'#ffffff',b:'#ffffff',mz:'#ffffff',cheek:'#ffffff'}},{n:'Renard argenté',g:20,a:{c:'#59606e',d:'#2f3440',in:'#2f3440',feet:'#2f3440'}}]},
  ours:{n:'Ours brun',b:'foret',r:2,hq:3,diet:'omni',like:'baies',amis:['renard'],cry:['sawtooth',150,90,.5,1],why:"Il cherche des baies, mais la forêt n'en a plus une seule.",fact:"L'ours brun peut courir à environ 50 km/h sur une courte distance.",
    races:[{n:"Ours brun d'Europe"},{n:'Grizzly',g:15,a:{c:'#6f4a31',d:'#4d3120',b:'#b99572',in:'#b99572'}}]},
  cerf:{n:'Cerf',b:'foret',r:3,hq:4,diet:'herbi',like:'feuille',amis:['lapin'],cry:['sawtooth',210,320,.6,1],why:"Le gardien de la forêt s'est perdu dans la fumée.",fact:"Les bois du cerf tombent et repoussent chaque année.",
    races:[{n:'Cerf élaphe'},{n:'Cerf sika',j:8,a:{c:'#a5562c',d:'#7a3c1d',spots:'#ffffff'}},{n:'Cerf blanc',g:25,a:{c:'#faf5ea',d:'#d8cdb9',spots:'#ffffff',b:'#ffffff'}}]},
  suricate:{n:'Suricate',b:'savane',r:0,hq:2,diet:'omni',like:'gamelle',amis:['lion'],cry:['square',1100,900,.06,4],why:"Le vent de sable l'a séparé de sa famille.",fact:"Les suricates montent la garde à tour de rôle, debout.",
    races:[{n:'Suricate du Kalahari'},{n:'Suricate sable doré',g:15,a:{c:'#f3ce7c',d:'#a06a2c',mask:'#a06a2c',in:'#a06a2c'}}]},
  zebre:{n:'Zèbre',b:'savane',r:1,hq:2,diet:'herbi',like:'feuille',amis:['elephant'],cry:['triangle',620,900,.13,3],why:"Son point d'eau est à sec et il a très soif.",fact:"Chaque zèbre a des rayures uniques, comme nos empreintes.",
    races:[{n:'Zèbre des plaines'},{n:'Zèbre de Grévy',g:15,a:{stripes:'#17171c',few:0,mz:'#4c4a50',s:1.1}},{n:'Zèbre doré',j:8,a:{c:'#fff4d8',stripes:'#d1a052',d:'#c08c3c',crest:'#d1a052',feet:'#c08c3c',mz:'#d8b98c'}}]},
  elephant:{n:'Éléphant',b:'savane',r:2,hq:3,diet:'herbi',like:'banane',amis:['zebre'],cry:['sawtooth',320,620,.6,1],why:"Cet éléphanteau s'est embourbé dans une mare séchée.",fact:"La trompe d'un éléphant contient des dizaines de milliers de faisceaux musculaires.",
    races:[{n:"Éléphant d'Afrique"},{n:"Éléphant d'Asie",j:8,a:{c:'#b3a7a2',d:'#8c7f7a',b:'#d3c6bf',ear:'fanS',in:'#efc3b9',s:1.1}}]},
  lion:{n:'Lion',b:'savane',r:3,hq:4,diet:'carni',like:'gamelle',amis:['suricate'],cry:['sawtooth',170,75,.9,1],why:"Le roi de la savane a une épine dans la patte.",fact:"Le rugissement d'un lion s'entend jusqu'à 8 km.",
    races:[{n:"Lion d'Afrique"},{n:"Lion d'Asie",g:15,a:{c:'#dfa65a',mane:'#6d3f22',d:'#6d3f22',tip:'#6d3f22'}},{n:'Lion blanc',j:12,a:{c:'#fff8ea',d:'#d9c8a8',mane:'#ecdcbc',b:'#ffffff',in:'#f3d8c8',tip:'#d9c8a8'}}]},
  capybara:{n:'Capybara',b:'marais',r:0,hq:2,diet:'herbi',like:'feuille',amis:['flamant','hippo'],cry:['sine',520,760,.14,3],why:"Sa mare a disparu et il cherche ses amis.",fact:"Le capybara est le plus gros rongeur du monde, et il adore l'eau.",
    races:[{n:'Capybara classique'},{n:'Capybara cannelle',j:6,a:{c:'#c96f3b',d:'#9c4f24',b:'#eab186',mz:'#dd8d58',in:'#9c4f24'}},{n:'Capybara vanille',g:15,a:{c:'#ecd3a2',d:'#c4a26c',b:'#fff1d4',mz:'#f4e1ba',in:'#c4a26c'}}]},
  flamant:{n:'Flamant rose',b:'marais',r:1,hq:2,diet:'omni',like:'gamelle',amis:['capybara'],cry:['square',380,300,.13,3],why:"Il n'y a plus assez d'eau pour poser ses longues pattes.",fact:"Le flamant naît gris : il devient rose grâce à sa nourriture.",
    races:[{n:'Flamant rose'},{n:'Flamant des Caraïbes',g:15,a:{c:'#ff6a5c',d:'#dd4438',b:'#ff9c8e',feet:'#ff9c8e'}}]},
  hippo:{n:'Hippopotame',b:'marais',r:2,hq:3,diet:'herbi',like:'feuille',amis:['capybara','ornitho'],cry:['sawtooth',120,80,.3,3],why:"La boue a séché autour de ses pattes, il est coincé.",fact:"L'hippopotame dort dans l'eau et remonte respirer sans se réveiller.",
    races:[{n:'Hippopotame commun'},{n:'Hippopotame pygmée',j:10,a:{c:'#6e6472',d:'#51485a',b:'#a99aa4',mz:'#9c8c98',in:'#c79aa6',s:.88}}]},
  ornitho:{n:'Ornithorynque',b:'marais',r:3,hq:5,diet:'carni',like:'gamelle',amis:['hippo'],cry:['sine',340,520,.16,3],why:"Le ruisseau de son terrier a changé de chemin.",fact:"L'ornithorynque est un mammifère qui pond des œufs.",
    races:[{n:'Ornithorynque commun'},{n:'Ornithorynque de Tasmanie',g:20,a:{c:'#5d4032',d:'#412a20',b:'#b28f74',bill:'#6d747e'}}]},
  tortue:{n:'Tortue marine',b:'lagon',r:0,hq:2,diet:'herbi',like:'feuille',amis:['dauphin'],cry:['sine',300,240,.25,1],why:"Un vieux filet s'est enroulé autour de ses nageoires.",fact:"La tortue marine revient pondre près de la plage où elle est née.",
    races:[{n:'Tortue verte'},{n:'Tortue luth',g:15,a:{c:'#5b7286',d:'#3b4e60',b:'#d9dfe3',shell:'#34475a',plate:'#5e7488'}}]},
  loutre:{n:'Loutre',b:'lagon',r:1,hq:2,diet:'carni',like:'poisson',amis:['axolotl'],cry:['sine',1200,1500,.08,4],why:"Son pelage est tout collant, elle n'arrive plus à flotter.",fact:"Les loutres de mer se tiennent parfois la patte en dormant.",
    races:[{n:"Loutre d'Europe"},{n:'Loutre de mer',j:8,a:{c:'#5a4138',d:'#40302a',cheek:'#ead9c0',b:'#a88b74'}}]},
  dauphin:{n:'Dauphin',b:'lagon',r:2,hq:4,diet:'carni',like:'poisson',amis:['tortue'],cry:['sine',1500,2400,.12,4],why:"Il tourne en rond dans une crique trop peu profonde.",fact:"Le dauphin dort en ne reposant qu'une moitié de son cerveau à la fois.",
    races:[{n:'Grand dauphin'},{n:'Dauphin rose',g:20,a:{c:'#f7a9bd',d:'#dd7f98',b:'#ffe6ec'}}]},
  axolotl:{n:'Axolotl',b:'lagon',r:3,hq:5,diet:'carni',like:'gamelle',amis:['loutre'],cry:['sine',700,1000,.2,2],why:"Son canal est devenu trouble, il cherche une eau pure.",fact:"L'axolotl est capable de faire repousser une patte perdue.",
    races:[{n:'Axolotl rose'},{n:'Axolotl sauvage',g:15,a:{c:'#7d7a5c',d:'#5b5942',b:'#a5a27e',in:'#8e5a6a'}},{n:'Axolotl doré',j:12,a:{c:'#ffd766',d:'#e8a93a',b:'#fff0b8',in:'#ff9a5a'}}]},
  pingouin:{n:'Manchot',b:'banquise',r:0,hq:3,diet:'carni',like:'poisson',amis:['phoque'],cry:['square',420,330,.14,3],why:"Il dérive tout seul sur un petit morceau de glace.",fact:"Chez le manchot empereur, c'est le papa qui couve l'œuf.",
    races:[{n:'Manchot empereur'},{n:'Gorfou sauteur',j:8,a:{neck:'',brow:'#ffdf3a',beak:'#ea5f2c',feet:'#ff9fa6',s:.84}}]},
  phoque:{n:'Phoque',b:'banquise',r:1,hq:3,diet:'carni',like:'poisson',amis:['pingouin'],cry:['triangle',360,260,.22,3],why:"Ce bébé phoque ne trouve plus son trou dans la glace.",fact:"Ses moustaches sentent les mouvements des poissons dans l'eau.",
    races:[{n:'Phoque du Groenland'},{n:'Phoque gris',g:15,a:{c:'#8f9ba6',d:'#6c7782',b:'#c5ced5',spots:'#5d6872'}}]},
  polaire:{n:'Ours polaire',b:'banquise',r:2,hq:4,diet:'carni',like:'poisson',amis:['panthere'],cry:['sawtooth',130,85,.55,1],why:"Sa banquise a fondu, il nage depuis des heures.",fact:"Sous sa fourrure blanche, l'ours polaire a la peau noire.",
    races:[{n:'Ours polaire neige'},{n:'Ours polaire miel',j:10,a:{c:'#ffeec4',d:'#dfc48c',b:'#fff8e2',mz:'#fff8e2'}}]},
  panthere:{n:'Panthère des neiges',b:'banquise',r:3,hq:5,diet:'carni',like:'gamelle',amis:['polaire'],cry:['triangle',420,260,.45,1],why:"Un éboulement lui coupe le chemin de la montagne.",fact:"Elle ne rugit pas : elle souffle doucement par le nez pour saluer.",
    races:[{n:"Panthère de l'Himalaya"},{n:"Panthère de l'Altaï",g:20,a:{c:'#eed9b4',d:'#b3946a',ros:'#6b5138',tip:'#6b5138'}}]},
  singe:{n:'Petit singe',b:'jungle',r:0,hq:3,diet:'omni',like:'banane',amis:['tigre'],cry:['square',800,1200,.08,5],why:"Son arbre a été coupé et il s'accroche à une souche.",fact:"Les singes se toilettent entre eux pour rester amis.",
    races:[{n:'Capucin brun'},{n:'Singe-écureuil',j:6,a:{c:'#e0a93c',d:'#8c6a34',in:'#fff0d8',face:'#fff0d8',tip:'#4a3826'}}]},
  roux:{n:'Panda roux',b:'jungle',r:1,hq:3,diet:'herbi',like:'bambou',amis:['panda'],cry:['sine',1000,750,.13,3],why:"Il est coincé tout en haut du dernier arbre.",fact:"Le panda roux se dresse sur ses pattes arrière pour paraître plus grand.",
    races:[{n:"Panda roux de l'Himalaya"},{n:'Panda roux de Chine',g:15,a:{c:'#a93a1c',tip:'#5e2010',d:'#33180f',b:'#33180f',feet:'#33180f'}}]},
  panda:{n:'Panda géant',b:'jungle',r:2,hq:4,diet:'herbi',like:'bambou',amis:['roux'],cry:['triangle',340,460,.3,2],why:"Il n'y a plus de bambou dans sa vallée.",fact:"Un panda peut passer plus de dix heures par jour à manger.",
    races:[{n:'Panda géant'},{n:'Panda brun de Qinling',g:15,a:{c:'#f9ecd8',d:'#8a5b3c',b:'#f9ecd8',earc:'#8a5b3c',in:'#8a5b3c',mask:'#8a5b3c',arm:'#8a5b3c',feet:'#8a5b3c'}},{n:'Panda doré',j:14,a:{c:'#fff3c4',d:'#dc9a1c',b:'#fff3c4',earc:'#dc9a1c',in:'#dc9a1c',mask:'#dc9a1c',arm:'#dc9a1c',feet:'#dc9a1c'}}]},
  tigre:{n:'Tigre',b:'jungle',r:3,hq:5,diet:'carni',like:'gamelle',amis:['singe'],cry:['sawtooth',190,95,.7,1],why:"Il s'est réfugié sur un îlot après une grande crue.",fact:"Les tigres adorent l'eau et nagent très bien.",
    races:[{n:'Tigre du Bengale'},{n:'Tigre de Sibérie',g:15,a:{c:'#f5b46c',s:1.18}},{n:'Tigre blanc',j:14,a:{c:'#fbfaf6',d:'#4b4f5a',stripes:'#4b4f5a',tip:'#4b4f5a',b:'#ffffff',mz:'#ffffff'}}]}
};
const SPS=Object.keys(AN);
const FOODS=['carotte','poisson','banane','bambou','feuille','gamelle','baies'];
const NAMES=['Noisette','Caramel','Filou','Praline','Biscuit','Câline','Pépin','Vanille','Gribouille','Moka','Plume','Réglisse','Tournesol','Bambi','Cannelle','Pompon','Olive','Nougat','Flocon','Mirabelle','Zouzou','Tango','Perle','Gaufrette','Ficelle','Capucine','Rouky','Myrtille','Malo','Cachou'];
/* Accessoires des animaux, à fabriquer à l'Atelier */
const COS={
  fleur:{n:'Fleur',g:60,l:1},echarpe:{n:"Écharpe d'hiver",g:120,l:1},badge:{n:'Badge de héros',g:200,l:2},
  noeud:{n:'Nœud papillon',g:300,l:2},paille:{n:'Chapeau de paille',g:600,l:3},couronne:{n:'Couronne',g:2500,l:4}
};
