import {catalog,terrains,presets,type Character,type Terrain} from './catalog';
import {validateDeck,draw,select,consumeTerrains,resolveTerrain,scoreRound,matchResult} from './deck';
import {combat} from './combat';
export type GameCard=Character|Terrain;
export const fromIds=(ids:readonly string[]):GameCard[]=>ids.map(id=>{const c=catalog.find(c=>c.id===id);if(!c)throw Error('Unknown card');return c;});
export function startMatch(ids:readonly string[],random=Math.random){
 const player=fromIds(ids);if(!validateDeck(player))throw Error('Invalid deck');
 const enemy=fromIds(presets[Math.floor(random()*presets.length)]!.ids);
 return {player,enemy,terrain:terrains[Math.floor(random()*terrains.length)]!.id,score:[0,0] as [number,number]};
}
export type Match=ReturnType<typeof startMatch>;
export function hands(m:Match,random=Math.random){return {player:draw(m.player,random),enemy:draw(m.enemy,random)};}
export function choices(hand:readonly GameCard[]):number[][]{
 const out:number[][]=[[]];function visit(path:number[]){if(path.length===3)return;for(let i=0;i<hand.length;i++)if(!path.includes(i)){const next=[...path,i];out.push(next);visit(next);}}visit([]);return out;
}
const fighters=(cards:GameCard[])=>cards.filter((c):c is Character=>c.type==='character');
export function ai(hand:GameCard[],opponent:GameCard[]|null,terrain:string):number[]{
 const options=choices(hand);const rivals=opponent?choices(opponent).filter(x=>x.length===Math.min(3,opponent.length)):[[]];
 let best:number[]=[];let value=-Infinity;
 for(const option of options){const cards=select(hand,option);let total=0;
 for(const rival of rivals){const other=opponent?select(opponent,rival):[];const t=resolveTerrain(terrain,other,cards);const result=combat(fighters(other),fighters(cards),t);total+=result.winner==='b'?1:result.winner==='draw'?0:-1;}
 const heuristic=fighters(cards).reduce((s,c)=>s+c.attack+c.hp/2+c.speed/3,0);
 const score=total/rivals.length+heuristic*(opponent?0.001:1)-cards.filter(c=>c.type==='terrain').length*0.02;
 if(score>value){best=option;value=score;}
 }return best;
}
export function play(m:Match,h:ReturnType<typeof hands>,indices:number[],enemyIndices:number[]){
 if(matchResult(m.score))throw Error('Finished match');
 const a=select(h.player,indices),b=select(h.enemy,enemyIndices);
 const terrain=resolveTerrain(m.terrain,a,b);const result=combat(fighters(a),fighters(b),terrain,true);
 return {match:{player:consumeTerrains(m.player,a),enemy:consumeTerrains(m.enemy,b),terrain,score:scoreRound(m.score,result.winner)},result,a,b};
}
