# Métro, Boulot, Baston

Jeu de cartes parisien solo contre une IA. Prototype Vue 3 / TypeScript / Vite.

## Jouer localement

```sh
npm install
npm run dev
npm test
npm run build
```

## Règles

Voir [les règles v0.8](docs/rules.md). Six cartes, une paire maximum, personnages et terrains librement répartis. Trois modes de visibilité, placement secret, deux points pour gagner.

## Fonctionnalités

27 cartes, six decks préconstruits, éditeur, IA, journal de combat, sauvegarde locale et partage par URL. Les pictogrammes sont provisoires.

## Déploiement

Dans Settings > Pages, choisir GitHub Actions comme source si le forfait et la visibilité du dépôt le permettent. Le workflow teste et construit le projet avant le déploiement. Le dépôt utilise SHA-256 ; le checkout est donc effectué explicitement avec le format approprié.

## Restant à valider

CI, compilation, équilibrage, tests navigateur, illustrations originales, animations et export de cartes en image. Aucun multijoueur réseau à ce stade.
