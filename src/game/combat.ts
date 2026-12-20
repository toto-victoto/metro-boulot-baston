import type { Character } from './catalog';
type Fighter = { key: string; card: Character; hp: number; maxHp: number; attack: number; speed: number; disabled: boolean; revived: boolean; attacks: number; entered: boolean; skip: boolean };
export type FighterView = {key:string; id:string; name:string; hp:number; maxHp:number; attack:number; speed:number; disabled:boolean};
export type CombatFrame = {initiative?:'a'|'b'|'both';a:FighterView[]; b:FighterView[]; message:string; actor?:string; target?:string; damage?:number; effect?:string; kind?:'buff'|'debuff'|'heal'|'ability'|'terrain'|'ko'|'attack'};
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
 const speed=(f:Fighter)=>terrain==='metro'?1:Math.max(1,terrain==='zone30'?Math.min(3,f.speed):f.speed);
 const priority=(f:Fighter,g:Fighter)=>speed(f)-speed(g)||(terrain==='rivoli'?f.card.speed-g.card.speed:0)||Number(!f.disabled&&f.card.id==='presse')-Number(!g.disabled&&g.card.id==='presse');
 const initiative=()=>{if(!x[0]||!y[0]||x[0].hp<=0||y[0].hp<=0)return undefined;const p=priority(x[0],y[0]);return p>0?'a' as const:p<0?'b' as const:'both' as const;};
 const view=(q:Fighter[]):FighterView[]=>q.map(f=>({key:f.key,id:f.card.id,name:f.card.name,hp:Math.max(0,f.hp),maxHp:f.maxHp,attack:f.attack,speed:speed(f),disabled:f.disabled}));
 const frame=(message:string,actor?:Fighter,target?:Fighter,damage?:number,effect?:string,kind?:CombatFrame['kind'])=>{if(replay)frames.push({initiative:initiative(),a:view(x),b:view(y),message,actor:actor?.key,target:target?.key,damage,effect,kind});};
 frame('Les équipes entrent en jeu');
 const effect=(message:string,actor:Fighter|undefined,target:Fighter|undefined,label:string,kind:CombatFrame['kind']='ability')=>frame(message,actor,target,undefined,label,kind);
 effect('Terrain actif',undefined,undefined,'Terrain','terrain');
 for(const q of [x,y])for(const f of q){
 if(terrain==='plages')effect('Paris Plages : '+f.card.name,undefined,f,'+2 PV','buff');
 if(terrain==='republique'||terrain==='piste'&&f.card.speed>=4)effect('Bonus du terrain : '+f.card.name,undefined,f,'+1 ATQ','buff');
 if(speed(f)!==f.speed)effect('Vitesse limitée par le terrain',undefined,f,'VIT '+speed(f),'terrain');
 if(f.card.id==='livreur'&&q[0]===f)effect(f.card.name+' : première position',f,f,'+'+2*bonus+' ATQ','buff');
 }
 const has=(f:Fighter,id:string)=>!f.disabled && f.card.id===id;
 const heal=(f:Fighter,n:number)=>{f.hp=Math.min(f.maxHp,f.hp+n);};
 const damage=(f:Fighter,n:number,actor?:Fighter)=>{f.hp-=n;log.push(f.card.name+' subit '+n+' dégâts');frame(log[log.length-1]!,actor,f,n,'−'+n+' PV','attack');};
 const deaths=(q:Fighter[])=>{
  for(let i=0;i<q.length;i++){
   const f=q[i]!;
   if(f.hp>0)continue;
   if((has(f,'pigeon')||has(f,'boss-pigeon')||has(f,'boss-roi'))&&!f.revived&&terrain!=='gare'){f.revived=true;f.hp=f.card.id==='boss-roi'?8:f.card.id==='boss-pigeon'?4:2;log.push(f.card.name+' ressuscite');effect(log[log.length-1]!,f,f,'Résurrection · '+f.hp+' PV','heal');continue;}
   const next=q[i+1];
   if(next&&has(f,'bobo')){next.attack+=2*bonus;effect(f.card.name+' transmet son attaque à '+next.card.name,f,next,'+'+2*bonus+' ATQ','buff');}
   if(next&&has(f,'bourgeoise')){next.maxHp+=3*bonus;next.hp+=3*bonus;effect(f.card.name+' protège '+next.card.name,f,next,'+'+3*bonus+' PV','buff');}
   log.push(f.card.name+' est éliminé');effect(log[log.length-1]!,undefined,f,'K.O.','ko');q.splice(i--,1);frame(log[log.length-1]!);
  }
 };
 if(terrain==='chatelet')for(const q of [x,y]){q.splice(1,q.length-1,...q.slice(1).reverse());effect('Châtelet : réserves inversées',undefined,q[0],'Ordre inversé','terrain');}
 const ix=x.filter(f=>has(f,'immo')).length, iy=y.filter(f=>has(f,'immo')).length;
 for(const f of x)if(iy){effect('Agent immobilier : dégâts de début de manche',y.find(p=>has(p,'immo')),f,'−'+iy+' PV','debuff');damage(f,iy);}
 for(const f of y)if(ix){effect('Agent immobilier : dégâts de début de manche',x.find(p=>has(p,'immo')),f,'−'+ix+' PV','debuff');damage(f,ix);}
 if(terrain==='travaux'){if(x[0])damage(x[0],2);if(y[0])damage(y[0],2);}
 deaths(x);deaths(y);frame('Effets du terrain et de début de manche');
 let turns=0;
 const strike=(f:Fighter,g:Fighter,first:boolean)=>{
  if(f.skip){f.skip=false;log.push(f.card.name+' passe son attaque');effect(log[log.length-1]!,undefined,f,'Attaque bloquée','debuff');return false;}
  if(has(f,'cycliste')&&f.attacks===0&&first)effect(f.card.name+' : attaque éclair',f,g,'+2 dégâts','ability');
  damage(g,f.attack+(has(f,'cycliste')&&f.attacks===0&&first?2:0),f);f.attacks++;
  if(has(f,'startup')){f.attack+=bonus;effect(f.card.name+' gagne en puissance',f,f,'+'+bonus+' ATQ','buff');}
  if(terrain==='terrasse'){const old=f.hp;heal(f,1);if(f.hp>old)effect('Terrasse chauffée : soin',undefined,f,'+'+(f.hp-old)+' PV','heal');}
  return true;
 };
 while(x.length&&y.length&&turns<200){
  turns++;
  const f=x[0]!,g=y[0]!;
  const ef=!f.entered,eg=!g.entered;f.entered=g.entered=true;
  if(terrain!=='periph'){
   const sf=ef&&has(f,'serveur'),sg=eg&&has(g,'serveur');
   if(sf){g.disabled=true;effect(f.card.name+' neutralise '+g.card.name,f,g,'Capacité bloquée','debuff');}if(sg){f.disabled=true;effect(g.card.name+' neutralise '+f.card.name,g,f,'Capacité bloquée','debuff');}
   const enter=(p:Fighter,o:Fighter,original:number,remaining:number)=>{
    if(has(p,'controleur')){effect(p.card.name+' : contrôle du ticket',p,o,'2 dégâts','ability');damage(o,2,p);}
    if(has(p,'vtc')){const n=(original-remaining)*bonus;p.attack+=n;if(n)effect(p.card.name+' : alliés éliminés',p,p,'+'+n+' ATQ','buff');}
    if(has(p,'escalator')){const old=speed(o);o.speed=Math.max(1,o.speed-2);effect(p.card.name+' ralentit '+o.card.name,p,o,'VIT '+old+' → '+speed(o),'debuff');}
   };
   if(ef)enter(f,g,a.length,x.length);if(eg)enter(g,f,b.length,y.length);
   if(ef&&has(f,'touriste')){y.splice(1,y.length-1,...y.slice(1).reverse());effect(f.card.name+' inverse les réserves',f,g,'Ordre inversé','debuff');}
   if(eg&&has(g,'touriste')){x.splice(1,x.length-1,...x.slice(1).reverse());effect(g.card.name+' inverse les réserves',g,f,'Ordre inversé','debuff');}
  }
  if(ef||eg){if(has(f,'syndicaliste')){g.skip=true;effect(f.card.name+' bloque la prochaine attaque',f,g,'Grève','debuff');}if(has(g,'syndicaliste')){f.skip=true;effect(g.card.name+' bloque la prochaine attaque',g,f,'Grève','debuff');}}
  deaths(x);deaths(y);
  if(x[0]!==f||y[0]!==g)continue;
  let order=speed(f)-speed(g);
  if(!order&&terrain==='rivoli')order=f.card.speed-g.card.speed;
  if(!order){order=Number(has(f,'presse'))-Number(has(g,'presse'));if(order)effect('Parisien pressé : priorité',order>0?f:g,order>0?f:g,'Priorité','ability');}
  let af=false,ag=false;
  if(order===0){effect('Vitesse égale : attaques simultanées',undefined,undefined,'Simultané','ability');af=strike(f,g,false);ag=strike(g,f,false);}
  else if(order>0){af=strike(f,g,true);if(g.hp>0)ag=strike(g,f,false);else effect(g.card.name+' est K.O. avant de pouvoir riposter',f,g,'Pas de riposte','ko');}
  else {ag=strike(g,f,true);if(f.hp>0)af=strike(f,g,false);else effect(f.card.name+' est K.O. avant de pouvoir riposter',g,f,'Pas de riposte','ko');}
  deaths(x);deaths(y);
  if(af&&y[0]!==g&&x[0]===f&&has(f,'rat')){const old=f.hp;heal(f,2);effect(f.card.name+' récupère des PV',f,f,'+'+(f.hp-old)+' PV','heal');}
  if(ag&&x[0]!==f&&y[0]===g&&has(g,'rat')){const old=g.hp;heal(g,2);effect(g.card.name+' récupère des PV',g,g,'+'+(g.hp-old)+' PV','heal');}
 }
 frame('Fin du combat');
 return {winner:x.length&&!y.length?'a':y.length&&!x.length?'b':'draw',turns,log,frames};
}
