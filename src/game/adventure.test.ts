import {describe,it,expect} from 'vitest';
import {newAdventure,ownsDeck,reward,openBooster,starterIds,recordEncounter} from './adventure';
import {catalog} from './catalog';
describe('adventure',()=>{
 it('advances only on victory and rewards each stage once',()=>{const s=newAdventure();recordEncounter(s,'b');expect(s.stage).toBe(0);expect(s.boosters).toEqual([]);recordEncounter(s,'a');expect(s.stage).toBe(1);expect(s.boosters).toEqual([2]);s.stage=0;recordEncounter(s,'a');expect(s.boosters).toEqual([2]);});
 it('starts with only the starter deck',()=>{const s=newAdventure();expect(Object.keys(s.owned)).toHaveLength(6);expect(ownsDeck(s,starterIds)).toBe(true);expect(ownsDeck(s,['raleur','raleur'])).toBe(false);});
 it('rewards wins and losses and prioritizes discoveries',()=>{const s=newAdventure();reward(s,'a');reward(s,'b');expect(s.wins).toBe(1);expect(s.played).toBe(2);expect(openBooster(s,()=>0)).toHaveLength(3);expect(openBooster(s,()=>0)).toHaveLength(2);expect(Object.keys(s.owned)).toHaveLength(11);expect(openBooster(s)).toEqual([]);});
 it('never exceeds two copies',()=>{const s=newAdventure();for(let i=0;i<50;i++){reward(s,'a');openBooster(s,()=>0);}expect(Object.keys(s.owned)).toHaveLength(catalog.length);expect(Object.values(s.owned).every(n=>n===2)).toBe(true);});
});
