import {describe,it,expect} from 'vitest';
import {newAdventure,ownsDeck,reward,openBooster} from './adventure';
import {catalog,presets} from './catalog';
describe('adventure',()=>{
 it('starts with only the starter deck',()=>{const s=newAdventure();expect(Object.keys(s.owned)).toHaveLength(6);expect(ownsDeck(s,presets[0]!.ids)).toBe(true);expect(ownsDeck(s,['raleur','raleur'])).toBe(false);});
 it('rewards wins and losses and prioritizes discoveries',()=>{const s=newAdventure();reward(s,'a');reward(s,'b');expect(s.wins).toBe(1);expect(s.played).toBe(2);expect(openBooster(s,()=>0)).toHaveLength(3);expect(openBooster(s,()=>0)).toHaveLength(2);expect(Object.keys(s.owned)).toHaveLength(11);expect(openBooster(s)).toEqual([]);});
 it('never exceeds two copies',()=>{const s=newAdventure();for(let i=0;i<50;i++){reward(s,'a');openBooster(s,()=>0);}expect(Object.keys(s.owned)).toHaveLength(catalog.length);expect(Object.values(s.owned).every(n=>n===2)).toBe(true);});
});
