import {catalog,presets} from './catalog';
export type Adventure={owned:Record<string,number>;played:number;wins:number;boosters:number[]};
export function newAdventure():Adventure{return {owned:Object.fromEntries(presets[0]!.ids.map(id=>[id,1])),played:0,wins:0,boosters:[]};}
export function ownsDeck(state:Adventure,ids:readonly string[]){return ids.every(id=>ids.filter(x=>x===id).length<=(state.owned[id]??0));}
export function reward(state:Adventure,winner:'a'|'b'|'draw'){state.played++;if(winner==='a')state.wins++;state.boosters.push(winner==='a'?3:2);}
export function openBooster(state:Adventure,random=Math.random):string[]{
 const size=state.boosters.shift();if(!size)return [];
 const result:string[]=[];
 for(let i=0;i<size;i++){
 const available=catalog.filter(c=>(state.owned[c.id]??0)<2&&!result.includes(c.id));
 const fresh=available.filter(c=>!state.owned[c.id]);const pool=fresh.length?fresh:available;
 if(!pool.length)break;
 const id=pool[Math.floor(random()*pool.length)]!.id;state.owned[id]=(state.owned[id]??0)+1;result.push(id);
 }return result;
}
