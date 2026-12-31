# Serveur de Zooland

Codes d'amis et sauvegarde entre appareils. Il tourne sur Cloudflare Workers avec une base D1 (offre gratuite).

[![Installer sur Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/anthonygiauna/zooland/tree/main/serveur)

1. Toucher le bouton, se connecter à Cloudflare (ou créer un compte gratuit) puis à GitHub.
2. Garder les réglages proposés et valider.
3. Copier l'adresse obtenue, du type `https://zooland-serveur.xxxx.workers.dev`.
4. La mettre dans `SERVEUR`, au début de `src/data/config.js`, puis reconstruire et envoyer le jeu.

Tant que `SERVEUR` est vide, le jeu marche comme avant et n'affiche rien de tout cela.

## Ce qui est gardé
Le prénom choisi dans le jeu, le parc, la partie et les cœurs reçus. Pas d'e-mail ni d'adresse IP. La clé secrète d'un joueur n'est pas enregistrée, seulement son empreinte. « Tout effacer en ligne » supprime les données du joueur.
