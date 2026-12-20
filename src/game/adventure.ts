import {catalog,type Character} from './catalog';
export type Adventure={owned:Record<string,number>;played:number;wins:number;boosters:number[];stage:number;locked:string[]|null;cleared:number[]};
export function newAdventure():Adventure{return {owned:Object.fromEntries(starterIds.map(id=>[id,1])),played:0,wins:0,boosters:[],stage:0,locked:null,cleared:[]};}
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

export const starterIds=['raleur','titi','joggeur','banlieusard','bourgeois','trottinetteur'];
export const bosses:Character[]=[
 {id:'boss-pigeon',type:'character',name:'Le Pigeon obèse',attack:3,hp:13,speed:2,ability:'À sa mort · 1 fois : Résurrection avec 4 PV'},
 {id:'boss-roi',type:'character',name:'Le Roi des pigeons',attack:4,hp:18,speed:3,ability:'À sa mort · 1 fois : Résurrection avec 8 PV'}
];
export const encounters=[
 {name:'Premiers pas',ids:['titi','bourgeois','banlieusard'],terrain:'neutral'},
 {name:'Les habitués du quartier',ids:['raleur','joggeur','trottinetteur','titi'],terrain:'neutral'},
 {name:'Le Pigeon obèse',ids:['boss-pigeon','titi'],terrain:'neutral'},
 {name:'Les pigeons de Paris',ids:['pigeon','pigeon','touriste','rat'],terrain:'neutral'},
 {name:'Un dimanche à Paris Plages',ids:['titi','pigeon','touriste','banlieusard'],terrain:'plages'},
 {name:'Le Roi des pigeons',ids:['boss-roi'],terrain:'plages'}
];
export function recordEncounter(state:Adventure,winner:'a'|'b'|'draw'){
 state.played++;if(winner!=='a')return;
 state.wins++;
 if(!state.cleared.includes(state.stage)){state.cleared.push(state.stage);state.boosters.push(state.stage===5?5:state.stage===2?3:2);}
 state.stage++;
 if(state.stage>=encounters.length)state.locked=null;
}
