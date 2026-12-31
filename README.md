# Zooland

Jeu familial en français : on sauve des animaux, on les soigne et on construit leur sanctuaire. Aucune violence, aucune dépendance, jouable hors ligne.

## Jouer
Ouvrir `dist/index.html` dans un navigateur. La partie s'enregistre dans le navigateur (4 profils) et s'exporte en JSON.

## Organisation
- `src/data/` : équilibrage, espèces et races, bâtiments, quêtes
- `src/engine/` : état et sauvegarde, sons, dessins, carte, règles, commandes
- `src/components/` : logo, interface, mini-jeux, actions
- `src/styles/` : apparence
- `dist/index.html` : le jeu assemblé en un seul fichier

## Modifier
Après un changement dans `src/`, reconstruire `dist/` :

    powershell -ExecutionPolicy Bypass -File build.ps1

Tester sur http://localhost:8123/ :

    powershell -ExecutionPolicy Bypass -File serve.ps1

## Mise en ligne
`render.yaml` décrit un site statique Render qui publie `dist/`, sans étape de construction.
