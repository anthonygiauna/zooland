/* =====================================================================
   DONNÉES : équilibrage général
   ===================================================================== */
let N=16;                          // taille de la grille : 20 quand le Pavillon atteint le niveau 6
let SERVEUR='';                    // adresse du serveur en ligne (dossier serveur/) ; vide = tout reste sur l'appareil
const SLOTS=4;                     // profils familiaux
const RAR=['Commun','Rare','Épique','Légendaire'];
const R_GOLD=[40,70,120,200];      // pièces par minute et par animal
const R_FOOD=[20,50,120,250];      // coût d'une mission
const R_TIME=[15,25,35,45];        // durée d'une mission (secondes)
const R_HEART=[8,15,30,60];        // cœurs gagnés au soin
const R_MEAL=[4,7,12,20];          // coût d'un repas
const FED=6*60e3;                  // un repas dure 6 minutes
const CLEAN=12*60e3;               // un enclos se salit en 12 minutes
const BOOST=3*60e3;                // une friandise agit 3 minutes
let BUILDERS=2;                    // chantiers simultanés, 3 au niveau 6
const JOY_MAX=60;                  // plafond d'attractivité (%)
const GROW=8*60e3;                 // un bébé grandit en 8 minutes
const NEST=4*60e3;                 // bonheur nécessaire avant une naissance
const DAY=6*60e3;                  // durée d'une journée du jeu
const SELL=.5;                     // part de l'or rendue quand on démonte un bâtiment
const HQ_UP=[{g:600,h:30,t:12},{g:2500,h:160,t:18},{g:8500,h:650,t:25},{g:20000,h:1800,t:30},{g:30000,h:2800,t:30},{g:45000,h:4000,t:35},{g:60000,h:5600,t:35},{g:75000,h:7500,t:40},{g:95000,h:10000,t:45}];
const UP_T=[8,14,20,30], UP_K=[1,2.5,6,14], UP_F=[30,80,200,500];
const GOLD_CAP=[1000,2000,4000,8000,15000,24000,38000,56000,78000,98000], FOOD_CAP=[300,500,900,1500,2500,3500,4500,6000,8000,10000];
const SILO_G=[500,1200,2500,5000,9000], SILO_F=[150,350,700,1300,2200];
const ENC_CAP=[120,300,700,1500,3000];
const GARD_RATE=[30,50,75,105,140], GARD_CAP=[40,80,140,220,320];
const ACC_RATE=[15,30,60,110,180], ACC_CAP=[60,140,300,600,1000];
