# Zooland

Jeu familial en français, pour téléphone tenu à l'horizontale : on sauve des animaux, on les soigne et on construit leur sanctuaire. Aucune violence, aucune dépendance, jouable hors ligne.

- 51 espèces dans 13 milieux, dont 3 animaux de légende, bébés, amitié, jour, nuit et météo
- 10 niveaux de parc, boutiques, soigneur, jouets, étoiles et défis de la semaine
- un tutoriel guidé, puis un bouton « Que faire ? » et des flèches vertes sur ce qui peut être amélioré
- missions en jeep, en bateau et en hélicoptère
- cadeau du jour, fêtes de l'année, mode photo
- salle de jeux (les paires, pluie de baies, qui suis-je ?, la chorale) et 20 trophées
- 19 accessoires pour habiller les animaux, 12 papillons à collectionner, photos avec cadres et autocollants
- amis, visites et cadeaux entre téléphones par un simple lien, sans serveur ni compte
- en option, codes d'amis et même partie sur plusieurs appareils avec le petit serveur de `serveur/`
- s'installe sur l'écran d'accueil (Android et iPhone)

## Jouer
Ouvrir `dist/index.html` dans un navigateur. La partie s'enregistre dans le navigateur (4 profils) et s'exporte en JSON.

## Organisation
- `src/data/` : équilibrage, espèces et races, bâtiments, quêtes
- `src/engine/` : état et sauvegarde, sons, dessins, ciel, carte, règles, commandes
- `src/components/` : logo, interface, mini-jeux, actions, tutoriel, menu et visites
- `serveur/` : serveur facultatif, avec sa notice d'installation
- `src/pwa/` : icônes et installation sur le téléphone
- `src/styles/` : apparence
- `dist/` : le jeu assemblé, prêt à publier
- `version-ordinateur/` : première version, gardée de côté

## Modifier
Après un changement dans `src/`, reconstruire `dist/` :

    powershell -ExecutionPolicy Bypass -File build.ps1

Tester sur http://localhost:8123/ :

    powershell -ExecutionPolicy Bypass -File serve.ps1

## Mise en ligne
`render.yaml` décrit un site statique Render qui publie `dist/`, sans étape de construction.
