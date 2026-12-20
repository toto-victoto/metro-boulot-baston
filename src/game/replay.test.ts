import {describe,it,expect} from 'vitest';
import {combat} from './combat';
import {catalog,type Character} from './catalog';
const get=(id:string)=>catalog.find(c=>c.id===id) as Character;
describe('combat replay',()=>{
 it('does not alter combat resolution',()=>{
 const a=[get('cycliste'),get('pigeon')],b=[get('controleur'),get('rat')];
 const normal=combat(a,b,'metro'), replay=combat(a,b,'metro',true);
 expect(replay.winner).toBe(normal.winner);expect(replay.log).toEqual(normal.log);expect(replay.turns).toBe(normal.turns);expect(normal.frames).toEqual([]);
 expect(replay.frames[0]?.a.length).toBe(2);expect(replay.frames.at(-1)?.message).toBe('Fin du combat');
 expect(replay.frames.some(f=>f.damage&&f.target)).toBe(true);
 });
 it('keeps duplicate characters individually identifiable',()=>{
 const a=[get('pigeon'),get('pigeon')];const replay=combat(a,[get('rat')],'metro',true);
 expect(replay.frames[0]?.a.map(f=>f.key)).toEqual(['a0','a1']);
 });
});
