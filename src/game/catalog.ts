import type { Card } from './deck';
export type Character = Card & { type: 'character'; name: string; attack: number; hp: number; speed: number; ability: string };
export type Terrain = Card & { type: 'terrain'; name: string; effect: string };
const character = (id: string, name: string, attack: number, hp: number, speed: number, ability: string): Character => ({id,type:'character',name,attack,hp,speed,ability});
const terrain = (id: string,name: string,effect: string): Terrain => ({id,type:'terrain',name,effect});
export const characters = [
 character('bobo','Le bobo du 11e',3,5,3,'À sa mort : +2 ATQ au successeur'),
 character('bourgeoise','La bourgeoise du 16e',2,9,1,'À sa mort : +3 PV au successeur'),
 character('cycliste','Le cycliste militant',4,4,5,'Première attaque : −2 PV supplémentaires à l’adversaire si frappe en premier'),
 character('pigeon','Le pigeon parisien',1,4,4,'À sa mort · 1 fois : Résurrection avec 2 PV'),
 character('serveur','Le serveur blasé',3,6,3,'À son entrée : Neutralisation de la capacité adverse'),
 character('startup','Le startupper du Sentier',2,5,3,'Après chaque attaque : +1 ATQ à soi-même'),
 character('controleur','Le contrôleur RATP',5,5,2,'À son entrée : −2 PV à l’adversaire'),
 character('touriste','Le touriste perdu',2,6,2,'À son entrée : Inversion des réserves adverses'),
 character('syndicaliste','Le syndicaliste',2,7,2,'Début du duel : Première attaque adverse bloquée'),
 character('livreur','Le livreur à vélo',3,4,5,'Début de manche · en tête : +2 ATQ à soi-même'),
 character('presse','Le Parisien pressé',3,4,5,'Égalité de vitesse : Priorité sauf contre un autre Parisien pressé'),
 character('vtc','Le chauffeur VTC',4,6,2,'À son entrée : +1 ATQ par allié éliminé'),
 character('rat','Le rat du métro',2,5,4,'Après une élimination : +2 PV à soi-même'),
 character('escalator','Le bloqueur d’escalator',2,8,1,'À son entrée : −2 VIT à l’adversaire (min. 1)'),
 character('immo','L’agent immobilier',3,5,3,'Début de manche : −1 PV à chaque adversaire'),
 character('raleur','Le Parisien râleur',5,10,1,'Sans capacité spéciale.'),
 character('titi','Le Titi parisien',4,9,2,'Sans capacité spéciale.'),
 character('joggeur','Le Joggeur',3,7,5,'Sans capacité spéciale.'),
 character('banlieusard','Le Banlieusard',4,8,3,'Sans capacité spéciale.'),
 character('bourgeois','Le Bourgeois',5,7,2,'Sans capacité spéciale.'),
 character('trottinetteur','Le Trottinetteur',5,4,5,'Sans capacité spéciale.')
] as const;
export const terrains = [
 terrain('metro','Métro bondé','Permanent : VIT de tous fixée à 1'),
 terrain('piste','Piste cyclable','Début de manche : +1 ATQ aux personnages avec VIT ≥ 4'),
 terrain('terrasse','Terrasse chauffée','Après chaque attaque : +1 PV à l’attaquant'),
 terrain('chatelet','Châtelet–Les Halles','Début de manche : Inversion des réserves des deux équipes'),
 terrain('republique','Place de la République','Début de manche : +1 ATQ à tous'),
 terrain('montaigne','Avenue Montaigne','Permanent : Bonus de statistiques de certaines capacités ×2'),
 terrain('periph','Périphérique à 18h','Permanent : Capacités d’entrée désactivées'),
 terrain('plages','Paris Plages','Début de manche : +2 PV à tous'),
 terrain('gare','Gare du Nord','Permanent : Résurrections désactivées'),
 terrain('travaux','Travaux du Grand Paris','Début de manche : −2 PV au premier de chaque équipe'),
 terrain('zone30','Zone 30','Permanent : VIT plafonnée à 3'),
 terrain('rivoli','Rue de Rivoli','Égalité de vitesse effective : Priorité à la VIT de base la plus élevée')
] as const;
export const catalog = [...characters,...terrains];
export const presets = [
 {name:'Le Parisien moyen',ids:['raleur','banlieusard','bobo','pigeon','cycliste','metro']},
 {name:'Vélo, boulot, vélo',ids:['cycliste','cycliste','livreur','presse','controleur','piste']},
 {name:'Service minimum',ids:['syndicaliste','syndicaliste','serveur','escalator','controleur','periph']},
 {name:'Le Paris de la débrouille',ids:['pigeon','pigeon','rat','bourgeoise','syndicaliste','terrasse']},
 {name:'CSP++',ids:['bourgeoise','bourgeoise','bobo','immo','startup','montaigne']},
 {name:'Correspondance infernale',ids:['touriste','escalator','controleur','serveur','metro','chatelet']},
 {name:'Urbanisme participatif',ids:['cycliste','livreur','vtc','piste','zone30','rivoli']}
];
