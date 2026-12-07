import {describe,it,expect} from 'vitest';
import {startMatch,hands,play,ai,choices} from './match';
import {presets} from './catalog';
import {matchResult} from './deck';
describe('match',()=>{
 it('enumerates 41 ordered selections from four cards',()=>expect(choices(Array(4).fill(null)).length).toBe(41));
 it('plays a full match without mutating original deck',()=>{
 const m=startMatch(presets[0]!.ids,()=>0);let current=m;
 for(let i=0;i<3&&!matchResult(current.score);i++){const h=hands(current,()=>0);const a=ai(h.player,h.enemy,current.terrain);const b=ai(h.enemy,h.player,current.terrain);current=play(current,h,a,b).match;}
 expect(matchResult(current.score)).not.toBeNull();expect(m.player.length).toBe(6);
 });
});
