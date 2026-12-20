import type { Card } from './deck';
export type Character = Card & { type: 'character'; name: string; attack: number; hp: number; speed: number; ability: string };
export type Terrain = Card & { type: 'terrain'; name: string; effect: string };
const character = (id: string, name: string, attack: number, hp: number, speed: number, ability: string): Character => ({id,type:'character',name,attack,hp,speed,ability});
const terrain = (id: string,name: string,effect: string): Terrain => ({id,type:'terrain',name,effect});
export const characters = [
 character('bobo','Le bobo du 11e',3,5,3,'Donne +2 ATQ à son successeur en mourant.'),
 character('bourgeoise','La bourgeoise du 16e',2,9,1,'Donne +3 PV à son successeur en mourant.'),
 character('cycliste','Le cycliste militant',4,4,5,'Première attaque : +2 dégâts si premier à attaquer.'),
 character('pigeon','Le pigeon parisien',1,4,4,'Ressuscite une fois avec 2 PV.'),
 character('serveur','Le serveur blasé',3,6,3,'Neutralise la capacité adverse à son entrée.'),
 character('startup','Le startupper du Sentier',2,5,3,'Gagne +1 ATQ après chaque attaque.'),
 character('controleur','Le contrôleur RATP',5,5,2,'Inflige 2 dégâts à son entrée.'),
 character('touriste','Le touriste perdu',2,6,2,'Inverse les réserves adverses à son entrée.'),
 character('syndicaliste','Le syndicaliste',2,7,2,'Empêche la première attaque adverse du duel.'),
 character('livreur','Le livreur à vélo',3,4,5,'+2 ATQ en première position.'),
 character('presse','Le Parisien pressé',3,4,5,'Gagne les égalités de vitesse sauf contre lui-même.'),
 character('vtc','Le chauffeur VTC',4,6,2,'+1 ATQ par allié éliminé à son entrée.'),
 character('rat','Le rat du métro',2,5,4,'Récupère 2 PV après une élimination.'),
 character('escalator','Le bloqueur d’escalator',2,8,1,'Réduit la VIT adverse de 2 à son entrée.'),
 character('immo','L’agent immobilier',3,5,3,'Retire 1 PV à chaque adversaire au début de la manche.'),
 character('raleur','Le Parisien râleur',5,10,1,'Sans capacité spéciale.'),
 character('titi','Le Titi parisien',4,9,2,'Sans capacité spéciale.'),
 character('joggeur','Le Joggeur',3,7,5,'Sans capacité spéciale.'),
 character('banlieusard','Le Banlieusard',4,8,3,'Sans capacité spéciale.'),
 character('bourgeois','Le Bourgeois',5,7,2,'Sans capacité spéciale.'),
 character('trottinetteur','Le Trottinetteur',5,4,5,'Sans capacité spéciale.')
] as const;
export const terrains = [
 terrain('metro','Métro bondé','VIT fixée à 1.'),
 terrain('piste','Piste cyclable','+1 ATQ aux personnages ayant au moins 4 VIT.'),
 terrain('terrasse','Terrasse chauffée','Récupère 1 PV après chaque attaque.'),
 terrain('chatelet','Châtelet–Les Halles','Inverse les réserves au début du combat.'),
 terrain('republique','Place de la République','+1 ATQ à tous.'),
 terrain('montaigne','Avenue Montaigne','Double les bonus de statistiques des capacités.'),
 terrain('periph','Périphérique à 18h','Désactive les capacités d’entrée.'),
 terrain('plages','Paris Plages','+2 PV à tous.'),
 terrain('gare','Gare du Nord','Désactive les résurrections.'),
 terrain('travaux','Travaux du Grand Paris','Le premier personnage de chaque équipe perd 2 PV.'),
 terrain('zone30','Zone 30','VIT plafonnée à 3.'),
 terrain('rivoli','Rue de Rivoli','En cas d’égalité de VIT effective, la VIT de base départage.')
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
