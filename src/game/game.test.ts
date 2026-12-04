import {describe,it,expect} from 'vitest';
import {catalog,characters,presets} from './catalog';
import {validateDeck,draw,select,consumeTerrains,resolveTerrain,scoreRound,matchResult} from './deck';
import {combat} from './combat';
const card=(id:string)=>catalog.find(c=>c.id===id)!;
const fighter=(id:string)=>characters.find(c=>c.id===id)!;
describe('deck',()=>{
 it('validates every preset',()=>{for(const p of presets)expect(validateDeck(p.ids.map(card))).toBe(true)});
 it('rejects triples and two pairs',()=>{expect(validateDeck(['bobo','bobo','bobo','rat','metro','piste'].map(card))).toBe(false);expect(validateDeck(['bobo','bobo','rat','rat','metro','piste'].map(card))).toBe(false)});
 it('draws without replacement',()=>expect(draw(catalog.slice(0,6),()=>0)).toEqual(catalog.slice(0,4)));
 it('rejects duplicate hand indices',()=>expect(()=>select(catalog,[0,0])).toThrow());
 it('consumes only one copy of a terrain',()=>expect(consumeTerrains([card('metro'),card('metro'),card('rat')],[card('metro')])).toEqual([card('metro'),card('rat')]));
 it('resolves conflicts and later terrain',()=>expect(resolveTerrain('metro',[card('piste'),card('gare')],[card('plages')])).toBe('gare'));
 it('ends a tied match',()=>expect(matchResult(scoreRound([1,1],'draw'))).toBe('draw'));
});
describe('combat',()=>{
 it('handles empty teams',()=>{expect(combat([],[],'metro').winner).toBe('draw');expect(combat([fighter('rat')],[],'metro').winner).toBe('a')});
 it('resolves identical fighters symmetrically',()=>expect(combat([fighter('bobo')],[fighter('bobo')],'metro').winner).toBe('draw'));
 it('is deterministic and does not mutate cards',()=>{const a=[fighter('cycliste'),fighter('rat')],b=[fighter('pigeon'),fighter('serveur')];const before=JSON.stringify([a,b]);expect(combat(a,b,'piste')).toEqual(combat(a,b,'piste'));expect(JSON.stringify([a,b])).toBe(before)});
 it('terminates every single fighter matchup on every terrain',()=>{for(const t of catalog.filter(c=>c.type==='terrain'))for(const a of characters)for(const b of characters)expect(combat([a],[b],t.id).turns).toBeLessThanOrEqual(200)});
});
