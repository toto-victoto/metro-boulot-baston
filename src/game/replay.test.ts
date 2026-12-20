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

it('records the source, target and amount of a death buff',()=>{
 const replay=combat([get('bobo'),get('raleur')],[get('controleur')],'gare',true);
 expect(replay.frames.some(f=>f.actor==='a0'&&f.target==='a1'&&f.effect==='+2 ATQ'&&f.kind==='buff')).toBe(true);
});
it('shows effective speed under terrain restrictions',()=>{
 const replay=combat([get('cycliste')],[get('rat')],'metro',true);
 expect(replay.frames[0]?.a[0]?.speed).toBe(1);
 expect(replay.frames[0]?.b[0]?.speed).toBe(1);
});
