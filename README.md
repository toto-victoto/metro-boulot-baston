# Métro, Boulot, Baston

Jeu de cartes satirique sur les clichés parisiens, avec combats automatiques et cartes partageables.

## Règles validées
- Deck de 5 cartes, un seul personnage peut être présent en double.
- Chaque manche : tirage uniforme de 4 cartes sans remise, sélection et placement de 3.
- Révélation simultanée. Combat automatique en file indienne.
- Victoire : 1 point ; égalité : 1 point chacun. Fin dès que l'un atteint 2 points ; égalité si les deux atteignent 2.
- Deck et statistiques réinitialisés entre les manches.
- Toutes les cartes ont un même format : ATQ, PV, VIT, capacité.
- Le plus rapide attaque en premier ; à vitesse égale, attaques simultanées.
- Dégâts égaux à l'attaque ; élimination à zéro PV ; remplacement au tour suivant avec recalcul de l'initiative.
- Aucun hasard pendant le combat.

## Prototype
Solo contre ordinateur, 15 cartes, 6 decks préconstruits, éditeur de decks, historique de combat, interface mobile-first, partage/import de decks par URL. Toutes les cartes accessibles immédiatement. Pas de compte, mana, monnaie, rareté ni backend.

## Stack proposée
Vue 3, TypeScript, Vite, Tailwind, Vitest. Moteur pur indépendant de l'interface. Hébergement statique (GitHub Pages, à configurer).

## Milestones
1. Moteur déterministe et tests unitaires.
2. Deckbuilding, tirage, placement, adversaire et score.
3. Illustrations, interface et animations.
4. Partage des cartes et decks.

## Direction artistique
Caricature de presse française, signalétique du métro parisien, cartes lisibles et partageables individuellement.

## Points à préciser
Ordre exact des déclencheurs simultanés, durée des effets, résolution des chaînes d'élimination et prévention des boucles infinies. Les statistiques et capacités sont provisoires et devront être équilibrées par simulation.
