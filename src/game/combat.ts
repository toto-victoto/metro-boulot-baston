import type { Character } from './catalog';
type Fighter = { key: string; card: Character; hp: number; maxHp: number; attack: number; speed: number; disabled: boolean; revived: boolean; attacks: number; entered: boolean; skip: boolean };
export type FighterView = {key:string; id:string; name:string; hp:number; maxHp:number; attack:number; speed:number; disabled:boolean};
export type CombatFrame = {a:FighterView[]; b:FighterView[]; message:string; actor?:string; target?:string; damage?:number};
export type CombatResult = { winner: 'a' | 'b' | 'draw'; turns: number; log: string[]; frames:CombatFrame[] };
export function combat(a: readonly Character[], b: readonly Character[], terrain: string, replay=false): CombatResult {
 const log: string[] = [];
 const bonus = terrain === 'montaigne' ? 2 : 1;
 const make = (cards: readonly Character[], side:string): Fighter[] => cards.map((card,i) => {
  const maxHp = card.hp + (terrain === 'plages' ? 2 : 0);
  return {key:side+i,card,hp:maxHp,maxHp,attack:card.attack + Number(terrain==='republique') + Number(terrain==='piste' && card.speed>=4) + (card.id==='livreur' && i===0 ? 2*bonus : 0),speed:card.speed,disabled:false,revived:false,attacks:0,entered:false,skip:false};
 });
 const x=make(a,'a'), y=make(b,'b');
 const frames:CombatFrame[]=[];
 const view=(q:Fighter[]):FighterView[]=>q.map(f=>({key:f.key,id:f.card.id,name:f.card.name,hp:Math.max(0,f.hp),maxHp:f.maxHp,attack:f.attack,speed:f.speed,disabled:f.disabled}));
 const frame=(message:string,actor?:Fighter,target?:Fighter,damage?:number)=>{if(replay)frames.push({a:view(x),b:view(y),message,actor:actor?.key,target:target?.key,damage});};
 frame('Les équipes entrent en jeu');
 const has=(f:Fighter,id:string)=>!f.disabled && f.card.id===id;
 const heal=(f:Fighter,n:number)=>{f.hp=Math.min(f.maxHp,f.hp+n);};
 const damage=(f:Fighter,n:number,actor?:Fighter)=>{f.hp-=n;log.push(f.card.name+' subit '+n+' dégâts');frame(log[log.length-1]!,actor,f,n);};
 const deaths=(q:Fighter[])=>{
  for(let i=0;i<q.length;i++){
   const f=q[i]!;
   if(f.hp>0)continue;
   if(has(f,'pigeon')&&!f.revived&&terrain!=='gare'){f.revived=true;f.hp=2;log.push(f.card.name+' ressuscite');frame(log[log.length-1]!,f);continue;}
   const next=q[i+1];
   if(next&&has(f,'bobo'))next.attack+=2*bonus;
   if(next&&has(f,'bourgeoise')){next.maxHp+=3*bonus;next.hp+=3*bonus;}
   log.push(f.card.name+' est éliminé');q.splice(i--,1);frame(log[log.length-1]!);
  }
 };
 if(terrain==='chatelet')for(const q of [x,y])q.splice(1,q.length-1,...q.slice(1).reverse());
 const ix=x.filter(f=>has(f,'immo')).length, iy=y.filter(f=>has(f,'immo')).length;
 for(const f of x)if(iy)damage(f,iy);
 for(const f of y)if(ix)damage(f,ix);
 if(terrain==='travaux'){if(x[0])damage(x[0],2);if(y[0])damage(y[0],2);}
 deaths(x);deaths(y);frame('Effets du terrain et de début de manche');
 let turns=0;
 const speed=(f:Fighter)=>terrain==='metro'?1:Math.max(1,terrain==='zone30'?Math.min(3,f.speed):f.speed);
 const strike=(f:Fighter,g:Fighter,first:boolean)=>{
  if(f.skip){f.skip=false;log.push(f.card.name+' passe son attaque');frame(log[log.length-1]!,f);return false;}
  damage(g,f.attack+(has(f,'cycliste')&&f.attacks===0&&first?2:0),f);f.attacks++;
  if(has(f,'startup'))f.attack+=bonus;
  if(terrain==='terrasse')heal(f,1);
  if(has(f,'startup')||terrain==='terrasse')frame('Bonus après attaque : '+f.card.name,f);
  return true;
 };
 while(x.length&&y.length&&turns<200){
  turns++;
  const f=x[0]!,g=y[0]!;
  const ef=!f.entered,eg=!g.entered;f.entered=g.entered=true;
  if(terrain!=='periph'){
   const sf=ef&&has(f,'serveur'),sg=eg&&has(g,'serveur');
   if(sf)g.disabled=true;if(sg)f.disabled=true;
   const enter=(p:Fighter,o:Fighter,original:number,remaining:number)=>{
    if(has(p,'controleur'))damage(o,2,p);
    if(has(p,'vtc'))p.attack+=(original-remaining)*bonus;
    if(has(p,'escalator'))o.speed=Math.max(1,o.speed-2);
   };
   if(ef)enter(f,g,a.length,x.length);if(eg)enter(g,f,b.length,y.length);
   if(ef&&has(f,'touriste'))y.splice(1,y.length-1,...y.slice(1).reverse());
   if(eg&&has(g,'touriste'))x.splice(1,x.length-1,...x.slice(1).reverse());
  }
  if(ef||eg){if(has(f,'syndicaliste'))g.skip=true;if(has(g,'syndicaliste'))f.skip=true;frame('Entrée en combat et capacités',ef?f:g);}
  deaths(x);deaths(y);
  if(x[0]!==f||y[0]!==g)continue;
  let order=speed(f)-speed(g);
  if(!order&&terrain==='rivoli')order=f.card.speed-g.card.speed;
  if(!order)order=Number(has(f,'presse'))-Number(has(g,'presse'));
  let af=false,ag=false;
  if(order===0){af=strike(f,g,false);ag=strike(g,f,false);}
  else if(order>0){af=strike(f,g,true);if(g.hp>0)ag=strike(g,f,false);}
  else {ag=strike(g,f,true);if(f.hp>0)af=strike(f,g,false);}
  deaths(x);deaths(y);
  if(af&&y[0]!==g&&x[0]===f&&has(f,'rat')){heal(f,2);frame(f.card.name+' récupère des PV',f);}
  if(ag&&x[0]!==f&&y[0]===g&&has(g,'rat')){heal(g,2);frame(g.card.name+' récupère des PV',g);}
 }
 frame('Fin du combat');
 return {winner:x.length&&!y.length?'a':y.length&&!x.length?'b':'draw',turns,log,frames};
}
