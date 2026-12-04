export type Card = { id: string; type: 'character' | 'terrain' };
export type Visibility = 'open-hand' | 'open-deck' | 'closed';
export function validateDeck(cards: readonly Card[]): boolean {
  if (cards.length !== 6) return false;
  const counts = new Map<string, number>();
  for (const card of cards) counts.set(card.id, (counts.get(card.id) ?? 0) + 1);
  return [...counts.values()].every(n => n <= 2) && [...counts.values()].filter(n => n === 2).length <= 1;
}
export function draw<T extends Card>(deck: readonly T[], random = Math.random): T[] {
  const pool = [...deck];
  const hand: T[] = [];
  while (pool.length && hand.length < 4) {
    hand.push(pool.splice(Math.floor(random() * pool.length), 1)[0]!);
  }
  return hand;
}
export function select<T extends Card>(hand: readonly T[], indices: readonly number[]): T[] {
  if (indices.length > 3 || new Set(indices).size !== indices.length ||
      indices.some(i => !Number.isInteger(i) || i < 0 || i >= hand.length)) throw new Error('Invalid selection');
  return indices.map(i => hand[i]!);
}
export function consumeTerrains<T extends Card>(deck: readonly T[], played: readonly T[]): T[] {
  const remaining = [...deck];
  for (const card of played) {
    if (card.type !== 'terrain') continue;
    const i = remaining.findIndex(c => c.id === card.id && c.type === 'terrain');
    if (i < 0) throw new Error('Terrain not in deck');
    remaining.splice(i, 1);
  }
  return remaining;
}
export function resolveTerrain(current: string, a: readonly Card[], b: readonly Card[]): string {
  for (let i = 0; i < 3; i++) {
    const x = a[i]?.type === 'terrain' ? a[i]!.id : undefined;
    const y = b[i]?.type === 'terrain' ? b[i]!.id : undefined;
    if (x && y && x !== y) continue;
    current = x ?? y ?? current;
  }
  return current;
}
export function scoreRound(score: readonly [number, number], winner: 'a' | 'b' | 'draw'): [number, number] {
  if (score.some(n => n >= 2)) throw new Error('Match already finished');
  return [score[0] + Number(winner !== 'b'), score[1] + Number(winner !== 'a')];
}
export function matchResult(score: readonly [number, number]): 'a' | 'b' | 'draw' | null {
  return score[0] >= 2 ? score[1] >= 2 ? 'draw' : 'a' : score[1] >= 2 ? 'b' : null;
}
